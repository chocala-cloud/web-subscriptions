// The catalogue serves no questions yet: these are CreateOrganization's kindDetails bodies, all optional
export const COMPANY_SIZES = [
  'FROM_1_TO_10',
  'FROM_11_TO_50',
  'FROM_51_TO_200',
  'FROM_201_TO_1000',
  'OVER_1000',
] as const;

export type KindDetailField =
  | { key: string; type: 'text'; maxLength: number }
  | { key: string; type: 'choice'; options: readonly string[] };

const text = (key: string, maxLength: number): KindDetailField => ({
  key,
  type: 'text',
  maxLength,
});

const KIND_DETAIL_FIELDS: Readonly<Record<string, readonly KindDetailField[]>> = {
  COMPANY: [text('company', 100), { key: 'size', type: 'choice', options: COMPANY_SIZES }],
  COMPANY_TEAM: [text('company', 100)],
  SPORTS_TEAM: [text('sport', 60)],
  ESPORTS_TEAM: [text('game', 60)],
  STUDENTS: [text('school', 100)],
  CLASS: [text('course', 100)],
  VOLUNTEERS: [text('cause', 100)],
  FRIENDS_FAMILY: [],
  OTHER: [text('description', 200)],
};

// A kind the web does not know yet asks nothing, so a new code never breaks the form
export function kindDetailFields(kind: string): readonly KindDetailField[] {
  return KIND_DETAIL_FIELDS[kind] ?? [];
}
