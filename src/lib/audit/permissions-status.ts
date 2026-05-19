export interface PermissionStatusItem {
  name: string;
  state: string;
}

const NAMES = [
  "geolocation",
  "notifications",
  "camera",
  "microphone",
  "clipboard-read",
  "clipboard-write",
  "persistent-storage",
  "push",
  "midi",
  "accelerometer",
  "gyroscope",
  "magnetometer",
];

export async function getPermissionsStatus(): Promise<PermissionStatusItem[]> {
  if (!("permissions" in navigator)) return [{ name: "permissions", state: "API not supported" }];
  const out: PermissionStatusItem[] = [];
  for (const name of NAMES) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const status = await navigator.permissions.query({ name: name as any });
      out.push({ name, state: status.state });
    } catch {
      out.push({ name, state: "not queryable" });
    }
  }
  return out;
}
