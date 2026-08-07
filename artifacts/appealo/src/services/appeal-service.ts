import { initialLetter, mockCase } from '@/data/mock-case';
import type { AssistantMessage, Case } from '@/data/models';

export interface AppealService {
  getCase(): Promise<Case>;
  generateLetter(caseData: Case, previous?: string): Promise<string>;
  askAssistant(prompt: string): Promise<AssistantMessage>;
}

const assistantResponses: Record<string, string> = {
  default: 'Start with the medical necessity denial. The strongest response connects the documented phenotype and prior targeted testing to the policy’s management-impact requirement.',
  'What should I review before submitting?': 'Review each clinical claim against the signed note, confirm the policy version is current, and have a qualified clinician approve the final letter. Appealo never submits on your behalf.',
  'Show me the strongest rebuttal': 'The strongest rebuttal is the management-impact connection: the documented unexplained phenotype and prior inconclusive testing make trio sequencing necessary to establish a diagnosis that will guide surveillance.',
};

export const localAppealService: AppealService = {
  getCase: async () => mockCase,
  generateLetter: async (caseData, previous) => {
    if (previous) return `${initialLetter}\n\nAdditional support: the requested trio approach is proportionate to the documented phenotype and avoids repeating prior inconclusive testing.`;
    return caseData.letter;
  },
  askAssistant: async (prompt) => ({
    id: `assistant-${Date.now()}`,
    from: 'appealo',
    text: assistantResponses[prompt] ?? assistantResponses.default,
    createdAt: new Date().toISOString(),
  }),
};