export type Citation = {
  id: string;
  label: string;
  sourceId: string;
  page: string;
  excerpt: string;
};

export type Evidence = {
  id: string;
  title: string;
  detail: string;
  type: 'clinical' | 'policy' | 'administrative';
  citations: Citation[];
};

export type Criterion = {
  id: string;
  title: string;
  status: 'met' | 'partial' | 'gap';
  explanation: string;
  evidence: Evidence[];
};

export type Denial = {
  id: string;
  title: string;
  payerLanguage: string;
  policyResponse: string;
  rebuttal: string;
  citations: Citation[];
};

export type DocumentSource = {
  id: string;
  title: string;
  kind: 'Policy' | 'Clinical note' | 'Denial letter';
  meta: string;
  pages: number;
  excerpt: string;
  body: string;
  highlights: string[];
};

export type Case = {
  id: string;
  member: string;
  memberAge: string;
  payer: string;
  procedure: string;
  policyId: string;
  clinician: string;
  updatedAt: string;
  criteria: Criterion[];
  denials: Denial[];
  documents: DocumentSource[];
  letter: string;
};

export type AssistantMessage = {
  id: string;
  from: 'user' | 'appealo';
  text: string;
  createdAt: string;
};