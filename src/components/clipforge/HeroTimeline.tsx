import { motion, useReducedMotion } from "motion/react";

const frames = Array.from({ length: 14 });
const picks = [2, 6, 10];

/** Abstract decorative timeline: long video -> scan -> highlights lift into vertical cards. */
export function HeroTimeline() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="relative mx-auto mt-16 w-full max-w-4xl select-none">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface/60 p-3">
        <div className="flex gap-1.5">
          {frames.map((_, i) => (
            <motion.div key={i}
              className={`h-12 flex-1 rounded-md ${picks.includes(i) ? "bg-gradient-to-b from-primary/50 to-indigo/30 ring-1 ring-primary/60" : "bg-elevated"}`}
              initial={reduce ? false : { opacity: 0.4 }}
              animate={reduce ? undefined : { opacity: picks.includes(i) ? [0.4, 1, 1] : 0.55 }}
              transition={{ delay: 0.8 + i * 0.12, duration: 0.5 }}
            />
          ))}
        </div>
        <div className="anim-scan absolute inset-y-0 left-0 w-[10%]">
          <div className="mx-auto h-full w-0.5 bg-highlight shadow-[0_0_20px_4px_var(--highlight)]" />
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground">
          <span>00:00</span><span>AI analysis</span><span>58:42</span>
        </div>
      </div>
      <div className="mt-6 flex justify-center gap-4">
        {picks.map((p, i) => (
          <motion.div key={p}
            className="anim-float surface-card relative aspect-[9/16] w-20 overflow-hidden rounded-xl sm:w-24"
            style={{ animationDelay: `${i * -1.6}s` }}
            initial={reduce ? false : { opacity: 0, y: -40, scale: 0.6, filter: "blur(6px)" }}
            animate={reduce ? undefined : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{ delay: 1.6 + i * 0.25, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-transparent to-highlight/20" />
            <div className="absolute inset-x-2 bottom-2 space-y-1">
              <div className="h-1 w-3/4 rounded bg-foreground/70" />
              <div className="h-1 w-1/2 rounded bg-foreground/40" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
