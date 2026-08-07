import type { Case, Citation, DocumentSource } from './models';

const policyCitation: Citation = {
  id: 'cite-policy-management',
  label: 'UHC policy, p. 4',
  sourceId: 'doc-policy',
  page: 'Page 4',
  excerpt: 'Whole exome sequencing may be covered when the member has a suspected genetic disorder and the results are expected to inform clinical management.',
};

const clinicalCitation: Citation = {
  id: 'cite-clinical-phenotype',
  label: 'Clinical note, p. 2',
  sourceId: 'doc-clinical',
  page: 'Page 2',
  excerpt: "John's phenotype is unexplained after targeted testing. Trio sequencing is medically necessary to establish a molecular diagnosis and guide surveillance.",
};

const denialCitation: Citation = {
  id: 'cite-denial-reason',
  label: 'Denial letter, p. 1',
  sourceId: 'doc-denial',
  page: 'Page 1',
  excerpt: "The requested service does not meet the plan's requirements for medical necessity. Additional documentation may be submitted.",
};

const documents: DocumentSource[] = [
  {
    id: 'doc-policy',
    title: 'UHC Medical Policy — Genetic Testing',
    kind: 'Policy',
    meta: 'Policy 2026T0589AA · updated Jan 2026',
    pages: 12,
    excerpt: policyCitation.excerpt,
    body: 'Coverage guidance for genetic testing, including clinical indications, management impact, and qualified ordering providers.',
    highlights: ['suspected genetic disorder', 'inform clinical management'],
  },
  {
    id: 'doc-clinical',
    title: 'Clinical note — Jane Roe, MD, FACMG',
    kind: 'Clinical note',
    meta: 'Signed 18 Feb 2026 · 4 pages',
    pages: 4,
    excerpt: clinicalCitation.excerpt,
    body: 'Consultation note describing the unexplained phenotype, prior targeted testing, and the anticipated clinical value of trio sequencing.',
    highlights: ['unexplained after targeted testing', 'guide surveillance'],
  },
  {
    id: 'doc-denial',
    title: 'Prior authorization response',
    kind: 'Denial letter',
    meta: 'UnitedHealthcare · 22 Feb 2026 · 2 pages',
    pages: 2,
    excerpt: denialCitation.excerpt,
    body: 'Payer response for authorization AUTH-5540912. The letter identifies medical necessity as the basis for the adverse determination.',
    highlights: ['medical necessity', 'Additional documentation'],
  },
];

export const initialLetter = `Re: Appeal of denial — AUTH-5540912

Dear UnitedHealthcare Medical Director,

We are requesting reconsideration of coverage for Whole Exome Sequencing — Trio for John Q. Doe, based on the medical necessity and policy criteria documented in the enclosed record.

John is 3 years 4 months old and presents with an unexplained phenotype despite prior targeted testing. As documented by Jane Roe, MD, FACMG, trio sequencing is expected to establish a molecular diagnosis and directly inform surveillance and management. This meets the requirements in UHC Medical Policy 2026T0589AA.

We respectfully request authorization for this service. The supporting clinical note and policy excerpts are included for review.

Sincerely,
Appealo clinical review team`;

export const mockCase: Case = {
  id: 'AUTH-5540912',
  member: 'John Q. Doe',
  memberAge: '3 years 4 months',
  payer: 'UnitedHealthcare',
  procedure: 'Whole Exome Sequencing — Trio',
  policyId: '2026T0589AA',
  clinician: 'Jane Roe, MD, FACMG',
  updatedAt: '24 Feb 2026',
  documents,
  letter: initialLetter,
  criteria: [
    {
      id: 'criterion-1',
      title: 'Suspected genetic disorder documented',
      status: 'met',
      explanation: 'The clinical note documents an unexplained phenotype and ongoing concern for an underlying genetic disorder.',
      evidence: [{ id: 'evidence-1', title: 'Unexplained phenotype', detail: 'Phenotype remains unexplained after initial targeted testing.', type: 'clinical', citations: [clinicalCitation] }],
    },
    {
      id: 'criterion-2',
      title: 'Results expected to inform management',
      status: 'met',
      explanation: 'The policy requires a reasonable expectation that results will alter surveillance or management; the record names both.',
      evidence: [{ id: 'evidence-2', title: 'Management impact', detail: 'A molecular diagnosis will guide surveillance and care planning.', type: 'policy', citations: [policyCitation, clinicalCitation] }],
    },
    {
      id: 'criterion-3',
      title: 'Prior targeted testing considered',
      status: 'met',
      explanation: 'Prior testing is documented and does not explain the full phenotype, supporting a broader trio approach.',
      evidence: [{ id: 'evidence-3', title: 'Testing history', detail: 'Targeted testing was inconclusive and does not replace the requested evaluation.', type: 'clinical', citations: [clinicalCitation] }],
    },
    {
      id: 'criterion-4',
      title: 'Ordered by qualified specialist',
      status: 'met',
      explanation: 'The request is supported by Jane Roe, MD, FACMG, a clinical geneticist.',
      evidence: [{ id: 'evidence-4', title: 'Specialist order', detail: 'The signed note identifies a qualified specialist as the ordering clinician.', type: 'administrative', citations: [clinicalCitation] }],
    },
    {
      id: 'criterion-5',
      title: 'Test is appropriate for the phenotype',
      status: 'met',
      explanation: 'Trio sequencing is proportionate to a complex, unexplained pediatric phenotype and is supported by the cited policy language.',
      evidence: [{ id: 'evidence-5', title: 'Appropriate test selection', detail: 'Trio sequencing can compare the child and both parents to clarify inheritance and diagnosis.', type: 'policy', citations: [policyCitation] }],
    },
  ],
  denials: [
    {
      id: 'denial-1',
      title: 'Medical necessity not established',
      payerLanguage: 'The requested service does not meet the plan’s requirements for medical necessity.',
      policyResponse: 'Policy 2026T0589AA supports testing when a suspected genetic disorder is present and results are expected to inform clinical management.',
      rebuttal: 'The clinical note connects John’s unexplained phenotype and prior inconclusive testing to a specific management need: establishing a diagnosis to guide surveillance.',
      citations: [denialCitation, policyCitation, clinicalCitation],
    },
    {
      id: 'denial-2',
      title: 'Additional documentation requested',
      payerLanguage: 'Additional documentation may be submitted for reconsideration.',
      policyResponse: 'The current record contains a signed specialist note, documented prior testing, and the applicable policy language.',
      rebuttal: 'The enclosed record closes the documentation gap without introducing unsupported clinical claims.',
      citations: [denialCitation, clinicalCitation],
    },
  ],
};