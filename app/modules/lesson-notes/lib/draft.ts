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

export function describeDraft({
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
    status: statusOf({ saved, saving, error, tooLong, changed }),
  };
}

function statusOf({
  saved,
  saving,
  error,
  tooLong,
  changed,
}: {
  saved: SavedNote | null;
  saving: boolean;
  error: string | undefined;
  tooLong: boolean;
  changed: boolean;
}): NoteStatus {
  if (saving) return { kind: "saving" };
  if (tooLong) return { kind: "too-long" };
  // An error belongs to the draft that was sent. Once the draft matches the
  // saved note again, the error no longer describes anything on screen.
  if (error && changed) return { kind: "error", message: error };
  if (changed) return { kind: "unsaved" };
  if (saved) return { kind: "saved", updatedAt: saved.updatedAt };
  return { kind: "blank" };
}
