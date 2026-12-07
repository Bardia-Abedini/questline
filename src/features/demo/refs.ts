/**
 * The demo quests the tour points at, stored by the seed in local_meta. Small on purpose:
 * the tour reads it without loading the seed.
 */
import { clock, isDemoMode, localMeta, questsRepo, type Uuid } from '@/data';

export const REFS_KEY = 'demo.refs';

export type DemoRef = 'essay' | 'biology' | 'dentist' | 'library' | 'plants' | 'coach';
export type DemoRefs = Partial<Record<DemoRef, Uuid>>;

export async function demoRefs(): Promise<DemoRefs> {
  if (!isDemoMode()) return {};
  return (await localMeta.get<DemoRefs>(REFS_KEY)) ?? {};
}

/**
 * Demo only: lets the "Can this still be done?" prompt appear for the overdue library books.
 * The seed holds it back so it does not interrupt the start of a presentation.
 */
export async function revealOverduePrompt(): Promise<void> {
  const id = (await demoRefs()).library;
  const quest = id ? await questsRepo.get(id) : undefined;
  if (quest && quest.overdue_answer === null && quest.status !== 'archived')
    await questsRepo.update(quest.id, { overdue_asked_at: null });
}

/** Demo only: if the prompt was left open, close it the way its own close button does. */
export async function settleOverduePrompt(): Promise<void> {
  const id = (await demoRefs()).library;
  const quest = id ? await questsRepo.get(id) : undefined;
  if (quest && quest.overdue_asked_at === null)
    await questsRepo.update(quest.id, { overdue_asked_at: clock.iso() });
}
