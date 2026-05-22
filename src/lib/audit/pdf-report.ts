import { jsPDF } from "jspdf";
import type { AuditData } from "@/hooks/useAudit";
import { riskLevel, uniquenessScore } from "@/lib/audit/uniqueness";

type Row = [string, string];
interface Section {
  title: string;
  why?: string;
  rows: Row[];
}

const s = (v: unknown) => (v === undefined || v === null || v === "" ? "—" : String(v));

function buildSections(data: AuditData): Section[] {
  const out: Section[] = [];

  if (data.network) {
    const n = data.network;
    out.push({
      title: "Network & IP",
      why: "Your public IP reveals ISP, ASN, and approximate location.",
      rows: n.error
        ? [["Error", n.error]]
        : [
            ["Public IP", s(n.ip)],
            ["ISP / Org", s(n.isp)],
            ["ASN", s(n.asn)],
            ["City", s(n.city)],
            ["Region", s(n.region)],
            ["Country", s(n.country)],
            ["Timezone", s(n.timezone)],
            ["Connection", s(n.connectionType)],
            ["Downlink", s(n.downlink)],
          ],
    });
  }

  if (data.webrtc) {
    out.push({
      title: "WebRTC leaks",
      why: "WebRTC can expose your private LAN IP even through a VPN.",
      rows: [
        ["Local IPs", data.webrtc.localIps.join(", ") || "none"],
        ["Public IPs", data.webrtc.publicIps.join(", ") || "none"],
        ["Is leaking", String(data.webrtc.isLeaking)],
        ...(data.webrtc.error ? [["Error", data.webrtc.error] as Row] : []),
      ],
    });
  }

  if (data.signals) {
    const sg = data.signals;
    out.push({
      title: "Privacy signals & platform features",
      rows: [
        ["Do Not Track", sg.doNotTrack],
        ["Global Privacy Control", sg.globalPrivacyControl],
        ["Cookies enabled", String(sg.cookiesEnabled)],
        ["Secure context", String(sg.secureContext)],
        ["Online", String(sg.online)],
        ["Service Worker", String(sg.serviceWorker)],
        ["WebGPU", String(sg.webgpu)],
        ["Crypto Subtle", String(sg.cryptoSubtle)],
        ["PDF viewer", String(sg.pdfViewerEnabled)],
        ["Plugins", String(sg.pluginsCount)],
        ["MIME types", String(sg.mimeTypesCount)],
        ["Referrer", sg.referrer],
      ],
    });
  }

  if (data.hardware) {
    const h = data.hardware;
    out.push({
      title: "Browser & hardware",
      why: "Read with zero permissions. Combined, they narrow you to a small population.",
      rows: [
        ["Platform", h.platform],
        ["Language", h.language],
        ["Languages", h.languages],
        ["CPU cores", h.cores],
        ["Device memory", h.memory],
        ["Screen", h.screen],
        ["Color depth", h.colorDepth],
        ["Pixel ratio", String(h.pixelRatio)],
        ["Touch points", String(h.touchPoints)],
        ["Timezone", h.timezone],
        ["User agent", h.userAgent],
      ],
    });
  }

  if (data.preferences) {
    const p = data.preferences;
    out.push({
      title: "System preferences",
      rows: [
        ["Color scheme", p.colorScheme],
        ["Reduced motion", p.reducedMotion],
        ["Reduced transparency", p.reducedTransparency],
        ["Contrast", p.contrast],
        ["Forced colors", p.forcedColors],
        ["Pointer", p.pointer],
        ["Hover", p.hover],
        ["Orientation", p.orientation],
      ],
    });
  }

  if (data.fingerprint) {
    const f = data.fingerprint;
    out.push({
      title: "Fingerprint (canvas, WebGL, audio, fonts)",
      why: "Stable IDs that survive clearing cookies.",
      rows: [
        ["Canvas hash", s(f.canvasHash)],
        ["Audio hash", s(f.audioHash)],
        ["WebGL vendor", s(f.webglVendor)],
        ["WebGL renderer", s(f.webglRenderer)],
        ["Fonts detected", String(f.fonts.length)],
        ["Fonts", f.fonts.join(", ") || "—"],
      ],
    });
  }

  if (data.speech) {
    out.push({
      title: "Speech voices",
      rows: [
        ["Voices available", String(data.speech.voicesCount)],
        ["Sample", data.speech.sample.join("; ") || "—"],
      ],
    });
  }

  if (data.media) {
    out.push({
      title: "Media devices",
      rows: [
        ["Microphones", String(data.media.audioInputs)],
        ["Speakers", String(data.media.audioOutputs)],
        ["Cameras", String(data.media.videoInputs)],
        ["Labels readable", String(data.media.hasLabels)],
      ],
    });
  }

  if (data.permissions) {
    out.push({
      title: "Permissions API status",
      rows: data.permissions.map((p) => [p.name, p.state] as Row),
    });
  }

  if (data.storage) {
    const st = data.storage;
    out.push({
      title: "Storage footprint",
      rows: [
        ["Cookies", String(st.cookies)],
        ["localStorage keys", String(st.localStorageKeys)],
        ["sessionStorage keys", String(st.sessionStorageKeys)],
        ["IndexedDB", st.indexedDb],
      ],
    });
  }

  if (data.estimate) {
    const e = data.estimate;
    out.push({
      title: "Storage quota",
      rows: [
        ["Usage", e.usage],
        ["Quota", e.quota],
        ["Percent used", e.percent],
        ["Persisted", e.persisted],
      ],
    });
  }

  return out;
}

