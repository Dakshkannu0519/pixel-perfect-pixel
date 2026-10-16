import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { GITHUB_URL } from "@/lib/config";

const links = [
  { id: "home", label: "Home" },
  { id: "workspace", label: "Workspace" },
  { id: "how", label: "How It Works" },
  { id: "features", label: "Features" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    links.forEach((l) => { const el = document.getElementById(l.id); if (el) io.observe(el); });
    return () => { window.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  const item = (l: (typeof links)[number]) => (
    <a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)}
      className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${active === l.id ? "bg-elevated text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
      {l.label}
    </a>
  );

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <nav aria-label="Main" className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-300 ${scrolled ? "glass shadow-[var(--shadow-card)]" : "border border-transparent"}`}>
        <a href="#home" aria-label="ClipForge AI home"><Logo animated /></a>
        <div className="hidden items-center gap-1 md:flex">
          {links.map(item)}
          {GITHUB_URL && <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="px-3.5 py-1.5 text-sm text-muted-foreground hover:text-foreground">GitHub</a>}
        </div>
        <a href="#home" className="hidden rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:-translate-y-0.5 md:inline-flex">Start Creating</a>
        <button className="rounded-lg p-2 md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>
      {open && (
        <div className="glass mx-auto mt-2 flex max-w-6xl flex-col gap-1 rounded-2xl p-3 md:hidden">
          {links.map(item)}
          <a href="#home" onClick={() => setOpen(false)} className="mt-2 rounded-xl bg-brand px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground">Start Creating</a>
        </div>
      )}
    </header>
  );
}
