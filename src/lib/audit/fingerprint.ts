export interface FingerprintProfile {
  canvasHash: string;
  webglVendor: string;
  webglRenderer: string;
  audioHash: string;
  fonts: string[];
}

async function sha256(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function canvasHash(): Promise<string> {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 60;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "unsupported";
    ctx.textBaseline = "top";
    ctx.font = "14px 'Arial'";
    ctx.fillStyle = "#f60";
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = "#069";
    ctx.fillText("Exposure Audit", 2, 15);
    const grad = ctx.createLinearGradient(0, 0, 200, 0);
    grad.addColorStop(0, "rgba(255,0,0,1)");
    grad.addColorStop(1, "rgba(0,0,255,1)");
    ctx.fillStyle = grad;
    ctx.fillRect(50, 30, 100, 10);
    return (await sha256(canvas.toDataURL())).slice(0, 32);
  } catch {
    return "blocked";
  }
}

function webgl(): { vendor: string; renderer: string } {
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return { vendor: "unsupported", renderer: "unsupported" };
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (!dbg) return { vendor: String(gl.getParameter(gl.VENDOR)), renderer: String(gl.getParameter(gl.RENDERER)) };
    return {
      vendor: String(gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL)),
      renderer: String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)),
    };
  } catch {
    return { vendor: "blocked", renderer: "blocked" };
  }
}

async function audioHash(): Promise<string> {
  try {
    const AC =
      (window as unknown as { OfflineAudioContext?: typeof OfflineAudioContext; webkitOfflineAudioContext?: typeof OfflineAudioContext }).OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
    if (!AC) return "unsupported";
    const ctx = new AC(1, 44100, 44100);
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = 1000;
    const comp = ctx.createDynamicsCompressor();
    osc.connect(comp);
    comp.connect(ctx.destination);
    osc.start(0);
    const buf = await ctx.startRendering();
    const data = buf.getChannelData(0).slice(4500, 5000);
    let sum = 0;
    for (const v of data) sum += Math.abs(v);
    return (await sha256(String(sum))).slice(0, 32);
  } catch {
    return "blocked";
  }
}

function detectFonts(): string[] {
  const fontList = [
    "Arial", "Verdana", "Helvetica", "Times New Roman", "Courier New",
    "Georgia", "Palatino", "Garamond", "Book Antiqua", "Comic Sans MS",
    "Trebuchet MS", "Arial Black", "Impact", "Lucida Console", "Monaco",
    "Tahoma", "Calibri", "Cambria", "Consolas", "Segoe UI",
    "San Francisco", "Helvetica Neue", "Menlo", "Ubuntu", "Roboto",
  ];
  const baseFonts = ["monospace", "sans-serif", "serif"];
  const testString = "mmmmmmmmmmlli";
  const testSize = "72px";
  const body = document.body;
  const span = document.createElement("span");
  span.style.position = "absolute";
  span.style.left = "-9999px";
  span.style.fontSize = testSize;
  span.textContent = testString;
  body.appendChild(span);

  const baseDims: Record<string, { w: number; h: number }> = {};
  for (const base of baseFonts) {
    span.style.fontFamily = base;
    baseDims[base] = { w: span.offsetWidth, h: span.offsetHeight };
  }

  const detected: string[] = [];
  for (const font of fontList) {
    let installed = false;
    for (const base of baseFonts) {
      span.style.fontFamily = `'${font}',${base}`;
      if (span.offsetWidth !== baseDims[base].w || span.offsetHeight !== baseDims[base].h) {
        installed = true;
        break;
      }
    }
    if (installed) detected.push(font);
  }
  body.removeChild(span);
  return detected;
}

export async function getFingerprintProfile(): Promise<FingerprintProfile> {
  const [c, a] = await Promise.all([canvasHash(), audioHash()]);
  const gl = webgl();
  return {
    canvasHash: c,
    webglVendor: gl.vendor,
    webglRenderer: gl.renderer,
    audioHash: a,
    fonts: detectFonts(),
  };
}
