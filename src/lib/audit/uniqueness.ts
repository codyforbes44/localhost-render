import type { FingerprintProfile } from "./fingerprint";
import type { HardwareProfile } from "./hardware";

export function uniquenessScore(fp: FingerprintProfile, hw: HardwareProfile): {
  identifiers: number;
  rarity: string;
} {
  let signals = 0;
  if (fp.canvasHash && fp.canvasHash !== "blocked") signals++;
  if (fp.audioHash && fp.audioHash !== "blocked") signals++;
  if (fp.webglRenderer && fp.webglRenderer !== "unsupported") signals++;
  signals += Math.min(fp.fonts.length, 8);
  if (hw.cores !== "Unknown") signals++;
  if (hw.memory !== "Unknown / hidden") signals++;
  if (hw.screen) signals++;
  if (hw.timezone) signals++;
  if (hw.languages) signals++;

  // Rough heuristic: each independent signal contributes ~2x rarity
  const rarity = Math.min(2 ** signals, 1_000_000_000);
  const formatted =
    rarity > 1_000_000
      ? `1 in ${(rarity / 1_000_000).toFixed(1)}M`
      : rarity > 1_000
        ? `1 in ${(rarity / 1_000).toFixed(1)}K`
        : `1 in ${rarity}`;
  return { identifiers: signals, rarity: formatted };
}
