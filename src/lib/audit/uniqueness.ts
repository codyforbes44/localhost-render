import type { AuditData } from "@/hooks/useAudit";

export function uniquenessScore(data: AuditData): { identifiers: number; rarity: string } {
  let signals = 0;
  const fp = data.fingerprint;
  const hw = data.hardware;
  const sp = data.speech;
  const md = data.media;
  const pf = data.preferences;
  const sg = data.signals;

  if (fp) {
    if (fp.canvasHash && fp.canvasHash !== "blocked") signals++;
    if (fp.audioHash && fp.audioHash !== "blocked") signals++;
    if (fp.webglRenderer && fp.webglRenderer !== "unsupported") signals++;
    signals += Math.min(fp.fonts.length, 8);
  }
  if (hw) {
    if (hw.cores !== "Unknown") signals++;
    if (hw.memory !== "Unknown / hidden") signals++;
    if (hw.screen) signals++;
    if (hw.timezone) signals++;
    if (hw.languages) signals++;
  }
  if (sp && sp.voicesCount > 0) signals += 2;
  if (md && md.audioInputs + md.audioOutputs + md.videoInputs > 0) signals += 1;
  if (pf) signals += 2; // pointer/hover/color-scheme combos
  if (sg) {
    if (sg.webgpu) signals++;
    if (sg.pluginsCount > 0) signals++;
  }

  const rarity = Math.min(2 ** signals, 1_000_000_000);
  const formatted =
    rarity > 1_000_000
      ? `1 in ${(rarity / 1_000_000).toFixed(1)}M`
      : rarity > 1_000
        ? `1 in ${(rarity / 1_000).toFixed(1)}K`
        : `1 in ${rarity}`;
  return { identifiers: signals, rarity: formatted };
}

export function riskLevel(data: AuditData): { score: number; label: string; tone: "ok" | "warn" | "high" } {
  let risk = 0;
  if (data.webrtc?.isLeaking) risk += 3;
  if (data.fingerprint && data.fingerprint.canvasHash !== "blocked") risk += 2;
  if (data.fingerprint && data.fingerprint.fonts.length > 10) risk += 1;
  if (data.network?.ip) risk += 2;
  if (data.signals?.doNotTrack !== "On" && data.signals?.globalPrivacyControl !== "On") risk += 1;
  if (data.storage && data.storage.cookies + data.storage.localStorageKeys > 5) risk += 1;
  if (data.speech && data.speech.voicesCount > 20) risk += 1;

  const tone: "ok" | "warn" | "high" = risk >= 7 ? "high" : risk >= 4 ? "warn" : "ok";
  const label = risk >= 7 ? "High exposure" : risk >= 4 ? "Moderate exposure" : "Low exposure";
  return { score: risk, label, tone };
}
