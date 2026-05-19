export interface NetworkProfile {
  ip?: string;
  isp?: string;
  asn?: string;
  city?: string;
  region?: string;
  country?: string;
  timezone?: string;
  connectionType?: string;
  downlink?: string;
  error?: string;
}

export async function getNetworkProfile(): Promise<NetworkProfile> {
  const profile: NetworkProfile = {};
  try {
    const res = await fetch("https://ipapi.co/json/");
    if (!res.ok) throw new Error("GeoIP API failed");
    const data = await res.json();
    profile.ip = data.ip;
    profile.isp = data.org;
    profile.asn = data.asn;
    profile.city = data.city;
    profile.region = data.region;
    profile.country = data.country_name;
    profile.timezone = data.timezone;
  } catch (e) {
    profile.error = (e as Error).message;
  }

  const conn = (navigator as Navigator & { connection?: { effectiveType?: string; downlink?: number } }).connection;
  if (conn) {
    profile.connectionType = conn.effectiveType ?? "unknown";
    if (typeof conn.downlink === "number") profile.downlink = `${conn.downlink} Mbps`;
  } else {
    profile.connectionType = "Not exposed by browser";
  }

  return profile;
}
