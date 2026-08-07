/**
 * Appeal Draft Schema — output of the Appeal Agent.
 *
 * Kept minimal: the full letter text, a short summary, and a timestamp.
 * Section-level structure can be added later if the UI needs it.
 */

import { z } from "zod";

export const AppealDraftSchema = z.object({
  /** The complete appeal letter as markdown */
  fullText: z.string(),

  /** One-sentence summary of what the letter argues */
  summary: z.string(),

  /** ISO timestamp of when this draft was generated */
  generatedAt: z.string(),
});

export type AppealDraft = z.infer<typeof AppealDraftSchema>;
