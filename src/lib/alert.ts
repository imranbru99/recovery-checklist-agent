export const CLINIC_ALERT = "contact your clinic or emergency services.";

export function watchWords(text: string) {
  return /\b(?:fever|bleeding)\b/i.test(text);
}
