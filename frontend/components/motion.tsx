import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Drives every `[data-reveal]` element on the site. Content is server-rendered visible; once
 * mounted, elements already on screen are marked in view and the rest are hidden until they
 * scroll in. Uses a data attribute (not a class) so React re-renders never strip it.
 */
export function MotionRoot() {
  useEffect(() => {
    const root = document.documentElement;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-inview", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );

    const scan = (initial: boolean) => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-inview])").forEach((el) => {
        if (initial) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            el.setAttribute("data-inview", "");
            return;
          }
        }
        observer.observe(el);
      });
    };

    scan(true);
    root.classList.add("motion-ready");

    let frame = 0;
    const mutations = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => scan(false));
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      observer.disconnect();
      root.classList.remove("motion-ready");
    };
  }, []);

  useEffect(() => {
    const activeTouchEls = new Set<HTMLElement>();
    let clearTimer: number | undefined;

    const clearTouchActive = () => {
      for (const el of activeTouchEls) {
        el.removeAttribute("data-touch-active");
      }
      activeTouchEls.clear();
    };

    const updateTouchTarget = (touch: Touch) => {
      if (clearTimer !== undefined) {
        window.clearTimeout(clearTimer);
        clearTimer = undefined;
      }

      const nextSet = new Set<HTMLElement>();
      const stack = document.elementsFromPoint(touch.clientX, touch.clientY);
      for (const node of stack) {
        if (!(node instanceof HTMLElement)) continue;
        if (
          node.classList.contains("group") ||
          node.classList.contains("spotlight") ||
          node.classList.contains("btn-shine") ||
          node.tagName === "H1" ||
          node.tagName === "H2"
        ) {
          nextSet.add(node);
        }
        if (node.classList.contains("spotlight")) {
          const rect = node.getBoundingClientRect();
          node.style.setProperty("--mx", `${touch.clientX - rect.left}px`);
          node.style.setProperty("--my", `${touch.clientY - rect.top}px`);
        }
      }

      for (const prev of activeTouchEls) {
        if (!nextSet.has(prev)) {
          prev.removeAttribute("data-touch-active");
          activeTouchEls.delete(prev);
        }
      }

      for (const next of nextSet) {
        if (!activeTouchEls.has(next)) {
          next.setAttribute("data-touch-active", "true");
          activeTouchEls.add(next);
        }
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) updateTouchTarget(touch);
    };

    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) updateTouchTarget(touch);
    };

    const handleTouchEnd = () => {
      if (clearTimer !== undefined) window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(clearTouchActive, 1500);
    };

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });
    document.addEventListener("touchcancel", handleTouchEnd, { passive: true });

    return () => {
      if (clearTimer !== undefined) window.clearTimeout(clearTimer);
      clearTouchActive();
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
      document.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, []);

  return <CustomCursor />;
}

