/**
 * The demo player's last three weeks, written through the repositories, the reward services
 * and Game's own shop and badge operations, with the clock moved to each moment. So every
 * total (XP, gold, level, streak, badges, daily quests) comes from the app's real rules.
 *
 * Deterministic for a given "now": loot rolls use a fixed seed and dates are relative to
 * today. Runs before the feature packages start, so no reward animation plays.
 */
import i18next from 'i18next';
import {
  clock,
  createQuest,
  db,
  dailyQuestsRepo,
  distractionNotesRepo,
  energyCheckinsRepo,
  focusSessionsRepo,
  getDeviceId,
  localMeta,
  questsRepo,
  recurrenceRulesRepo,
  setClock,
  stepsRepo,
  tagsRepo,
  templatesRepo,
  updateProfile,
  type Category,
  type Difficulty,
  type DistractionEvent,
  type EnergyLevel,
  type Priority,
  type Quest,
  type QuestSource,
  type Step,
} from '@/data';
import {
  addDays,
  createRng,
  DAILY_QUEST_POOL,
  generateDailyQuests,
  localDateTimeToMs,
  MINUTE_MS,
  seedFromString,
  type Rng,
} from '@/domain';
import {
  activateLuckyCharm,
  buyCosmetic,
  buyPowerUp,
  buyUserReward,
  checkAchievements,
  createUserReward,
  equipCosmetic,
  evaluateDailyQuests,
  redeemUserReward,
  setTitle,
} from '@/features/game/slots';
import { completeStep, grantReward } from '@/services';
import { REFS_KEY, type DemoRefs } from './refs';

interface QuestText {
  title: string;
  notes?: string;
  steps?: string[];
}
interface SeedText {
  name: string;
  tags: Record<'exam' | 'reading' | 'errand', string>;
  quests: Record<string, QuestText>;
  templates: Record<'review' | 'essay', { title: string; steps: string[] }>;
  rewards: Record<'ice_cream' | 'movie' | 'book' | 'gaming', string>;
}

/** Example content in the current language (Persian players get a Persian demo). */
function seedText(): SeedText {
  const bundle =
    i18next.getResourceBundle(i18next.language, 'demo') ?? i18next.getResourceBundle('en', 'demo');
  return (bundle as { seed: SeedText }).seed;
}

type CategoryKey = 'school' | 'home' | 'personal';

interface QuestSpec {
  key: string;
  difficulty: Difficulty;
  priority?: Priority;
  category: CategoryKey;
  status?: Quest['status'];
  /** Step guesses in minutes, in order (titles come from the content). */
  guesses: number[];
  /** Due date as days from today. */
  due?: number;
  tags?: Array<keyof SeedText['tags']>;
  source?: QuestSource;
}

interface Made {
  quest: Quest;
  steps: Step[];
}

