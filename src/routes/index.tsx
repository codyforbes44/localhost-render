import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useAudit } from "@/hooks/useAudit";
import { AuditCard, Row, Skeleton } from "@/components/audit/AuditCard";
import { SectionNav } from "@/components/audit/SectionNav";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { riskLevel, uniquenessScore } from "@/lib/audit/uniqueness";
import { probeBattery, probeClipboard, probeGeolocation } from "@/lib/audit/permissions";
import { downloadAuditPdf } from "@/lib/audit/pdf-report";
import {
  ShieldAlert,
  RefreshCw,
  Download,
  Globe,
  Cpu,
  Fingerprint,
  Wifi,
  Database,
  KeyRound,
  Mic,
  Settings2,
  HardDrive,
  Network,
  Lock,
  Eye,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Client-Side Exposure Audit — See what your browser leaks" },
      {
        name: "description",
        content:
          "A live, in-browser privacy audit. See the network, hardware, fingerprint, and permission signals any website can read about you. Nothing is stored.",
      },
      { name: "theme-color", content: "#0f172a" },
      { property: "og:title", content: "Client-Side Exposure Audit" },
      {
        property: "og:description",
        content: "Educational tool — see exactly what your browser exposes to every website you visit.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
});

function Index() {
  const { data, status, run } = useAudit();
  const [geo, setGeo] = useState<string>();
  const [battery, setBattery] = useState<string>();
  const [clip, setClip] = useState<string>();

  const score = useMemo(() => uniquenessScore(data), [data]);
  const risk = useMemo(() => riskLevel(data), [data]);
  const ready = status === "done";
  const riskPercent = Math.min(100, risk.score * 10);

  return (
    <main className="min-h-dvh bg-background">
      {/* Hero */}
      <section className="border-b">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <ShieldAlert className="h-4 w-4" />
            Educational privacy tool
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Client-Side Exposure Audit
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            A live mirror of what any website can passively learn about you. Every probe runs in
            your browser. Nothing is sent to our servers, nothing is stored.
          </p>

          <Alert className="mt-5">
            <Lock className="h-4 w-4" />
            <AlertTitle>No data leaves your browser</AlertTitle>
            <AlertDescription className="text-xs sm:text-sm">
              The only outbound call this page makes is a GeoIP lookup for your own IP. All other
              probes are local. Results live in memory only and are discarded when the tab closes.
            </AlertDescription>
          </Alert>
        </div>
      </section>

      {/* Sticky summary + section nav */}
      <div className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3" id="summary">
            <Button
              onClick={() => {
                run();
                toast.message("Audit started", { description: "Probing your browser…" });
              }}
              disabled={status === "running"}
              size="sm"
              className="min-h-11"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${status === "running" ? "animate-spin" : ""}`} />
              {status === "running" ? "Auditing…" : "Re-run audit"}
            </Button>
            <Button
              onClick={() => {
                try {
                  downloadAuditPdf(data);
                  toast.success("PDF downloaded", { description: "Your audit report is saved locally." });
                } catch (e) {
                  toast.error("Could not generate PDF", { description: (e as Error).message });
                }
              }}
              disabled={!ready}
              size="sm"
              variant="outline"
              className="min-h-11"
            >
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
            <Badge
              variant={risk.tone === "high" ? "destructive" : risk.tone === "warn" ? "default" : "secondary"}
              className="px-3 py-1 text-xs"
            >
              {risk.label}
            </Badge>
            {ready && (
              <div className="text-xs text-muted-foreground sm:text-sm">
                <span className="font-semibold text-foreground">{score.identifiers}</span>{" "}
                identifiers •{" "}
                <span className="font-semibold text-foreground">~{score.rarity}</span> browsers
              </div>
            )}
            <div className="hidden flex-1 sm:block">
              <Progress value={riskPercent} aria-label="Risk score" />
            </div>
          </div>
          <SectionNav />
        </div>
      </div>

      {/* Network */}
      <Section id="network" title="Network & connection">
        <AuditCard
          title="Network & IP"
          icon={<Globe className="size-4" />}
          status={data.network?.error ? "blocked" : "exposed"}
          why="Your public IP reveals your ISP, ASN, and approximate location. A VPN replaces this, but doesn't hide what's below."
        >
          {!data.network ? (
            <Skeleton lines={5} />
          ) : data.network.error ? (
            <p className="text-muted-foreground">{data.network.error}</p>
          ) : (
            <>
              <Row label="Public IP" value={data.network.ip} copyable />
              <Row label="ISP / Org" value={data.network.isp} />
              <Row label="ASN" value={data.network.asn} />
              <Row label="City" value={data.network.city} />
              <Row label="Region" value={data.network.region} />
              <Row label="Country" value={data.network.country} />
              <Row label="Timezone" value={data.network.timezone} />
              <Row label="Connection" value={data.network.connectionType} />
              {data.network.downlink && <Row label="Downlink" value={data.network.downlink} />}
            </>
          )}
        </AuditCard>

        <AuditCard
          title="WebRTC leaks"
          icon={<Wifi className="size-4" />}
          status={data.webrtc?.isLeaking ? "warn" : data.webrtc?.error ? "blocked" : "ok"}
          why="WebRTC can expose your private LAN IP even through a VPN. Disable it in browser settings or with an extension to plug this leak."
        >
          {!data.webrtc ? (
            <Skeleton lines={3} />
          ) : data.webrtc.error ? (
            <p className="text-muted-foreground">{data.webrtc.error}</p>
          ) : (
            <>
              <Row label="Local IPs" value={data.webrtc.localIps.join(", ") || "none"} copyable={data.webrtc.localIps.length > 0} />
              <Row label="Public IPs" value={data.webrtc.publicIps.join(", ") || "none"} />
              {data.webrtc.isLeaking && (
                <p className="mt-2 text-xs text-destructive">
                  Your internal network address is visible to any website running JavaScript.
                </p>
              )}
            </>
          )}
        </AuditCard>

        <AuditCard
          title="Privacy signals sent"
          icon={<Eye className="size-4" />}
          status={
            data.signals?.doNotTrack === "On" || data.signals?.globalPrivacyControl === "On"
              ? "ok"
              : "info"
          }
          why="DNT and GPC tell sites you don't consent to tracking. Most ignore DNT; GPC is legally binding in some jurisdictions (e.g. California)."
        >
          {!data.signals ? (
            <Skeleton lines={4} />
          ) : (
            <>
              <Row label="Do Not Track" value={data.signals.doNotTrack} />
              <Row label="Global Privacy Control" value={data.signals.globalPrivacyControl} />
              <Row label="Cookies enabled" value={String(data.signals.cookiesEnabled)} />
              <Row label="Secure context (HTTPS)" value={String(data.signals.secureContext)} />
              <Row label="Online" value={String(data.signals.online)} />
              <Row label="Referrer" value={data.signals.referrer} />
            </>
          )}
        </AuditCard>
      </Section>

      {/* Device */}
      <Section id="device" title="Device & environment">
        <AuditCard
          title="Browser & hardware"
          icon={<Cpu className="size-4" />}
          status="exposed"
          why="These values are read with zero permissions. Combined, they narrow you to a small population of devices."
        >
          {!data.hardware ? (
            <Skeleton lines={6} />
          ) : (
            <>
              <Row label="Platform" value={data.hardware.platform} />
              <Row label="Language" value={data.hardware.language} />
              <Row label="Languages" value={data.hardware.languages} />
              <Row label="CPU cores" value={data.hardware.cores} />
              <Row label="Device memory" value={data.hardware.memory} />
              <Row label="Screen" value={data.hardware.screen} />
              <Row label="Color depth" value={data.hardware.colorDepth} />
              <Row label="Pixel ratio" value={data.hardware.pixelRatio} />
              <Row label="Touch points" value={data.hardware.touchPoints} />
              <Row label="Timezone" value={data.hardware.timezone} />
              <Row label="User agent" value={data.hardware.userAgent} copyable />
            </>
          )}
        </AuditCard>

        <AuditCard
          title="System preferences"
          icon={<Settings2 className="size-4" />}
          status="info"
          why="Accessibility preferences and input modality reveal usage context (mobile vs desktop, dark mode, assistive needs)."
        >
          {!data.preferences ? (
            <Skeleton lines={5} />
          ) : (
            <>
              <Row label="Color scheme" value={data.preferences.colorScheme} />
              <Row label="Reduced motion" value={data.preferences.reducedMotion} />
              <Row label="Reduced transparency" value={data.preferences.reducedTransparency} />
              <Row label="Contrast" value={data.preferences.contrast} />
              <Row label="Forced colors" value={data.preferences.forcedColors} />
              <Row label="Pointer" value={data.preferences.pointer} />
              <Row label="Hover" value={data.preferences.hover} />
              <Row label="Orientation" value={data.preferences.orientation} />
            </>
          )}
        </AuditCard>

        <AuditCard
          title="Platform features"
          icon={<Network className="size-4" />}
          status="info"
          why="Feature availability itself is a fingerprint. Browsers that ship more APIs become easier to identify."
        >
          {!data.signals ? (
            <Skeleton lines={5} />
          ) : (
            <>
              <Row label="Service Worker" value={String(data.signals.serviceWorker)} />
              <Row label="WebGPU" value={String(data.signals.webgpu)} />
              <Row label="Crypto Subtle" value={String(data.signals.cryptoSubtle)} />
              <Row label="PDF viewer" value={String(data.signals.pdfViewerEnabled)} />
              <Row label="Plugins" value={data.signals.pluginsCount} />
              <Row label="MIME types" value={data.signals.mimeTypesCount} />
            </>
          )}
        </AuditCard>
      </Section>

      {/* Identity / Fingerprint */}
      <Section id="identity" title="Fingerprint identity">
        <AuditCard
          title="Canvas, WebGL & audio"
          icon={<Fingerprint className="size-4" />}
          status="warn"
          why="These hashes create a stable ID that survives clearing cookies. Privacy browsers randomize them."
        >
          {!data.fingerprint ? (
            <Skeleton lines={5} />
          ) : (
            <>
              <Row label="Canvas hash" value={data.fingerprint.canvasHash} copyable />
              <Row label="Audio hash" value={data.fingerprint.audioHash} copyable />
              <Row label="WebGL vendor" value={data.fingerprint.webglVendor} />
              <Row label="WebGL renderer" value={data.fingerprint.webglRenderer} />
            </>
          )}
        </AuditCard>

        <AuditCard
          title="Installed fonts"
          icon={<Fingerprint className="size-4" />}
          status={data.fingerprint && data.fingerprint.fonts.length > 0 ? "exposed" : "ok"}
          why="The combination of fonts on your device often reveals your operating system, language packs, and installed software suites."
        >
          {!data.fingerprint ? (
            <Skeleton lines={3} />
          ) : (
            <>
              <Row label="Detected" value={data.fingerprint.fonts.length} />
              {data.fingerprint.fonts.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {data.fingerprint.fonts.map((f) => (
                    <Badge key={f} variant="outline" className="text-[10px]">
                      {f}
                    </Badge>
                  ))}
                </div>
              )}
            </>
          )}
        </AuditCard>

        <AuditCard
          title="Speech voices"
          icon={<Mic className="size-4" />}
          status={data.speech && data.speech.voicesCount > 0 ? "exposed" : "ok"}
          why="The set of speech-synthesis voices varies by OS, version, and installed language packs — a powerful fingerprint vector."
        >
          {!data.speech ? (
            <Skeleton lines={3} />
          ) : (
            <>
              <Row label="Voices available" value={data.speech.voicesCount} />
              {data.speech.sample.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                  {data.speech.sample.map((v) => (
                    <li key={v} className="font-mono">{v}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </AuditCard>
      </Section>

      {/* Permissions */}
      <Section id="permissions" title="Permissions & sensors">
        <AuditCard
          title="Permissions API status"
          icon={<KeyRound className="size-4" />}
          status="info"
          why="The Permissions API reveals which capabilities you've granted, denied, or never been prompted for — without re-prompting."
        >
          {!data.permissions ? (
            <Skeleton lines={6} />
          ) : (
            <div className="grid grid-cols-1 gap-y-1 sm:grid-cols-2 sm:gap-x-4">
              {data.permissions.map((p) => (
                <Row key={p.name} label={p.name} value={p.state} mono={false} />
              ))}
            </div>
          )}
        </AuditCard>

        <AuditCard
          title="Media devices"
          icon={<Mic className="size-4" />}
          status={data.media && data.media.hasLabels ? "warn" : "info"}
          why="Site can count your cameras, mics, and speakers without permission. Labels only appear after you grant access to one — try the buttons below."
        >
          {!data.media ? (
            <Skeleton lines={3} />
          ) : data.media.error ? (
            <p className="text-muted-foreground">{data.media.error}</p>
          ) : (
            <>
              <Row label="Microphones" value={data.media.audioInputs} />
              <Row label="Speakers" value={data.media.audioOutputs} />
              <Row label="Cameras" value={data.media.videoInputs} />
              <Row label="Labels readable" value={String(data.media.hasLabels)} />
            </>
          )}
        </AuditCard>

        <AuditCard
          title="Active probes (require your consent)"
          icon={<KeyRound className="size-4" />}
          status="info"
          why="These APIs need a click to fire. Use them to compare passive leakage above against what a granted permission additionally reveals."
        >
          <div className="space-y-3">
            <div>
              <Button
                size="sm"
                variant="outline"
                className="min-h-11 w-full sm:w-auto"
                onClick={async () => {
                  const r = await probeGeolocation();
                  setGeo(r);
                  toast.message("Location result", { description: r });
                }}
              >
                Check precise location
              </Button>
              {geo && <p className="mt-2 font-mono text-xs break-all">{geo}</p>}
            </div>
            <div>
              <Button
                size="sm"
                variant="outline"
                className="min-h-11 w-full sm:w-auto"
                onClick={async () => {
                  const r = await probeBattery();
                  setBattery(r);
                }}
              >
                Read battery status
              </Button>
              {battery && <p className="mt-2 font-mono text-xs break-all">{battery}</p>}
            </div>
            <div>
              <Button
                size="sm"
                variant="outline"
                className="min-h-11 w-full sm:w-auto"
                onClick={async () => {
                  const r = await probeClipboard();
                  setClip(r);
                }}
              >
                Read clipboard
              </Button>
              {clip && <p className="mt-2 font-mono text-xs break-all">{clip}</p>}
            </div>
          </div>
        </AuditCard>
      </Section>

      {/* Storage */}
      <Section id="storage" title="Storage state">
        <AuditCard
          title="Storage stores"
          icon={<Database className="size-4" />}
          status="info"
          why="Any script on this origin can read these stores. XSS turns them into an exfiltration target — that's why session tokens belong in httpOnly cookies."
        >
          {!data.storage ? (
            <Skeleton lines={3} />
          ) : (
            <>
              <Row label="Cookies" value={data.storage.cookies} />
              <Row label="localStorage keys" value={data.storage.localStorageKeys} />
              <Row label="sessionStorage keys" value={data.storage.sessionStorageKeys} />
              <Row label="IndexedDB" value={data.storage.indexedDb} />
            </>
          )}
        </AuditCard>

        <AuditCard
          title="Storage quota"
          icon={<HardDrive className="size-4" />}
          status="info"
          why="Browsers allocate a sandbox per origin. The quota and current usage are visible to scripts on this origin."
        >
          {!data.estimate ? (
            <Skeleton lines={3} />
          ) : (
            <>
              <Row label="Usage" value={data.estimate.usage} />
              <Row label="Quota" value={data.estimate.quota} />
              <Row label="Used %" value={data.estimate.percent} />
              <Row label="Persistent" value={data.estimate.persisted} />
            </>
          )}
        </AuditCard>
      </Section>

      {/* Theory */}
      <Section id="theory" title="Theory & defense">
        <AuditCard
          title="DNS rebinding (concept)"
          icon={<Network className="size-4" />}
          status="info"
          why="Same-Origin Policy is enforced against the domain name, not the IP. If DNS flips a public hostname to a private IP after page load, the browser may allow access to local services."
        >
          <ol className="list-decimal space-y-2 pl-4 text-xs">
            <li>User visits <code>evil.com</code> — DNS returns a public IP.</li>
            <li>Browser loads JavaScript. SOP is satisfied.</li>
            <li>Attacker flips DNS for <code>evil.com</code> to <code>192.168.1.1</code>.</li>
            <li>New request to <code>evil.com</code> resolves to the local router.</li>
            <li>Browser compares the origin string and allows the request.</li>
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">
            Defense: routers with DNS rebinding protection, plus modern browsers blocking
            public-to-private requests.
          </p>
        </AuditCard>

        <AuditCard
          title="Side-channel timing (concept)"
          icon={<ShieldAlert className="size-4" />}
          status="info"
          why="Even when data isn't directly readable, how long operations take can leak it. Spectre, cache timing, and CSS history sniffing all exploit this."
        >
          <ul className="list-disc space-y-2 pl-4 text-xs">
            <li>Cache hits vs misses reveal whether a resource was visited.</li>
            <li>Constant-time comparisons defend against secret-leaking timing.</li>
            <li>Cross-origin isolation (<code>COOP/COEP</code>) limits Spectre attack surface.</li>
          </ul>
        </AuditCard>

        <AuditCard
          title="What to do about it"
          icon={<Lock className="size-4" />}
          status="info"
          why="No tool eliminates fingerprinting entirely. Stacking these defenses dramatically reduces your trackability."
        >
          <ul className="list-disc space-y-2 pl-4 text-xs">
            <li>Use a privacy-respecting browser (Firefox, Brave, Tor Browser).</li>
            <li>Install fingerprinting blockers like CanvasBlocker or uBlock Origin.</li>
            <li>Disable WebRTC or set it to use proxy only.</li>
            <li>Combine a VPN with browser hardening — neither alone is enough.</li>
            <li>Enable DNS rebinding protection on your router.</li>
            <li>Keep your browser and OS updated — leaks are fixed every release.</li>
          </ul>
        </AuditCard>
      </Section>

      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-8 text-xs text-muted-foreground sm:px-6">
          Educational use only. All probes run client-side. The single network request made by this
          page is a GeoIP lookup that returns information about your own IP. No results are
          transmitted, logged, or stored.
        </div>
      </footer>
    </main>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-32 border-b last:border-b-0">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-10">
        <h2 className="mb-5 text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
        <div className="grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">{children}</div>
      </div>
    </section>
  );
}
