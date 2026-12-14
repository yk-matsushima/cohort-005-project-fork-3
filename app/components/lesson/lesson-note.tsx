import { useState } from "react";
import { useFetcher } from "react-router";
import { Lock, NotebookPen } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { cn, formatRelativeTime } from "~/lib/utils";
import {
  noteDraft,
  type NoteDraft,
  type NoteStatus,
  type SavedNote,
} from "~/modules/lesson-notes";

/**
 * Laid out like the Questions & Discussion card further down the page, so the
 * two places a Student writes on a Lesson read as one family.
 */
export function LessonNote({ note }: { note: SavedNote | null }) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [draft, setDraft] = useState(note?.body ?? "");
  const draftState = noteDraft({
    draft,
    saved: note,
    saving: fetcher.state !== "idle",
    error: fetcher.data?.error,
  });

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <NotebookPen className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">Your notes</h2>
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Lock className="size-3" />
            Only you can see these
          </span>
        </div>

        <fetcher.Form method="post" className="space-y-2">
          <input type="hidden" name="intent" value="save-note" />
          <Textarea
            name="body"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={4}
            placeholder="What clicked, what didn't, what to come back to..."
            aria-label="Your notes"
            className="resize-y"
          />

          <NoteFooter draft={draftState} />
        </fetcher.Form>
      </CardContent>
    </Card>
  );
}

function NoteFooter({
  draft: { length, maxLength, tooLong, canSave, status },
}: {
  draft: NoteDraft;
}) {
  return (
    <div className="flex items-center gap-3">
      <Button type="submit" size="sm" disabled={!canSave}>
        {status.kind === "saving" ? "Saving..." : "Save note"}
      </Button>

      <NoteStatusLine status={status} />

      <span
        className={cn(
          "ml-auto text-xs",
          tooLong ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {length} / {maxLength}
      </span>
    </div>
  );
}

function NoteStatusLine({ status }: { status: NoteStatus }) {
  switch (status.kind) {
    case "error":
      return (
        <span role="alert" className="text-xs text-destructive">
          {status.message}
        </span>
      );
    case "too-long":
      return (
        <span className="text-xs text-destructive">
          Too long to save. Trim it down first.
        </span>
      );
    case "empty":
      return (
        <span className="text-xs text-muted-foreground">
          A note can't be blank. Write something to save it.
        </span>
      );
    case "unsaved":
      return (
        <span className="text-xs text-muted-foreground">Unsaved changes</span>
      );
    case "saved":
      return (
        <span
          suppressHydrationWarning
          className="text-xs text-muted-foreground"
        >
          Saved {formatRelativeTime(status.updatedAt)}
        </span>
      );
    case "saving":
    case "blank":
      return null;
  }
}
