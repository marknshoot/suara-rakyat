const DIGITS = /\d{6,}/g;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g;

export function maskPersonal(text: string) {
  return text.replace(EMAIL, "[email]").replace(DIGITS, "[angka]");
}
