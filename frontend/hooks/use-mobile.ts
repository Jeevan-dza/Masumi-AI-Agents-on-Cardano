import * as React from "react";

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.innerWidth < MOBILE_BREAKPOINT
      : false
  );

  React.useEffect(() => {
    const query = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;
    const mql = window.matchMedia(query);

    const onChange = (e: MediaQueryListEvent | MediaQueryList) => {
      // MediaQueryListEvent has `matches`, older MediaQueryList also has `matches`.
      // Use event.matches when available for accuracy.
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      setIsMobile(!!(e && (e.matches ?? mql.matches)));
    };

    // Add listener with backwards compatibility
    if (typeof mql.addEventListener === "function") {
      // Modern browsers
      // @ts-ignore
      mql.addEventListener("change", onChange);
    } else if (typeof mql.addListener === "function") {
      // Older browsers
      // @ts-ignore
      mql.addListener(onChange);
    }

    // Ensure the initial state is accurate
    setIsMobile(mql.matches);

    return () => {
      if (typeof mql.removeEventListener === "function") {
        // @ts-ignore
        mql.removeEventListener("change", onChange);
      } else if (typeof mql.removeListener === "function") {
        // @ts-ignore
        mql.removeListener(onChange);
      }
    };
  }, []);

  return isMobile;
}
