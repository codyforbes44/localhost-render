export interface WebRtcResult {
  localIps: string[];
  publicIps: string[];
  isLeaking: boolean;
  error?: string;
}

export async function detectWebRtcLeaks(): Promise<WebRtcResult> {
  const localIps = new Set<string>();
  const publicIps = new Set<string>();

  try {
    const pc = new RTCPeerConnection({ iceServers: [] });
    pc.createDataChannel("");
    const ipRegex = /([0-9]{1,3}\.){3}[0-9]{1,3}|([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}/g;

    pc.onicecandidate = (event) => {
      if (!event.candidate) return;
      const matches = event.candidate.candidate.match(ipRegex);
      if (!matches) return;
      for (const ip of matches) {
        if (ip === "127.0.0.1" || ip.endsWith(".local")) continue;
        if (/^(10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.|192\.168\.|169\.254\.|fc|fd|fe80)/i.test(ip)) {
          localIps.add(ip);
        } else {
          publicIps.add(ip);
        }
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await new Promise((r) => setTimeout(r, 2000));
    pc.close();

    return {
      localIps: [...localIps],
      publicIps: [...publicIps],
      isLeaking: localIps.size > 0,
    };
  } catch (e) {
    return { localIps: [], publicIps: [], isLeaking: false, error: (e as Error).message };
  }
}
