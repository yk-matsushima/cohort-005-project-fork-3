import { describe, it, expect } from "vitest";
import { MAX_NOTE_LENGTH } from "~/lib/notes";
import { noteDraft, type NoteDraftInput } from "../index";

const saved = {
  body: "Result types beat throwing.",
  updatedAt: "2026-12-14T10:00:00.000Z",
};

function draft(overrides: Partial<NoteDraftInput>) {
  return noteDraft({
    draft: "",
    saved: null,
    saving: false,
    error: undefined,
    ...overrides,
  });
}

describe("noteDraft", () => {
  it("shows nothing to say and no Save for an empty box with no note", () => {
    expect(draft({})).toEqual({
      length: 0,
      maxLength: MAX_NOTE_LENGTH,
      tooLong: false,
      canSave: false,
      status: { kind: "blank" },
    });
  });

  it("does not allow saving whitespace", () => {
    const result = draft({ draft: "   \n  " });
    expect(result.length).toBe(0);
    expect(result.canSave).toBe(false);
  });

  it("marks a first draft as unsaved and saveable", () => {
    const result = draft({ draft: "Narrow with a discriminant." });
    expect(result.canSave).toBe(true);
    expect(result.status).toEqual({ kind: "unsaved" });
  });

  it("counts characters after trimming, as the server does", () => {
    expect(draft({ draft: "  abc \n" }).length).toBe(3);
  });

  it("shows when the saved note was last saved while the box matches it", () => {
    const result = draft({ draft: saved.body, saved });
    expect(result.canSave).toBe(false);
    expect(result.status).toEqual({
      kind: "saved",
      updatedAt: saved.updatedAt,
    });
  });

  it("treats trailing whitespace as no change to the saved note", () => {
    const result = draft({ draft: `${saved.body}\n\n`, saved });
    expect(result.canSave).toBe(false);
    expect(result.status.kind).toBe("saved");
  });

  it("compares against the saved note without its surrounding whitespace", () => {
    const padded = { ...saved, body: `${saved.body}\n` };
    const result = draft({ draft: saved.body, saved: padded });
    expect(result.canSave).toBe(false);
    expect(result.status.kind).toBe("saved");
  });

  it("does not allow saving a cleared box over an existing note", () => {
    const result = draft({ draft: "", saved });
    expect(result.canSave).toBe(false);
    expect(result.status).toEqual({ kind: "empty" });
  });

  it("explains a cleared box ahead of an older server error", () => {
    const result = draft({ draft: "  ", saved, error: "Nope" });
    expect(result.status).toEqual({ kind: "empty" });
  });

  it("marks an edit to the saved note as unsaved", () => {
    const result = draft({ draft: `${saved.body} Mostly.`, saved });
    expect(result.canSave).toBe(true);
    expect(result.status).toEqual({ kind: "unsaved" });
  });

  it("allows a note of exactly the maximum length", () => {
    const result = draft({ draft: "a".repeat(MAX_NOTE_LENGTH) });
    expect(result.tooLong).toBe(false);
    expect(result.canSave).toBe(true);
  });

  it("blocks a note one character over the maximum", () => {
    const result = draft({ draft: "a".repeat(MAX_NOTE_LENGTH + 1) });
    expect(result.length).toBe(MAX_NOTE_LENGTH + 1);
    expect(result.tooLong).toBe(true);
    expect(result.canSave).toBe(false);
    expect(result.status).toEqual({ kind: "too-long" });
  });

  it("does not allow a second save while one is in flight", () => {
    const result = draft({ draft: "New thought", saving: true });
    expect(result.canSave).toBe(false);
    expect(result.status).toEqual({ kind: "saving" });
  });

  it("shows the server's error for the draft it rejected", () => {
    const result = draft({ draft: "New thought", saved, error: "Nope" });
    expect(result.status).toEqual({ kind: "error", message: "Nope" });
    expect(result.canSave).toBe(true);
  });

  it("drops the error once the box matches the saved note again", () => {
    const result = draft({ draft: saved.body, saved, error: "Nope" });
    expect(result.status.kind).toBe("saved");
  });

  it("reports too long ahead of an older server error", () => {
    const result = draft({
      draft: "a".repeat(MAX_NOTE_LENGTH + 1),
      error: "Nope",
    });
    expect(result.status).toEqual({ kind: "too-long" });
  });
});
