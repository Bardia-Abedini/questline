/**
 * Demo mode start-up, called by src/app/bootstrap.ts after the database is ready and before
 * the feature packages start. Does nothing outside demo mode (the seed is never loaded).
 */
import { isDemoMode } from '@/data';
import type { BootstrapOptions } from '@/data/bootstrap';

export async function prepareDemo(options: BootstrapOptions): Promise<void> {
  if (!isDemoMode()) return;
  const { ensureDemoData } = await import('./lifecycle');
  await ensureDemoData(options);
}