function CustomCursor() {
  const dotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      prefersReducedMotion() ||
      !window.matchMedia("(pointer: fine)").matches
    ) {
      return undefined;
    }

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let isVisible = false;
    let isHovering = false;
    let isPressed = false;
    let frame = 0;

    const interactiveSelector =
      'a, button, [role="button"], input, textarea, select, label, [tabindex]:not([tabindex="-1"])';

    const updateDotTransform = () => {
      if (!dotRef.current) return;
      const dotScale = isPressed ? 0.75 : isHovering ? 1.12 : 1;
      dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
    };

    const updateRingTransform = () => {
      if (!ringRef.current) return;
      const ringScale = isPressed ? 0.85 : isHovering ? 1.32 : 1;
      ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale})`;
      ringRef.current.style.borderColor = isHovering
        ? "rgba(239, 68, 68, 0.95)"
        : "rgba(239, 68, 68, 0.75)";
      ringRef.current.style.boxShadow = isHovering
        ? "0 0 24px rgba(239, 68, 68, 0.55), inset 0 0 14px rgba(251, 146, 60, 0.22)"
        : "0 0 16px rgba(239, 68, 68, 0.3), inset 0 0 8px rgba(239, 68, 68, 0.1)";
    };

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const ease = 1 - Math.exp(-28 * dt);
      ringX += (targetX - ringX) * ease;
      ringY += (targetY - ringY) * ease;
      updateRingTransform();
      frame = requestAnimationFrame(tick);
    };

    const show = () => {
      if (!isVisible) {
        isVisible = true;
        setVisible(true);
      }
    };

    const hide = () => {
      if (isVisible) {
        isVisible = false;
        setVisible(false);
      }
    };

    const handlePointerMove = (
      clientX: number,
      clientY: number,
      eventTarget: EventTarget | null,
    ) => {
      targetX = clientX;
      targetY = clientY;
      if (!isVisible) {
        ringX = targetX;
        ringY = targetY;
        updateRingTransform();
      }
      show();
      const target = eventTarget instanceof Element ? eventTarget : null;
      isHovering = Boolean(target?.closest(interactiveSelector));
      updateDotTransform();
    };

    const onMouseMove = (event: MouseEvent) => {
      handlePointerMove(event.clientX, event.clientY, event.target);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        handlePointerMove(event.clientX, event.clientY, event.target);
      }
    };

    const handleMouseDown = () => {
      isPressed = true;
      updateDotTransform();
      updateRingTransform();
    };

    const handleMouseUp = () => {
      isPressed = false;
      updateDotTransform();
      updateRingTransform();
    };

    frame = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onPointerMove as unknown as EventListener, {
      passive: true,
    });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    document.addEventListener("mouseleave", hide);
    window.addEventListener("blur", hide);
    window.addEventListener("touchstart", hide, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove as unknown as EventListener);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", hide);
      window.removeEventListener("blur", hide);
      window.removeEventListener("touchstart", hide);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[9999] hidden transition-opacity duration-200 [@media(pointer:fine)]:block ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <span
        ref={ringRef}
        className="fixed left-0 top-0 size-9 rounded-full border transition-[border-color,box-shadow] duration-200 will-change-transform"
        style={{
          borderColor: "rgba(239, 68, 68, 0.72)",
          boxShadow: "0 0 16px rgba(239, 68, 68, 0.3), inset 0 0 8px rgba(239, 68, 68, 0.1)",
        }}
      />
      <span
        ref={dotRef}
        className="fixed left-0 top-0 size-2 rounded-full bg-brand-red will-change-transform"
        style={{
          boxShadow: "0 0 12px 3px rgba(239, 68, 68, 0.85), 0 0 24px 6px rgba(251, 146, 60, 0.45)",
        }}
      />
    </div>
  );
}

/** Stagger helper: `{...reveal(index)}` spreads data-reveal plus a delay. */
export function reveal(index = 0, kind?: "left" | "right" | "scale" | "clip", step = 90) {
  return {
    "data-reveal": kind ?? "",
    style: { "--d": `${index * step}ms` } as CSSProperties,
  };
}

/** Pointer-follow highlight for `.spotlight` cards. */
export function spotlight(event: PointerEvent<HTMLElement>) {
  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  target.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  target.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

/** Headline whose words rise into place on load. */
export function SplitWords({
  text,
  className,
  baseDelay = 150,
  accent,
  accentClassName = "text-ember-gradient",
}: {
  text: string;
  className?: string;
  baseDelay?: number;
  accent?: string | undefined;
  accentClassName?: string;
}) {
  const words = text.split(" ");
  const accentWords = accent ? accent.split(" ") : [];
  const all = [...words, ...accentWords];
  return (
    <span className={className}>
      <span className="sr-only">{all.join(" ")}</span>
      <span aria-hidden="true">
        {all.map((word, index) => (
          <span key={`${word}-${index}`}>
            <span
              className="split-word"
              style={{ "--i": index, "--base": `${baseDelay}ms` } as CSSProperties}
            >
              <span className={index >= words.length ? accentClassName : undefined}>{word}</span>
            </span>
            {index < all.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Number that counts up when it scrolls into view. */
export function CountUp({
  to,
  suffix = "",
  duration = 1800,
}: {
  to: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !("IntersectionObserver" in window)) return undefined;
    setValue(0);
    let frame = 0;

    const animate = () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(to * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          animate();
        } else {
          cancelAnimationFrame(frame);
          setValue(0);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
}

/** Infinite horizontal ticker. Items are duplicated once for a seamless loop. */
export function Marquee({
  items,
  speed = 38,
  className = "",
  separator,
}: {
  items: string[];
  speed?: number;
  className?: string;
  separator?: React.ReactNode;
}) {
  const loop = [...items, ...items];
  return (
    <div
      className={`marquee relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] ${className}`}
    >
      <ul
        className="marquee-track flex w-max shrink-0 items-center"
        style={{ "--speed": `${speed}s` } as CSSProperties}
      >
        {loop.map((item, index) => (
          <li
            key={`${item}-${index}`}
            aria-hidden={index >= items.length}
            className="flex shrink-0 items-center"
          >
            <span className="px-6 sm:px-9">{item}</span>
            {separator}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Scroll position helpers shared by the header and floating actions. */
export function useScrollState(threshold = 20) {
  const [state, setState] = useState({ scrolled: false, progress: 0 });
  useEffect(() => {
    let frame = 0;
    const update = () => {
      const doc = document.documentElement;
      const body = document.body;
      const y = window.scrollY || window.pageYOffset || doc?.scrollTop || body?.scrollTop || 0;
      const max = (doc?.scrollHeight || body?.scrollHeight || 0) - window.innerHeight;
      setState({ scrolled: y > threshold, progress: max > 0 ? Math.min(1, y / max) : 0 });
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("scroll", onScroll);
    };
  }, [threshold]);
  return state;
}
