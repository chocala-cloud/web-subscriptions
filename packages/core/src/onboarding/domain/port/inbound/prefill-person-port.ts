export interface PrefillPersonOutputValue {
  email: string;
}

export interface PrefillPersonPort {
  handle(): Promise<PrefillPersonOutputValue>;
}
