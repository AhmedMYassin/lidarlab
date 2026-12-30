import type { ProgressStore } from '../types';

export function isRetainedCard(progress: ProgressStore['cards'][string] | undefined): boolean {
  return !!progress && progress.lastGrade >= 2 && progress.reps >= 2;
}

export function isSolvedLab(progress: ProgressStore['labs'][string] | undefined): boolean {
  return !!progress && progress.attempts > 0 && progress.lastGrade >= 2;
}
