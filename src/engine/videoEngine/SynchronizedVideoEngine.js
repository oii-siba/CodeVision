/**
 * SynchronizedVideoEngine
 * Unified facade over TimelineController + AudioTimeline + VideoExport.
 */

import { TimelineController } from './TimelineController.js';

export function createSynchronizedVideoEngine() {
  return new TimelineController();
}
