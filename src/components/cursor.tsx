"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

type Ripple = { id: number; x: number; y: number };

// Rounded pointer (tip at ~3.5,3.5), deliberately unlike the system arrow.
const ARROW =
  "M4.6 3.3 L19.5 10.3 C20.5 10.8 20.4 12.2 19.4 12.5 L13.5 14.2 C13.1 14.3 12.8 14.6 12.7 15 L10.7 20.7 C10.3 21.7 8.9 21.6 8.6 20.6 L3.3 4.6 C3 3.7 3.8 2.9 4.6 3.3 Z";

/** A faint copy that lags behind on a softer spring. Hidden under the arrow at rest; a trail in motion. */
function Ghost({
  x,
  y,
  tilt,
  lag,
  opacity,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  tilt: MotionValue<number>;
  lag: number;
  opacity: number;
}) {
  const spring = {
    stiffness: 900 / lag,
    damping: 50 / Math.sqrt(lag),
    mass: 0.5,
  };
  const gx = useSpring(x, spring);
  const gy = useSpring(y, spring);
  return (
    <motion.svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      className="absolute -top-[3.5px] -left-[3.5px] origin-[3.5px_3.5px] overflow-visible"
      style={{ x: gx, y: gy, rotate: tilt, opacity }}
    >
      <path d={ARROW} fill="var(--brand)" />
    </motion.svg>
  );
}

/**
 * A normal arrow cursor with a little life: it glides after the pointer with a
 * faint motion trail, tilts as it moves, tips forward and turns blue over
 * links, presses in on click and leaves a ripple.
 * Fine pointers only.
 */
export function Cursor() {
  const [enabled, setEnabled] = React.useState(false);
  const [hover, setHover] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [down, setDown] = React.useState(false);
  const [ripples, setRipples] = React.useState<Ripple[]>([]);
  const reduce = useReducedMotion();

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  // The arrow itself trails the pointer very slightly, which is what makes it feel fluid.
  const sx = useSpring(
    x,
    reduce
      ? { stiffness: 5000, damping: 200 }
      : { stiffness: 900, damping: 50, mass: 0.5 },
  );
  const sy = useSpring(
    y,
    reduce
      ? { stiffness: 5000, damping: 200 }
      : { stiffness: 900, damping: 50, mass: 0.5 },
  );
  const tilt = useSpring(
    useTransform(
      useVelocity(x),
      [-1500, 0, 1500],
      reduce ? [0, 0, 0] : [-16, 0, 16],
    ),
    { stiffness: 260, damping: 18 },
  );

  React.useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("custom-cursor");
    let id = 0;
    let last = { x: -100, y: -100 };

    const check = (el: Element | null) => setHover(!!el?.closest("a, button"));
    const onMove = (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY };
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      check(e.target as Element | null);
    };
    const onScroll = () => check(document.elementFromPoint(last.x, last.y));
    const onDown = (e: PointerEvent) => {
      setDown(true);
      if (reduce) return;
      const r = { id: id++, x: e.clientX, y: e.clientY };
      setRipples((rs) => [...rs, r]);
      setTimeout(
        () => setRipples((rs) => rs.filter((q) => q.id !== r.id)),
        500,
      );
    };
    const onUp = () => setDown(false);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerenter", onEnter);
    return () => {
      root.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerenter", onEnter);
    };
  }, [enabled, reduce, x, y]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100] text-foreground"
    >
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            className="absolute size-6 rounded-full border border-current"
            style={{ left: r.x - 12, top: r.y - 12 }}
            initial={{ scale: 0.3, opacity: 0.5 }}
            animate={{ scale: 1.4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>

      <motion.div
        className="absolute inset-0"
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.12 }}
      >
        {!reduce &&
          [
            { lag: 2.2, opacity: 0.22 },
            { lag: 4, opacity: 0.14 },
            { lag: 7, opacity: 0.08 },
          ].map((g) => <Ghost key={g.lag} x={x} y={y} tilt={tilt} {...g} />)}

        <motion.div className="absolute top-0 left-0" style={{ x: sx, y: sy }}>
          {/* tip sits exactly on the pointer; tilt (motion) and tip-forward (hover) stack */}
          <motion.div
            className="absolute -top-[3.5px] -left-[3.5px] origin-[3.5px_3.5px]"
            style={{ rotate: tilt }}
          >
            <motion.svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              className="origin-[3.5px_3.5px] overflow-visible drop-shadow-[0_2px_4px_rgb(0_0_0/0.35)]"
              animate={{
                scale: down ? 0.82 : hover ? 1.12 : 1,
                rotate: hover ? -14 : 0,
              }}
              transition={{ type: "spring", stiffness: 500, damping: 24 }}
            >
              <motion.path
                d={ARROW}
                animate={{ fill: hover ? "var(--foreground)" : "var(--brand)" }}
                transition={{ duration: 0.2 }}
                stroke="var(--background)"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </motion.svg>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
