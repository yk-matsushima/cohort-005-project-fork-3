import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type SavedNote = { body: string; updatedAt: string };

export type NoteDraftInput = {
  draft: string;
  saved: SavedNote | null;
  saving: boolean;
  error: string | undefined;
};

export type NoteStatus =
  | { kind: "error"; message: string }
  | { kind: "saving" }
  | { kind: "too-long" }
  | { kind: "empty" }
  | { kind: "unsaved" }
  | { kind: "saved"; updatedAt: string }
  | { kind: "blank" };

export type NoteDraft = {
  /** Counted after trimming, as the server counts it when it saves. */
  length: number;
  maxLength: number;
  tooLong: boolean;
  canSave: boolean;
  status: NoteStatus;
};

/**
 * What the Note editor on a Lesson page shows for the text in the box: the
 * character count, whether Save is allowed, and one status line.
 */
export function noteDraft({
  draft,
  saved,
  saving,
  error,
}: NoteDraftInput): NoteDraft {
  const trimmed = draft.trim();
  const length = trimmed.length;
  const tooLong = length > MAX_NOTE_LENGTH;
  const changed = trimmed !== (saved?.body.trim() ?? "");
  const canSave = !saving && length > 0 && !tooLong && changed;

  return {
    length,
    maxLength: MAX_NOTE_LENGTH,
    tooLong,
    canSave,
    status: statusOf({ saved, saving, error, length, tooLong, changed }),
  };
}

function statusOf({
  saved,
  saving,
  error,
  length,
  tooLong,
  changed,
}: Omit<NoteDraftInput, "draft"> & {
  length: number;
  tooLong: boolean;
  changed: boolean;
}): NoteStatus {
  if (saving) return { kind: "saving" };
  if (tooLong) return { kind: "too-long" };
  // The server refuses a blank Note, so a cleared box cannot be saved.
  if (changed && length === 0) return { kind: "empty" };
  // An error belongs to the draft that was sent. Once the draft matches the
  // saved note again, the error no longer describes anything on screen.
  if (error && changed) return { kind: "error", message: error };
  if (changed) return { kind: "unsaved" };
  if (saved) return { kind: "saved", updatedAt: saved.updatedAt };
  return { kind: "blank" };
}
