export interface SignalsProfile {
  doNotTrack: string;
  globalPrivacyControl: string;
  cookiesEnabled: boolean;
  online: boolean;
  secureContext: boolean;
  serviceWorker: boolean;
  webgpu: boolean;
  cryptoSubtle: boolean;
  pdfViewerEnabled: boolean;
  pluginsCount: number;
  mimeTypesCount: number;
  referrer: string;
}

export function getSignalsProfile(): SignalsProfile {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; pdfViewerEnabled?: boolean };
  return {
    doNotTrack: navigator.doNotTrack === "1" ? "On" : navigator.doNotTrack === "0" ? "Off" : "Not set",
    globalPrivacyControl: nav.globalPrivacyControl ? "On" : "Not signaled",
    cookiesEnabled: navigator.cookieEnabled,
    online: navigator.onLine,
    secureContext: window.isSecureContext,
    serviceWorker: "serviceWorker" in navigator,
    webgpu: "gpu" in navigator,
    cryptoSubtle: !!crypto.subtle,
    pdfViewerEnabled: !!nav.pdfViewerEnabled,
    pluginsCount: navigator.plugins?.length ?? 0,
    mimeTypesCount: navigator.mimeTypes?.length ?? 0,
    referrer: document.referrer || "(none)",
  };
}
