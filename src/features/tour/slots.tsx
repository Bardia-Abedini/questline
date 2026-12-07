/**
 * Public API of the guided tour: the overlay mounted once at the app root, and a way to
 * start it (demo bar, Settings). The overlay and the steps load only when a tour starts.
 */
import { lazy, Suspense } from 'react';
import { useTour } from './store';

export { startTour } from './store';

const TourOverlay = lazy(() => import('./TourOverlay'));

/** Whether a tour is running (the demo bar steps aside while it is). */
export const useTourActive = () => useTour((s) => s.active);

export function TourSlot() {
  const active = useTourActive();
  if (!active) return null;
  return (
    <Suspense fallback={null}>
      <TourOverlay />
    </Suspense>
  );
}
