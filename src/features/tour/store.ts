import { create } from 'zustand';

interface TourState {
  active: boolean;
  /** Index into STEPS. */
  index: number;
}

export const useTour = create<TourState>(() => ({ active: false, index: 0 }));

export const startTour = () => useTour.setState({ active: true, index: 0 });
export const endTour = () => useTour.setState({ active: false, index: 0 });
export const showStep = (index: number) => useTour.setState({ index });
