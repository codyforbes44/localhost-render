export interface HardwareProfile {
  userAgent: string;
  platform: string;
  language: string;
  languages: string;
  cores: string;
  memory: string;
  screen: string;
  colorDepth: string;
  pixelRatio: number;
  touchPoints: number;
  timezone: string;
}

export function getHardwareProfile(): HardwareProfile {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    languages: (navigator.languages || []).join(", "),
    cores: String(navigator.hardwareConcurrency ?? "Unknown"),
    memory: nav.deviceMemory ? `${nav.deviceMemory} GB` : "Unknown / hidden",
    screen: `${window.screen.width} × ${window.screen.height}`,
    colorDepth: `${window.screen.colorDepth}-bit`,
    pixelRatio: window.devicePixelRatio,
    touchPoints: navigator.maxTouchPoints ?? 0,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
