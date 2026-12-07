import { beforeEach, describe, expect, it } from 'vitest';
import {
  db,
  ensureLocalData,
  getPlayerStats,
  getProfile,
  getSingleton,
  ledgerTotals,
  listQuestsByStatus,
  localMeta,
  setClock,
} from '@/data';
import { levelFromXp, toLocalDate } from '@/domain';
import { resetAll } from '@/test/db';
import { REFS_KEY, type DemoRefs } from './refs';
import { seedDemo } from './seed';

const demoRefs = async () => (await localMeta.get<DemoRefs>(REFS_KEY)) ?? {};

// A Tuesday afternoon (tests run in UTC).
const NOW = Date.parse('2026-03-10T15:00:00.000Z');
const TODAY = '2026-03-10';

async function seeded() {
  await resetAll();
  setClock(NOW);
  await ensureLocalData();
  const refs = await seedDemo(NOW);
  setClock(NOW);
  return refs;
}

describe('demo seed', () => {
  beforeEach(async () => {
    await seeded();
  });

  it('pays everything through the ledger: totals, level and streak add up', async () => {
    const ledger = await db.ledger_events.toArray();
    const sum = ledger.reduce((s, e) => ({ xp: s.xp + e.xp, gold: s.gold + e.gold }), {
      xp: 0,
      gold: 0,
    });
    expect(await ledgerTotals()).toEqual(sum);
    // Every reward is unique and nothing went negative along the way.
    expect(new Set(ledger.map((e) => e.dedupe_key)).size).toBe(ledger.length);

    const stats = await getPlayerStats(TODAY);
    console.log(
      'XPGOLD',
      sum,
      (await db.achievements.toArray()).map((a) => a.achievement_id).join(','),
    );
    expect(stats.level).toEqual(levelFromXp(sum.xp));
    expect(stats.level.level).toBe(7);
    expect(stats.gold).toBeGreaterThanOrEqual(1100);
    expect(stats.gold).toBeLessThanOrEqual(1300);
    expect(stats.streak.current).toBe(12);
    expect(stats.streak.status).toBe('active');
    expect((await getSingleton('streak_state'))?.best).toBe(12);
    // Level-up gifts for levels 2 to 7, once each.
    const gifts = ledger.filter((e) => e.kind === 'level_up_gift').map((e) => e.source_id);
    expect(gifts.sort()).toEqual(['2', '3', '4', '5', '6', '7']);
  });

  it('fills every list the demo shows', async () => {
    const count = async (s: Parameters<typeof listQuestsByStatus>[0]) =>
      (await listQuestsByStatus(s)).length;
    expect(await count('active')).toBe(3);
    expect(await count('inbox')).toBe(2);
    expect(await count('archived')).toBe(1);
    expect(await count('done')).toBeGreaterThanOrEqual(10);
    expect(await count('backlog')).toBeGreaterThanOrEqual(5);
    expect(await db.templates.count()).toBe(2);
    expect(await db.recurrence_rules.count()).toBe(1);

    const refs = await demoRefs();
    const biology = await db.quests.get(refs.biology!);
    expect(biology?.is_boss).toBe(true);
    const bossSteps = await db.steps.where('quest_id').equals(refs.biology!).toArray();
    expect(bossSteps.filter((s) => s.done_at).length).toBe(2);

    const essay = await db.steps.where('quest_id').equals(refs.essay!).sortBy('position');
    expect(essay).toHaveLength(4);
    expect(essay[0]!.done_at).not.toBeNull();
    expect(essay[0]!.actual_ms).toBeGreaterThan(0);
    expect((await db.quests.get(refs.essay!))?.due_date).toBe('2026-03-12');

    // The overdue quest is held back until the tour asks.
    const library = await db.quests.get(refs.library!);
    expect(library?.due_date).toBe('2026-03-08');
    expect(library?.overdue_asked_at).not.toBeNull();
    expect(library?.overdue_answer).toBeNull();

    // The recurring chore's open occurrence is tomorrow's.
    const rule = (await db.recurrence_rules.toArray())[0]!;
    expect(rule.current_quest_id).toBe(refs.plants);
    expect(rule.current_occurrence_date).toBe('2026-03-11');
  });

  it('has history for stats, the shop, the cottage and badges', async () => {
    const sessions = await db.focus_sessions.toArray();
    expect(sessions.length).toBeGreaterThanOrEqual(20);
    expect(sessions.every((s) => s.ended_at !== null)).toBe(true);
    expect(sessions.some((s) => s.distractions.length > 0)).toBe(true);
    expect(sessions.some((s) => s.away_ms > 0)).toBe(true);
    const hours = new Set(sessions.map((s) => new Date(s.started_at).getHours()));
    expect(hours.size).toBeGreaterThanOrEqual(5);
    expect(sessions.every((s) => Date.parse(s.ended_at!) <= NOW)).toBe(true);

    expect(await db.energy_checkins.count()).toBeGreaterThanOrEqual(5);
    expect(await db.distraction_notes.count()).toBe(1);

    const today = await db.daily_quests.where('day').equals(TODAY).toArray();
    expect(today).toHaveLength(3);
    expect(today.filter((d) => d.rewarded_at).length).toBe(1);

    const achievements = await db.achievements.count();
    expect(achievements).toBeGreaterThanOrEqual(15);
    expect(achievements).toBeLessThan(36);

    const inventory = await db.inventory.toArray();
    const rewards = inventory.filter((i) => i.kind === 'user_reward');
    expect(rewards.filter((i) => i.used_at === null)).toHaveLength(1);
    expect(rewards.filter((i) => i.used_at !== null)).toHaveLength(1);
    expect(inventory.filter((i) => i.kind === 'power_up' && i.used_at === null)).toHaveLength(1);
    expect(inventory.filter((i) => i.kind === 'cosmetic').length).toBeGreaterThanOrEqual(6);
    expect(await db.user_rewards.count()).toBe(4);

    const profile = await getProfile();
    expect(profile.display_name).toBe('Sam');
    expect(profile.onboarded_at).not.toBeNull();
    expect(profile.cottage.pet).toBe('pet_cat');
    expect(profile.avatar.hat).toBe('hat_beanie');
  });

  it('only writes the past and is the same every time for the same day', async () => {
    const all = await Promise.all(db.tables.map((t) => t.toArray()));
    for (const rows of all)
      for (const r of rows as Array<{ created_at?: string }>)
        if (r.created_at) expect(Date.parse(r.created_at)).toBeLessThanOrEqual(NOW);

    const first = await ledgerTotals();
    const firstDays = (await db.ledger_events.toArray()).map((e) => e.day).sort();
    await seeded();
    expect(await ledgerTotals()).toEqual(first);
    expect((await db.ledger_events.toArray()).map((e) => e.day).sort()).toEqual(firstDays);
    expect(toLocalDate(NOW)).toBe(TODAY);
  });
});
