export type AccountInfo = {
  name: string;
  email: string;
  emailVerified: boolean;
  activeSessions: number;
  canChangeEmail: boolean;
};

// UI feedback only. The account API remains the authority for all validation.
export function passwordChecks(current: string, next: string, confirmation: string) {
  return {
    length: next.length >= 12 && next.length <= 128,
    different: current.length > 0 && next.length > 0 && next !== current,
    matches: next.length > 0 && next === confirmation,
  };
}

export function nameCanSave(name: string, savedName: string) {
  const value = name.trim();
  return value.length >= 3 && value.length <= 120 && value !== savedName;
}

export function emailCanSave(email: string, savedEmail: string) {
  const value = email.trim().toLowerCase();
  return value.length > 0 && value.length <= 254 && value !== savedEmail.trim().toLowerCase();
}

export function otherSessionCount(activeSessions: number) {
  return Math.max(0, activeSessions - 1);
}
