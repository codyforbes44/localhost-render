export interface PreferencesProfile {
  colorScheme: string;
  reducedMotion: string;
  reducedTransparency: string;
  contrast: string;
  forcedColors: string;
  pointer: string;
  hover: string;
  anyHover: string;
  orientation: string;
}

function mq(query: string, ifTrue: string, ifFalse = "no"): string {
  return window.matchMedia(query).matches ? ifTrue : ifFalse;
}

export function getPreferencesProfile(): PreferencesProfile {
  return {
    colorScheme: mq("(prefers-color-scheme: dark)", "dark", "light"),
    reducedMotion: mq("(prefers-reduced-motion: reduce)", "reduce", "no-preference"),
    reducedTransparency: mq("(prefers-reduced-transparency: reduce)", "reduce", "no-preference"),
    contrast: mq("(prefers-contrast: more)", "more", mq("(prefers-contrast: less)", "less", "no-preference")),
    forcedColors: mq("(forced-colors: active)", "active", "none"),
    pointer: mq("(pointer: coarse)", "coarse", mq("(pointer: fine)", "fine", "none")),
    hover: mq("(hover: hover)", "hover", "none"),
    anyHover: mq("(any-hover: hover)", "hover", "none"),
    orientation: mq("(orientation: portrait)", "portrait", "landscape"),
  };
}

export interface StorageEstimate {
  usage: string;
  quota: string;
  percent: string;
  persisted: string;
}

export async function getStorageEstimate(): Promise<StorageEstimate> {
  if (!navigator.storage?.estimate) {
    return { usage: "n/a", quota: "n/a", percent: "n/a", persisted: "n/a" };
  }
  const e = await navigator.storage.estimate();
  const fmt = (n?: number) =>
    typeof n === "number" ? (n / 1024 / 1024).toFixed(1) + " MB" : "n/a";
  let persisted = "unknown";
  try {
    persisted = (await navigator.storage.persisted?.()) ? "yes" : "no";
  } catch { /* ignore */ }
  return {
    usage: fmt(e.usage),
    quota: fmt(e.quota),
    percent:
      typeof e.usage === "number" && typeof e.quota === "number" && e.quota > 0
        ? ((e.usage / e.quota) * 100).toFixed(2) + "%"
        : "n/a",
    persisted,
  };
}
