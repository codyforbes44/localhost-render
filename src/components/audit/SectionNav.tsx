import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const SECTIONS = [
  { id: "summary", label: "Summary" },
  { id: "network", label: "Network" },
  { id: "device", label: "Device" },
  { id: "identity", label: "Identity" },
  { id: "permissions", label: "Permissions" },
  { id: "storage", label: "Storage" },
  { id: "theory", label: "Theory" },
];

export function SectionNav() {
  const [active, setActive] = useState("summary");

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <nav
      aria-label="Audit sections"
      className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0"
    >
      <ul className="flex gap-2 pb-1">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <Button
              asChild
              size="sm"
              variant={active === s.id ? "default" : "outline"}
              className="rounded-full"
            >
              <a href={`#${s.id}`}>{s.label}</a>
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
