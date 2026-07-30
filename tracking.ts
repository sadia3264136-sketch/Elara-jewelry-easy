// Server-only utility (imported only from *.functions.ts server handlers).
// No secrets here, but the logic only ever needs to run server-side.

// Avoids visually confusing characters (0/O, 1/I/L) since customers type
// this back in on the tracking page.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateTrackingCode(length = 7): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return code;
}
