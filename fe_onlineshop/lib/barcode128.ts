// Minimal, dependency-free Code 128 (subset B) encoder.
// Returns the black-bar rectangles (in module units) so a component can render
// a crisp SVG barcode — no canvas, no external library, works at build time and
// on the server. Code B covers printable ASCII (32..126), which is all a JNE
// AWB / order number ever contains.

// Canonical Code 128 bar/space width patterns, index 0..106.
// Each pattern is 6 module-widths (bar,space,bar,space,bar,space) except the
// stop pattern (index 106) which is 7 (… ending in the terminating bar).
const PATTERNS = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213",
  "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132",
  "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211",
  "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331",
  "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111",
  "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214",
  "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141",
  "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141",
  "114131", "311141", "411131", "211412", "211214", "211232", "2331112",
];

const START_B = 104;
const STOP = 106;

export interface Code128Result {
  /** Total width in module units (multiply by module px for rendering). */
  width: number;
  /** Black bars: x offset + width, both in module units. */
  bars: { x: number; w: number }[];
}

// Encodes `text` as Code 128 subset B. Characters outside 32..126 are replaced
// with '?' so the function never throws on unexpected input.
export function encodeCode128B(text: string): Code128Result {
  const clean = text.replace(/[^\x20-\x7e]/g, "?");

  const codes: number[] = [START_B];
  let checksum = START_B;
  for (let i = 0; i < clean.length; i++) {
    const value = clean.charCodeAt(i) - 32;
    codes.push(value);
    checksum += value * (i + 1);
  }
  codes.push(checksum % 103);
  codes.push(STOP);

  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const code of codes) {
    const pattern = PATTERNS[code];
    for (let j = 0; j < pattern.length; j++) {
      const w = pattern.charCodeAt(j) - 48; // '0'
      if (j % 2 === 0) bars.push({ x, w }); // even index = bar
      x += w;
    }
  }

  return { width: x, bars };
}
