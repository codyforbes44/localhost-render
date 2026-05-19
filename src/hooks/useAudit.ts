import { useCallback, useEffect, useState } from "react";
import { getNetworkProfile, type NetworkProfile } from "@/lib/audit/network";
import { getHardwareProfile, type HardwareProfile } from "@/lib/audit/hardware";
import { getFingerprintProfile, type FingerprintProfile } from "@/lib/audit/fingerprint";
import { detectWebRtcLeaks, type WebRtcResult } from "@/lib/audit/webrtc";
import { getStorageProfile, type StorageProfile } from "@/lib/audit/storage";
import { getSignalsProfile, type SignalsProfile } from "@/lib/audit/signals";
import { getPermissionsStatus, type PermissionStatusItem } from "@/lib/audit/permissions-status";
import { getMediaProfile, getSpeechProfile, type MediaProfile, type SpeechProfile } from "@/lib/audit/media";
import { getPreferencesProfile, getStorageEstimate, type PreferencesProfile, type StorageEstimate } from "@/lib/audit/preferences";

export interface AuditData {
  network?: NetworkProfile;
  hardware?: HardwareProfile;
  fingerprint?: FingerprintProfile;
  webrtc?: WebRtcResult;
  storage?: StorageProfile;
  signals?: SignalsProfile;
  permissions?: PermissionStatusItem[];
  media?: MediaProfile;
  speech?: SpeechProfile;
  preferences?: PreferencesProfile;
  estimate?: StorageEstimate;
}

export type AuditStatus = "idle" | "running" | "done";

export function useAudit() {
  const [data, setData] = useState<AuditData>({});
  const [status, setStatus] = useState<AuditStatus>("idle");

  const run = useCallback(async () => {
    setStatus("running");
    setData({});

    const hardware = getHardwareProfile();
    const signals = getSignalsProfile();
    const preferences = getPreferencesProfile();
    setData((d) => ({ ...d, hardware, signals, preferences }));

    const [network, fingerprint, webrtc, storage, permissions, media, speech, estimate] =
      await Promise.all([
        getNetworkProfile(),
        getFingerprintProfile(),
        detectWebRtcLeaks(),
        getStorageProfile(),
        getPermissionsStatus(),
        getMediaProfile(),
        getSpeechProfile(),
        getStorageEstimate(),
      ]);

    setData({
      network,
      hardware,
      fingerprint,
      webrtc,
      storage,
      signals,
      permissions,
      media,
      speech,
      preferences,
      estimate,
    });
    setStatus("done");
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  return { data, status, run };
}
