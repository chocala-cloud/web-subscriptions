// Outside the 'use server' file, which may export only async functions
export interface SignInMockState {
  error: string | null;
}

export const SIGN_IN_MOCK_IDLE: SignInMockState = { error: null };
