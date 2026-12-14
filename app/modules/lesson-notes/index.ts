import {
  describeDraft,
  type NoteDraft,
  type NoteDraftInput,
} from "./lib/draft";

export type {
  NoteDraft,
  NoteDraftInput,
  NoteStatus,
  SavedNote,
} from "./lib/draft";

/**
 * What the Note editor on a Lesson page shows for the text in the box: the
 * character count, whether Save is allowed, and one status line.
 */
export function noteDraft(input: NoteDraftInput): NoteDraft {
  return describeDraft(input);
}
