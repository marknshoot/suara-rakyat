// Application ID Google Play bisa diketik langsung (com.bpjstku) atau ditempel sebagai tautan utuh
// (https://play.google.com/store/apps/details?id=com.bpjstku&hl=id). Dipakai peramban dan server.

export const APP_ID_RE = /^[A-Za-z][\w]*(\.[\w]+)+$/;

/** Ambil application ID dari tautan Play Store, atau kembalikan teksnya kalau bukan tautan. */
export function parseAppId(raw: string): string {
  const m = raw.match(/[?&]id=([\w.]+)/);
  return (m ? m[1] : raw).trim();
}

export function isValidAppId(id: string): boolean {
  return id.length <= 150 && APP_ID_RE.test(id);
}
