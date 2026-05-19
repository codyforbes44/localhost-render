export interface MediaProfile {
  audioInputs: number;
  audioOutputs: number;
  videoInputs: number;
  hasLabels: boolean;
  error?: string;
}

export async function getMediaProfile(): Promise<MediaProfile> {
  if (!navigator.mediaDevices?.enumerateDevices) {
    return { audioInputs: 0, audioOutputs: 0, videoInputs: 0, hasLabels: false, error: "Not supported" };
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    let ai = 0, ao = 0, vi = 0, labeled = false;
    for (const d of devices) {
      if (d.kind === "audioinput") ai++;
      else if (d.kind === "audiooutput") ao++;
      else if (d.kind === "videoinput") vi++;
      if (d.label) labeled = true;
    }
    return { audioInputs: ai, audioOutputs: ao, videoInputs: vi, hasLabels: labeled };
  } catch (e) {
    return { audioInputs: 0, audioOutputs: 0, videoInputs: 0, hasLabels: false, error: (e as Error).message };
  }
}

export interface SpeechProfile {
  voicesCount: number;
  sample: string[];
}

export async function getSpeechProfile(): Promise<SpeechProfile> {
  if (!("speechSynthesis" in window)) return { voicesCount: 0, sample: [] };
  // Voices populate async on some browsers
  let voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    await new Promise<void>((resolve) => {
      const t = setTimeout(() => resolve(), 1000);
      window.speechSynthesis.onvoiceschanged = () => {
        clearTimeout(t);
        resolve();
      };
    });
    voices = window.speechSynthesis.getVoices();
  }
  return {
    voicesCount: voices.length,
    sample: voices.slice(0, 6).map((v) => `${v.name} (${v.lang})`),
  };
}