export async function seedDemo(now = clock.now()): Promise<DemoRefs> {
  const text = seedText();
  const today = clock.today();
  const rng: Rng = createRng(seedFromString('questline-demo'));
  const deviceId = await getDeviceId();
  const categories = await db.categories.toArray();
  const cat = (key: CategoryKey) =>
    categories.find((c: Category) => c.name_key === key && c.deleted_at === null)?.id ?? null;

  // The clock only moves forward; today's events are placed before "now".
  let cursor = 0;
  setClock(() => cursor);
  const moveTo = (ms: number) => {
    cursor = Math.min(Math.max(cursor + 1000, ms), now - 1000);
  };
  const at = (day: number, time: string) => moveTo(localDateTimeToMs(addDays(today, day), time));
  const ago = (minutes: number) => moveTo(now - minutes * MINUTE_MS);
  const day = () => clock.today();
  const refs: DemoRefs = {};

  try {
    at(-20, '15:55');
    await updateProfile({ display_name: text.name, onboarded_at: clock.iso() });
    const tags = {
      exam: (await tagsRepo.create({ name: text.tags.exam, color: 'rose' })).id,
      reading: (await tagsRepo.create({ name: text.tags.reading, color: 'lavender' })).id,
      errand: (await tagsRepo.create({ name: text.tags.errand, color: 'honey' })).id,
    };

    const quest = async (spec: QuestSpec): Promise<Made> => {
      const content = text.quests[spec.key]!;
      const titles = content.steps ?? [content.title];
      const status = spec.status ?? 'active';
      return createQuest({
        title: content.title,
        notes: content.notes ?? '',
        status,
        priority: spec.priority ?? 'medium',
        difficulty: spec.difficulty,
        category_id: cat(spec.category),
        tag_ids: (spec.tags ?? []).map((t) => tags[t]),
        // The form suggests the sum of the step guesses for the whole quest.
        guess_minutes: spec.guesses.reduce((a, b) => a + b, 0),
        due_date: spec.due === undefined ? null : addDays(today, spec.due),
        source: spec.source ?? 'manual',
        activated_at: status === 'active' ? clock.iso() : null,
        steps: titles.map((title, i) => ({ title, guess_minutes: spec.guesses[i] ?? null })),
      });
    };

    /** A focus session that started now and lasted `minutes`; ends with the step done unless stopped. */
    const focus = async (
      step: Step,
      minutes: number,
      options: {
        stopped?: boolean;
        distractions?: number;
        awayMinutes?: number;
        note?: string;
      } = {},
    ) => {
      const start = cursor;
      moveTo(start + minutes * MINUTE_MS);
      const end = cursor;
      const iso = (ms: number) => new Date(ms).toISOString();
      const distractions: DistractionEvent[] = [];
      for (let i = 0; i < (options.distractions ?? 0); i++) {
        distractions.push({
          at: iso(start + ((i + 1) * (end - start)) / ((options.distractions ?? 0) + 1)),
          kind: i % 2 === 0 ? 'left_app' : 'button',
          note_id: null,
        });
      }
      const away = options.awayMinutes
        ? [
            {
              start: iso(start + (end - start) / 2),
              end: iso(start + (end - start) / 2 + options.awayMinutes * MINUTE_MS),
            },
          ]
        : [];
      const session = await focusSessionsRepo.create({
        kind: 'focus',
        quest_id: step.quest_id,
        step_id: step.id,
        started_at: iso(start),
        planned_ms: (minutes > 25 ? 45 : 25) * MINUTE_MS,
        pauses: [],
        away,
        distractions,
        ended_at: iso(end),
        end_reason: options.stopped ? 'stopped' : 'step_done',
        focused_ms: end - start,
        away_ms: (options.awayMinutes ?? 0) * MINUTE_MS,
        paused_ms: 0,
        double_xp: false,
        device_id: deviceId,
      });
      if (options.note) {
        // "I got distracted" with a note: the thought is parked as an Inbox quest.
        const { quest: inbox } = await createQuest({
          title: options.note,
          status: 'inbox',
          source: 'distraction',
        });
        const note = await distractionNotesRepo.create({
          text: options.note,
          session_id: session.id,
          quest_id: step.quest_id,
          step_id: step.id,
          captured_at: iso(start + (end - start) / 3),
          inbox_quest_id: inbox.id,
        });
        await focusSessionsRepo.update(session.id, {
          distractions: [
            ...distractions,
            { at: note.captured_at, kind: 'button', note_id: note.id },
          ],
        });
        refs.coach = inbox.id;
      }
      const fresh = (await stepsRepo.get(step.id))!;
      await stepsRepo.update(step.id, { actual_ms: fresh.actual_ms + (end - start) });
      await grantReward({ kind: 'focus_bonus', sessionId: session.id }, { rng });
      if (!options.stopped) await completeStep(step.id, { sessionId: session.id, rng });
    };
    /** A quick step checked off without a timer. */
    const tick = (step: Step) => completeStep(step.id, { rng });
    const energy = (level: EnergyLevel) =>
      energyCheckinsRepo.create({ level, at: clock.iso(), day: day() });
    const goals = async (keys?: string[]) => {
      const defs = keys
        ? keys.map((k) => DAILY_QUEST_POOL.find((d) => d.key === k)!)
        : generateDailyQuests(day(), 'demo-player');
      for (const [slot, d] of defs.entries()) {
        await dailyQuestsRepo.create({
          day: day(),
          slot,
          quest_key: d.key,
          kind: d.kind,
          target: d.target,
          reward_gold: d.rewardGold,
          completed_at: null,
          rewarded_at: null,
          rerolled: false,
        });
      }
    };
    /** End of an app day: pay finished daily quests and unlock badges, as Game would. */
    const endDay = async () => {
      moveTo(cursor + 10 * MINUTE_MS);
      await evaluateDailyQuests(day());
      await checkAchievements();
    };
    // Day -20: first visit. A worksheet and a lab report go on Active; the rest waits.
    at(-20, '16:00');
    await goals();
    await energy('medium');
    const math = await quest({
      key: 'math',
      difficulty: 'C',
      priority: 'high',
      category: 'school',
      guesses: [15, 15],
      due: -18,
    });
    const lab = await quest({
      key: 'lab',
      difficulty: 'B',
      category: 'school',
      guesses: [10, 20, 25, 30],
      due: -9,
    });
    const biology = await quest({
      key: 'biology',
      difficulty: 'A',
      category: 'school',
      status: 'backlog',
      guesses: [20, 25, 15, 30, 15],
      due: 5,
      tags: ['exam'],
    });
    const juggle = await quest({
      key: 'juggle',
      difficulty: 'C',
      priority: 'low',
      category: 'personal',
      status: 'backlog',
      guesses: [10, 20],
    });
    await quest({
      key: 'guitar',
      difficulty: 'C',
      priority: 'low',
      category: 'personal',
      status: 'backlog',
      guesses: [5, 15],
    });
    await quest({
      key: 'desk',
      difficulty: 'D',
      category: 'home',
      status: 'backlog',
      guesses: [10, 5, 10],
    });
    const laundry = await quest({
      key: 'laundry',
      difficulty: 'D',
      category: 'home',
      status: 'backlog',
      guesses: [5, 15],
    });
    await focus(math.steps[0]!, 25);
    await focus(lab.steps[0]!, 12);
    await endDay();

    // Day -19: an early start.
    at(-19, '08:10');
    await goals();
    await focus(math.steps[1]!, 17);
    at(-19, '18:30');
    await questsRepo.update(laundry.quest.id, { status: 'active', activated_at: clock.iso() });
    await tick(laundry.steps[0]!);
    at(-19, '19:10');
    await focus(laundry.steps[1]!, 12);
    await endDay();

    // Day -17.
    at(-17, '15:25');
    await goals();
    await energy('low');
    const revision = await quest({
      key: 'revision',
      difficulty: 'B',
      category: 'school',
      guesses: [25, 15, 40],
      tags: ['exam'],
    });
    await focus(revision.steps[0]!, 25, { distractions: 1 });
    const signup = await quest({
      key: 'signup',
      difficulty: 'E',
      category: 'personal',
      guesses: [5],
    });
    await focus(signup.steps[0]!, 4);
    const science = await quest({
      key: 'science',
      difficulty: 'S',
      priority: 'high',
      category: 'school',
      guesses: [10, 60, 15, 45, 50],
      due: -9,
    });
    await focus(science.steps[0]!, 8);
    at(-17, '16:30');
    await focus(lab.steps[1]!, 25, { distractions: 1, awayMinutes: 3 });
    await endDay();

    // Day -16: a late evening.
    at(-16, '20:40');
    await goals();
    const bathroom = await quest({
      key: 'bathroom',
      difficulty: 'D',
      category: 'home',
      guesses: [10, 15],
    });
    await focus(bathroom.steps[0]!, 10);
    at(-16, '21:05');
    await focus(bathroom.steps[1]!, 12);
    at(-16, '21:30');
    await focus(revision.steps[1]!, 18);
    await endDay();

    // Days -15 and -14: nothing. The streak rests and continues.

    // Day -13: a weekly chore starts, and a long session.
    at(-13, '10:00');
    await goals();
    const plantsText = text.quests.plants!;
    const plantSteps = (plantsText.steps ?? []).map((title, i) => ({
      title,
      guess_minutes: [2, 5][i] ?? null,
      quick: true,
    }));
    const rule = await recurrenceRulesRepo.create({
      kind: 'weekly',
      interval: 1,
      weekdays: [],
      anchor_date: day(),
      end_date: null,
      current_quest_id: null,
      current_occurrence_date: null,
      template: {
        title: plantsText.title,
        notes: '',
        priority: 'low',
        difficulty: 'E',
        guess_minutes: null,
        category_id: cat('home'),
        tag_ids: [],
        steps: plantSteps,
        due_time: null,
      },
      active: true,
    });
    const occurrence = async (offset: number, status: 'active' | 'backlog') => {
      const date = addDays(today, offset);
      const made = await createQuest({
        title: plantsText.title,
        priority: 'low',
        difficulty: 'E',
        category_id: cat('home'),
        due_date: date,
        source: 'recurrence',
        recurrence_rule_id: rule.id,
        occurrence_date: date,
        status,
        activated_at: status === 'active' ? clock.iso() : null,
        steps: plantSteps.map((s) => ({ ...s, quick_source: 'user' as const })),
      });
      await recurrenceRulesRepo.update(rule.id, {
        current_quest_id: made.quest.id,
        current_occurrence_date: date,
      });
      return made;
    };
    const plants1 = await occurrence(-13, 'active');
    await tick(plants1.steps[0]!);
    await tick(plants1.steps[1]!);
    const plants2 = await occurrence(-6, 'backlog');
    at(-13, '10:20');
    await energy('high');
    await focus(lab.steps[2]!, 45);
    at(-13, '14:00');
    await focus(revision.steps[2]!, 45, { awayMinutes: 4 });
    await endDay();

    // Day -12: two sessions, no step finished.
    at(-12, '19:00');
    await goals();
    await focus(lab.steps[3]!, 25, { stopped: true, distractions: 2 });
    at(-12, '20:00');
    await focus(science.steps[1]!, 45, { stopped: true });
    await endDay();

    // Day -11.
    at(-11, '16:00');
    await goals();
    await focus(lab.steps[3]!, 20);
    await focus(science.steps[1]!, 25);
    await focus(science.steps[2]!, 10);
    at(-11, '17:30');
    const plan = await quest({
      key: 'plan',
      difficulty: 'C',
      category: 'school',
      guesses: [10, 15],
    });
    await focus(plan.steps[0]!, 12);
    await focus(plan.steps[1]!, 19);
    await templatesRepo.create({
      title: text.templates.review.title,
      notes: '',
      priority: 'medium',
      difficulty: 'D',
      guess_minutes: null,
      category_id: cat('personal'),
      tag_ids: [],
      steps: text.templates.review.steps.map((title, i) => ({
        title,
        guess_minutes: [5, 10, 5][i] ?? null,
        quick: i !== 1,
      })),
    });
    await endDay();

    // Day -10: a quest with a due date, added on the way out.
    at(-10, '12:00');
    const library = await quest({
      key: 'library',
      difficulty: 'D',
      priority: 'low',
      category: 'school',
      status: 'backlog',
      guesses: [2, 15],
      due: -2,
      tags: ['errand'],
    });
    refs.library = library.quest.id;

    // Day -9: the S-rank poster is finished; juggling is let go.
    at(-9, '15:00');
    await goals();
    await energy('medium');
    await focus(science.steps[3]!, 45);
    at(-9, '16:00');
    await focus(science.steps[4]!, 45);
    await questsRepo.update(juggle.quest.id, { status: 'archived', archived_at: clock.iso() });
    await endDay();

    // Day -7: vocabulary, a chapter late at night, and a first treat.
    at(-7, '17:00');
    await goals();
    const vocab = await quest({
      key: 'vocab',
      difficulty: 'D',
      category: 'school',
      guesses: [10, 15],
    });
    await focus(vocab.steps[0]!, 9);
    await focus(vocab.steps[1]!, 11);
    at(-7, '17:30');
    const novel3 = await quest({
      key: 'novel3',
      difficulty: 'C',
      category: 'school',
      guesses: [20, 20],
      tags: ['reading'],
    });
    await focus(novel3.steps[0]!, 21);
    at(-7, '21:15');
    await focus(novel3.steps[1]!, 20);
    const treats = {
      ice: await createUserReward({ title: text.rewards.ice_cream, price_gold: 60, icon: '🍦' }),
      movie: await createUserReward({ title: text.rewards.movie, price_gold: 100, icon: '🎬' }),
      gaming: await createUserReward({ title: text.rewards.gaming, price_gold: 80, icon: '🎮' }),
      book: await createUserReward({ title: text.rewards.book, price_gold: 250, icon: '📚' }),
    };
    at(-7, '21:50');
    const ice = await buyUserReward(treats.ice.id);
    at(-7, '22:05');
    await redeemUserReward(ice.id);
    await endDay();

    // Day -6: the weekly chore again; the biology quiz, untouched for two weeks, becomes a boss.
    at(-6, '16:50');
    await goals();
    await energy('low');
    await questsRepo.update(plants2.quest.id, { status: 'active', activated_at: clock.iso() });
    await tick(plants2.steps[0]!);
    await tick(plants2.steps[1]!);
    const plants3 = await occurrence(1, 'backlog');
    refs.plants = plants3.quest.id;
    at(-6, '18:00');
    await questsRepo.update(biology.quest.id, {
      is_boss: true,
      boss_started_at: clock.iso(),
      status: 'active',
      activated_at: clock.iso(),
      last_touched_at: clock.iso(),
    });
    refs.biology = biology.quest.id;
    await endDay();

    // Day -5: a lucky charm, the first hit on the boss, a gift for a sister.
    at(-5, '15:55');
    await goals();
    await buyPowerUp('lucky_charm');
    await activateLuckyCharm();
    await focus(biology.steps[0]!, 22);
    at(-5, '16:30');
    const gift = await quest({
      key: 'gift',
      difficulty: 'D',
      category: 'personal',
      guesses: [10, 10],
    });
    await focus(gift.steps[0]!, 14);
    await endDay();

    // Day -4: new quests for the coming week.
    at(-4, '19:00');
    const essay = await quest({
      key: 'essay',
      difficulty: 'B',
      priority: 'high',
      category: 'school',
      guesses: [5, 25, 20, 50],
      due: 2,
    });
    refs.essay = essay.quest.id;
    await quest({
      key: 'novel5',
      difficulty: 'C',
      category: 'school',
      status: 'backlog',
      guesses: [20, 20],
      due: 6,
      tags: ['reading'],
    });
    await templatesRepo.create({
      title: text.templates.essay.title,
      notes: '',
      priority: 'high',
      difficulty: 'B',
      guess_minutes: null,
      category_id: cat('school'),
      tag_ids: [],
      steps: text.templates.essay.steps.map((title, i) => ({
        title,
        guess_minutes: [5, 25, 20, 50, 15][i] ?? null,
        quick: i === 0,
      })),
    });

    // Day -3: morning gift order, the boss takes a hit, and some shopping.
    at(-3, '08:20');
    await goals();
    await energy('high');
    await focus(gift.steps[1]!, 20);
    at(-3, '09:00');
    const dentist = await quest({
      key: 'dentist',
      difficulty: 'E',
      priority: 'low',
      category: 'personal',
      guesses: [5],
      tags: ['errand'],
    });
    refs.dentist = dentist.quest.id;
    at(-3, '16:00');
    await focus(biology.steps[1]!, 25, { distractions: 1, awayMinutes: 2 });
    at(-3, '19:00');
    for (const id of [
      'outfit_hoodie',
      'hat_beanie',
      'pet_cat',
      'wall_left_mirror',
      'table_tea',
      'bunting_pennants',
      'corner_plant',
    ]) {
      await buyCosmetic(id);
      await equipCosmetic(id);
    }
    await equipCosmetic('hair_long');
    await equipCosmetic('espresso');
    await setTitle('title_steady_stepper');
    await endDay();

    // Day -2: a movie night saved for later, and a potion for a long session.
    at(-2, '20:00');
    await goals();
    await buyUserReward(treats.movie.id);
    await buyPowerUp('double_xp_potion');
    await endDay();

    // Day -1: a session on the boss, with a thought parked on the way.
    at(-1, '19:30');
    await goals();
    await energy('medium');
    await focus(biology.steps[2]!, 20, { stopped: true, note: text.quests.coach!.title });
    await endDay();

    // Today: energy, a quick capture, the essay's first step done and the second begun.
    ago(150);
    await goals(['energy_1', 'steps_3', 'focus_50']);
    await energy('medium');
    ago(140);
    await createQuest({ title: text.quests.ink!.title, status: 'inbox', source: 'quick_capture' });
    ago(120);
    await focus(essay.steps[0]!, 8);
    ago(100);
    await focus(essay.steps[1]!, 25, { stopped: true });
    await endDay();

    // The overdue library books are held back so the prompt does not interrupt the start of
    // the demo; the tour clears this when it reaches that step.
    await questsRepo.update(library.quest.id, { overdue_asked_at: clock.iso() });
    await localMeta.set(REFS_KEY, refs);
    return refs;
  } finally {
    setClock(null);
  }
}
