export const OWNER_EMAIL = "tamerumengesha209@gmail.com";

export function isOwnerEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === OWNER_EMAIL);
}
