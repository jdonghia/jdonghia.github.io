import { useRef, useEffect } from "https://esm.sh/preact/compat";

export function useRenderTracker() {
  var ref = useRef();
  var count = useRef(0);
  ++count.current;

  useEffect(function () {
    if (ref.current) {
      ref.current.animate(
        [
          { boxShadow: "inset 0 0 0 2px rgba(250, 250, 250, 0.7)" },
          { boxShadow: "inset 0 0 0 2px transparent" },
        ],
        { duration: 700, easing: "ease-out" },
      );
    }
  });

  return { ref: ref, count: count.current };
}
