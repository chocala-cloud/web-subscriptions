// Fills the {holes} of a dictionary template; a hole without a value stays as written
export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (hole, key: string) =>
    key in values ? String(values[key]) : hole
  );
}

// The translation of a catalogue code, else the name the API served
export function translateCode(
  texts: Readonly<Record<string, string>>,
  code: string,
  served: string
): string {
  return texts[code] ?? served;
}

export interface Segment {
  text: string;
  strong: boolean;
}

// Splits a filled template on its **…** marks: every other segment is set in bold
export function emphasis(text: string): Segment[] {
  return text
    .split('**')
    .map((part, index) => ({ text: part, strong: index % 2 === 1 }))
    .filter(({ text: part }) => part !== '');
}
