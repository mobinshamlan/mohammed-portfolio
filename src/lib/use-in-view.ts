import { useEffect, useState, type RefObject } from "react";

/** Whether at least `threshold` of an element is on screen (grown by `margin`) in a visible tab. */
export function useInView(
  target: RefObject<Element | null>,
  { threshold = 0, margin = "0px" }: { threshold?: number; margin?: string } = {},
) {
  const [near, setNear] = useState(false);
  const [awake, setAwake] = useState(true);

  useEffect(() => {
    if (!target.current) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      threshold,
      rootMargin: margin,
    });
    observer.observe(target.current);
    return () => observer.disconnect();
  }, [target, threshold, margin]);

  useEffect(() => {
    const onChange = () => setAwake(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  return near && awake;
}
