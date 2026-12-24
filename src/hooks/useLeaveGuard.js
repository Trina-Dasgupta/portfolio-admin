import { useEffect, useState } from "react";

// While there are unsaved changes, asks before a link or a reload leaves the
// page. Returns the link waiting for an answer, and a way to clear it.
export function useLeaveGuard(dirty) {
  const [leavingTo, setLeavingTo] = useState(null);

  useEffect(() => {
    if (!dirty) return;
    const onClick = (e) => {
      const link = e.target.closest?.("a[href]");
      if (!link || link.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      setLeavingTo(link.getAttribute("href"));
    };
    const onUnload = (e) => e.preventDefault();
    // On window, so that it runs before the link's own click handler
    window.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [dirty]);

  return [leavingTo, () => setLeavingTo(null)];
}
