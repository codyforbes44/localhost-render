import { useCallback, useEffect, useState } from "react";
import { getNetworkProfile, type NetworkProfile } from "@/lib/audit/network";
import { getHardwareProfile, type HardwareProfile } from "@/lib/audit/hardware";
import { getFingerprintProfile, type FingerprintProfile } from "@/lib/audit/fingerprint";
import { detectWebRtcLeaks, type WebRtcResult } from "@/lib/audit/webrtc";
import { getStorageProfile, type StorageProfile } from "@/lib/audit/storage";

export interface AuditData {
  network?: NetworkProfile;
  hardware?: HardwareProfile;
  fingerprint?: FingerprintProfile;
  webrtc?: WebRtcResult;
  storage?: StorageProfile;
}

export type AuditStatus = "idle" | "running" | "done";

export function useAudit() {
  const [data, setData] = useState<AuditData>({});
  const [status, setStatus] = useState<AuditStatus>("idle");

  const run = useCallback(async () => {
    setStatus("running");
    setData({});

    // Synchronous-ish first so UI fills in
    const hardware = getHardwareProfile();
    setData((d) => ({ ...d, hardware }));

    const [network, fingerprint, webrtc, storage] = await Promise.all([
      getNetworkProfile(),
      getFingerprintProfile(),
      detectWebRtcLeaks(),
      getStorageProfile(),
    ]);

    setData({ network, hardware, fingerprint, webrtc, storage });
    setStatus("done");
  }, []);

  useEffect(() => {
    // Auto-run passive probes on mount (no user permissions involved)
    void run();
  }, [run]);

  return { data, status, run };
}