export function generateAuditPdf(data: AuditData): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentW = pageW - margin * 2;
  let y = margin;

  const ensure = (needed: number) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Client-Side Exposure Audit", margin, y);
  y += 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(110);
  doc.text(`Generated ${new Date().toLocaleString()}`, margin, y);
  y += 14;
  doc.text("All probes ran locally in your browser. No data was uploaded.", margin, y);
  y += 20;
  doc.setTextColor(0);

  // Summary
  const risk = riskLevel(data);
  const uq = uniquenessScore(data);
  doc.setDrawColor(220);
  doc.setFillColor(245, 245, 247);
  doc.roundedRect(margin, y, contentW, 70, 6, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Summary", margin + 12, y + 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Risk level: ${risk.label} (score ${risk.score})`, margin + 12, y + 36);
  doc.text(`Identifiers collected: ${uq.identifiers}`, margin + 12, y + 50);
  doc.text(`Approximate uniqueness: ${uq.rarity} browsers`, margin + 12, y + 64);
  y += 84;

  // Sections
  const sections = buildSections(data);
  for (const sec of sections) {
    ensure(40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(sec.title, margin, y);
    y += 14;
    if (sec.why) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(110);
      const lines = doc.splitTextToSize(sec.why, contentW);
      ensure(lines.length * 11 + 4);
      doc.text(lines, margin, y);
      y += lines.length * 11 + 4;
      doc.setTextColor(0);
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const labelW = 150;
    const valueW = contentW - labelW - 8;
    for (const [label, value] of sec.rows) {
      const wrapped = doc.splitTextToSize(value, valueW);
      const rowH = Math.max(14, wrapped.length * 12 + 2);
      ensure(rowH);
      doc.setTextColor(110);
      doc.text(label, margin, y + 10);
      doc.setTextColor(0);
      doc.text(wrapped, margin + labelW, y + 10);
      y += rowH;
      doc.setDrawColor(235);
      doc.line(margin, y, margin + contentW, y);
      y += 4;
    }
    y += 12;
  }

  // Footer page numbers
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(140);
    doc.text(
      `Exposure Audit · page ${i} of ${total}`,
      pageW / 2,
      pageH - 20,
      { align: "center" },
    );
  }

  return doc;
}

export function downloadAuditPdf(data: AuditData) {
  const doc = generateAuditPdf(data);
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  doc.save(`exposure-audit-${stamp}.pdf`);
}
