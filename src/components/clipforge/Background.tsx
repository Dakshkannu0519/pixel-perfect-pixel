export function CinematicBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="anim-drift absolute -top-40 left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
      <div className="anim-drift absolute top-1/3 -right-40 h-[30rem] w-[30rem] rounded-full bg-highlight/10 blur-[120px] [animation-delay:-6s]" />
      <div className="anim-drift absolute bottom-0 -left-40 h-[28rem] w-[28rem] rounded-full bg-indigo/15 blur-[120px] [animation-delay:-12s]" />
      {/* timeline lines */}
      <div className="absolute inset-x-0 top-[62%] hidden md:block">
        {[0, 1, 2].map((i) => (
          <div key={i} className="relative mb-10 h-px overflow-hidden bg-border">
            <div className="anim-trail absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-primary/60 to-transparent" style={{ animationDelay: `${-i * 2.3}s` }} />
          </div>
        ))}
      </div>
      <div className="grain absolute inset-0 opacity-[0.06] mix-blend-overlay" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--background)_100%)]" />
    </div>
  );
}
