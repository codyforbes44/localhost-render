import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAudit } from "@/hooks/useAudit";
import { AuditCard, Row, Skeleton } from "@/components/audit/AuditCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { uniquenessScore } from "@/lib/audit/uniqueness";
import { probeBattery, probeClipboard, probeGeolocation } from "@/lib/audit/permissions";
import { ShieldAlert, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Client-Side Exposure Audit — See what your browser leaks" },
      {
        name: "description",
        content:
          "An educational, in-browser audit that shows the network, hardware, and fingerprint data any website can read about you. No data is stored.",
      },
      { property: "og:title", content: "Client-Side Exposure Audit" },
      {
        property: "og:description",
        content: "See exactly what your browser exposes to any website. Runs entirely in your browser.",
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

  const score =
    data.fingerprint && data.hardware ? uniquenessScore(data.fingerprint, data.hardware) : null;

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldAlert className="h-4 w-4" />
            Educational privacy tool
          </div>
          <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
            Client-Side Exposure Audit
          </h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            A live mirror of what any website can passively learn about you. Every probe runs in
            your browser. Nothing is sent to our servers, nothing is stored.
          </p>

          <Alert className="mt-6">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>No data leaves your browser</AlertTitle>
            <AlertDescription>
              This page makes one outbound call — to a public GeoIP service — to look up your own
              IP. All other probes are local. Results live in memory only and are discarded when
              you close the tab.
            </AlertDescription>
          </Alert>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button onClick={() => run()} disabled={status === "running"}>
              <RefreshCw className={`mr-2 h-4 w-4 ${status === "running" ? "animate-spin" : ""}`} />
              {status === "running" ? "Auditing…" : "Re-run audit"}
            </Button>
            {score && (
              <div className="text-sm">
                <span className="font-semibold">{score.identifiers}</span> identifiers detected •
                fingerprint rarity{" "}
                <span className="font-semibold">~{score.rarity} browsers</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AuditCard
            title="Network & IP"
            status={data.network?.error ? "blocked" : "exposed"}
            why="Your public IP reveals your ISP, ASN, and approximate location. A VPN replaces this, but doesn't hide everything below."
          >
            {!data.network ? (
              <Skeleton lines={5} />
            ) : data.network.error ? (
              <p className="text-muted-foreground">{data.network.error}</p>
            ) : (
              <>
                <Row label="Public IP" value={data.network.ip} />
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
            title="Browser & Hardware"
            status="exposed"
            why="These values are read with zero permissions. Combined, they narrow you down to a small population of devices."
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
                <Row
                  label="User agent"
                  value={<span className="text-[10px]">{data.hardware.userAgent}</span>}
                />
              </>
            )}
          </AuditCard>

          <AuditCard
            title="Fingerprint"
            status="warn"
            why="Canvas, WebGL, audio, and font signals create a stable ID that survives clearing cookies. Privacy browsers randomize these."
          >
            {!data.fingerprint ? (
              <Skeleton lines={5} />
            ) : (
              <>
                <Row label="Canvas hash" value={data.fingerprint.canvasHash} />
                <Row label="Audio hash" value={data.fingerprint.audioHash} />
                <Row label="WebGL vendor" value={data.fingerprint.webglVendor} />
                <Row label="WebGL renderer" value={data.fingerprint.webglRenderer} />
                <Row label="Fonts detected" value={data.fingerprint.fonts.length} />
                {data.fingerprint.fonts.length > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {data.fingerprint.fonts.join(", ")}
                  </p>
                )}
              </>
            )}
          </AuditCard>

          <AuditCard
            title="WebRTC leaks"
            status={data.webrtc?.isLeaking ? "warn" : data.webrtc?.error ? "blocked" : "ok"}
            why="WebRTC can expose your private LAN IP even through a VPN. Block it in browser settings or with an extension to plug this leak."
          >
            {!data.webrtc ? (
              <Skeleton lines={3} />
            ) : data.webrtc.error ? (
              <p className="text-muted-foreground">{data.webrtc.error}</p>
            ) : (
              <>
                <Row label="Local IPs" value={data.webrtc.localIps.join(", ") || "none"} />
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
            title="Storage state"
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
            title="Active probes (your consent)"
            status="info"
            why="These APIs require user action. Use them to compare passive leakage above against what a granted permission additionally reveals."
          >
            <div className="space-y-3">
              <div>
                <Button size="sm" variant="outline" onClick={async () => setGeo(await probeGeolocation())}>
                  Check precise location
                </Button>
                {geo && <p className="mt-1 font-mono text-xs">{geo}</p>}
              </div>
              <div>
                <Button size="sm" variant="outline" onClick={async () => setBattery(await probeBattery())}>
                  Read battery status
                </Button>
                {battery && <p className="mt-1 font-mono text-xs">{battery}</p>}
              </div>
              <div>
                <Button size="sm" variant="outline" onClick={async () => setClip(await probeClipboard())}>
                  Read clipboard
                </Button>
                {clip && <p className="mt-1 font-mono text-xs">{clip}</p>}
              </div>
            </div>
          </AuditCard>

          <AuditCard
            title="DNS rebinding (concept)"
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
              Defense: routers with DNS rebinding protection, and modern browsers blocking
              public-to-private requests.
            </p>
          </AuditCard>

          <AuditCard
            title="What to do about it"
            status="info"
            why="No tool eliminates fingerprinting entirely. Stacking these defenses dramatically reduces your trackability."
          >
            <ul className="list-disc space-y-2 pl-4 text-xs">
              <li>Use a privacy-respecting browser (Firefox, Brave, Tor Browser).</li>
              <li>Install fingerprinting blockers like CanvasBlocker or uBlock Origin.</li>
              <li>Disable WebRTC or set it to use proxy only.</li>
              <li>Use a VPN for IP, but combine with browser hardening.</li>
              <li>Enable DNS rebinding protection on your router.</li>
              <li>Keep your browser and OS updated — many leaks are fixed each release.</li>
            </ul>
          </AuditCard>
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-6 py-8 text-xs text-muted-foreground">
          Educational use only. All probes run client-side. The single network request made by this
          page is a GeoIP lookup that returns information about your own IP. No results are
          transmitted, logged, or stored.
        </div>
      </footer>
    </main>
  );
}
