import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

type Status = "ok" | "exposed" | "blocked" | "warn" | "info";

const variants: Record<Status, { variant: "default" | "secondary" | "outline" | "destructive"; label: string }> = {
  ok: { variant: "secondary", label: "OK" },
  exposed: { variant: "default", label: "Exposed" },
  blocked: { variant: "outline", label: "Blocked" },
  warn: { variant: "destructive", label: "Leaking" },
  info: { variant: "secondary", label: "Info" },
};

export function AuditCard({
  title,
  status,
  children,
  why,
  icon,
}: {
  title: string;
  status: Status;
  children: ReactNode;
  why: string;
  icon?: ReactNode;
}) {
  const v = variants[status];
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            {icon && <span className="text-muted-foreground" aria-hidden>{icon}</span>}
            {title}
          </CardTitle>
          <Badge variant={v.variant} aria-label={`Status: ${v.label}`}>
            {v.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 pt-0">
        <div className="text-sm">{children}</div>
        <p className="mt-auto border-t pt-3 text-xs leading-relaxed text-muted-foreground">{why}</p>
      </CardContent>
    </Card>
  );
}

export function Row({
  label,
  value,
  copyable,
  mono = true,
}: {
  label: string;
  value: ReactNode;
  copyable?: boolean;
  mono?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const text = typeof value === "string" || typeof value === "number" ? String(value) : null;

  const onCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copied", { description: text.slice(0, 80) });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="flex min-w-0 items-start gap-1.5">
        <span className={`break-all text-right text-xs ${mono ? "font-mono" : ""}`}>
          {value ?? "—"}
        </span>
        {copyable && text && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-6 shrink-0"
            onClick={onCopy}
            aria-label={`Copy ${label}`}
          >
            {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
          </Button>
        )}
      </span>
    </div>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-3 w-full animate-pulse rounded bg-muted" />
      ))}
    </div>
  );
}
