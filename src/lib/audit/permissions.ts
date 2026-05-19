export async function probeGeolocation(): Promise<string> {
  if (!("geolocation" in navigator)) return "Geolocation not supported";
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve(
          `Lat ${pos.coords.latitude.toFixed(5)}, Lon ${pos.coords.longitude.toFixed(5)} (±${Math.round(pos.coords.accuracy)}m)`,
        ),
      (err) => resolve(`Denied or unavailable: ${err.message}`),
      { timeout: 8000 },
    );
  });
}

export async function probeBattery(): Promise<string> {
  const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }> };
  if (!nav.getBattery) return "Battery API not supported (good — privacy improvement)";
  try {
    const b = await nav.getBattery();
    return `${Math.round(b.level * 100)}% • ${b.charging ? "charging" : "discharging"}`;
  } catch {
    return "Blocked";
  }
}

export async function probeClipboard(): Promise<string> {
  if (!navigator.clipboard?.readText) return "Clipboard read not supported";
  try {
    const text = await navigator.clipboard.readText();
    return text ? `Read ${text.length} characters from clipboard` : "Clipboard empty";
  } catch (e) {
    return `Denied: ${(e as Error).message}`;
  }
}
