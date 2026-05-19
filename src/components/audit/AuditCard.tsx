import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ReactNode } from "react";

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
}: {
  title: string;
  status: Status;
  children: ReactNode;
  why: string;
}) {
  const v = variants[status];
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">{title}</CardTitle>
          <Badge variant={v.variant}>{v.label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="text-sm">{children}</div>
        <p className="mt-auto border-t pt-3 text-xs text-muted-foreground">{why}</p>
      </CardContent>
    </Card>
  );
}

export function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <span className="text-muted-foreground">{label}</span>
      <span className="break-all text-right font-mono text-xs">{value ?? "—"}</span>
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
