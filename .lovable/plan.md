# Client-Side Exposure Audit

A single-page educational tool that shows users exactly what data their browser leaks to any website by default. All probes run locally in the browser; nothing is stored or sent to our backend.

## Pages & routes

- `/` (src/routes/index.tsx) — the audit dashboard. Single page, no auth, no backend.
- `__root.tsx` — update head/meta for SEO (title: "Client-Side Exposure Audit", description, og tags).

## UI structure

Single scrollable dashboard with a hero, disclaimer banner, and a grid of "report cards":

1. **Hero** — title, one-sentence purpose, "Run audit" CTA, prominent disclaimer ("Educational tool. No data leaves your browser. Nothing is stored.").
2. **Summary strip** — uniqueness score ("Your fingerprint is unique among ~1 in N users"), number of identifiers detected. Computed from collected signals.
3. **Network & IP card** — public IP, ISP/org, ASN, city/region/country, timezone, connection type/downlink. Source: `https://ipapi.co/json/` + `navigator.connection`. Includes "what this reveals" explainer.
4. **Browser & hardware card** — user agent, platform, language(s), CPU cores, device memory, screen resolution, color depth, pixel ratio, touch support.
5. **Fingerprint card** — canvas hash (truncated), WebGL vendor/renderer, AudioContext hash, detected fonts (from a curated list via width-measurement).
6. **WebRTC leak card** — local IPs and public IPs surfaced via `RTCPeerConnection` ICE candidates; warning when local IPs are exposed.
7. **Permissions card (active probes)** — buttons the user must click to trigger:
   - Precise geolocation (Geolocation API)
   - Battery status (where supported)
   - Clipboard read (where supported)
   Each clearly labeled "requires your permission".
8. **Storage card** — counts of cookies, localStorage keys, sessionStorage keys, IndexedDB databases (where enumerable). Read-only.
9. **DNS rebinding explainer card** — static educational diagram + step-by-step explanation, no live probe.
10. **Mitigations section** — bullet list of defenses (privacy browsers, extensions, disabling WebRTC, DNS rebinding protection on routers, etc.).
11. **Footer** — repeat disclaimer, link to learn-more resources.

Each card: title, status badge (OK / Exposed / Blocked), the captured values in a clean key/value layout, and a short "Why this matters" paragraph.

## Code layout

- `src/routes/index.tsx` — composes the dashboard, runs probes on mount via a `useAudit` hook, renders cards.
- `src/components/audit/` — one component per card (`NetworkCard`, `HardwareCard`, `FingerprintCard`, `WebRtcCard`, `PermissionsCard`, `StorageCard`, `DnsRebindingCard`, `MitigationsSection`, `SummaryStrip`, `DisclaimerBanner`).
- `src/lib/audit/` — pure probe modules, each exporting one async function:
  - `network.ts` (ipapi fetch + `navigator.connection`)
  - `hardware.ts` (navigator/screen fields)
  - `fingerprint.ts` (canvas, webgl, audio, fonts)
  - `webrtc.ts` (RTCPeerConnection ICE gathering)
  - `permissions.ts` (geolocation, battery, clipboard wrappers)
  - `storage.ts` (cookies/local/session/indexedDB counts)
  - `uniqueness.ts` (rough rarity score from collected signals)
- `src/hooks/useAudit.ts` — orchestrates probes, exposes `{ data, status, run }` to the page. No persistence, no network beyond the GeoIP fetch.

## Design

- Reuse existing Shadcn components (Card, Badge, Button, Alert, Separator, Tabs if needed).
- Stick to the project's existing semantic tokens in `src/styles.css`; no custom colors in components.
- Status badges use `secondary` (info), `default` (exposed), `outline` (blocked/not supported), `destructive` (active leak like WebRTC local IP).
- Responsive grid: 1 col mobile, 2 col md, 3 col xl.

## Safeguards built into the app

- No backend calls except the GeoIP fetch. No analytics. No Lovable Cloud.
- Disclaimer banner is always visible on the page (not dismissible) and repeated in the footer.
- All probe results live in React state only; nothing written to localStorage, sessionStorage, cookies, or IndexedDB by us.
- Active probes (geolocation, battery, clipboard) require an explicit button click; they are never auto-run on load.
- Each card has a "What this means" explainer so the tool reads as educational, not adversarial.

## Out of scope

- No exploits, no scanning of third-party hosts, no port scanning, no DNS rebinding live attempt.
- No user accounts, no database, no edge functions, no Lovable Cloud.
- No CSV/PDF export (would imply data retention encouragement).
