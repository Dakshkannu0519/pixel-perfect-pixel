import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";

export function LogoIcon({ size = 32, animated = false }: { size?: number; animated?: boolean }) {
  const id = useId();
  const reduce = useReducedMotion();
  const anim = animated && !reduce;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="overflow-visible">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset=".55" stopColor="var(--indigo)" />
          <stop offset="1" stopColor="var(--highlight)" />
        </linearGradient>
      </defs>
      {/* motion trails */}
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d={`M${2 + i * 2} ${15 + i * 5} H${9 + i}`}
          stroke={`url(#${id}g)`}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity={0.55 - i * 0.12}
          initial={anim ? { pathLength: 0, x: -6 } : false}
          animate={anim ? { pathLength: 1, x: 0 } : undefined}
          transition={{ delay: 0.3 + i * 0.08, duration: 0.6, ease: "easeOut" }}
        />
      ))}
      <motion.path
        d="M13 8.5 33 20 13 31.5Z"
        fill={`url(#${id}g)`}
        initial={anim ? { opacity: 0, x: -8, filter: "blur(4px)" } : false}
        animate={anim ? { opacity: 1, x: 0, filter: "blur(0px)" } : undefined}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      />
      {/* blade cut */}
      <motion.path
        d="M8 27 36 13"
        stroke="var(--background)"
        strokeWidth="3.4"
        strokeLinecap="round"
        initial={anim ? { pathLength: 0 } : false}
        animate={anim ? { pathLength: 1 } : undefined}
        transition={{ delay: 0.55, duration: 0.35, ease: "easeIn" }}
      />
      <motion.path
        d="M9 26.4 35 13.6"
        stroke="var(--foreground)"
        strokeWidth="1.1"
        strokeLinecap="round"
        initial={anim ? { pathLength: 0 } : false}
        animate={anim ? { pathLength: 1 } : undefined}
        transition={{ delay: 0.6, duration: 0.35, ease: "easeIn" }}
      />
    </svg>
  );
}

export function Logo({ animated = false, size = 30 }: { animated?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoIcon size={size} animated={animated} />
      <span className="font-display text-[1.05rem] font-bold tracking-tight">
        ClipForge<span className="ml-1 text-gradient">AI</span>
      </span>
    </span>
  );
}
