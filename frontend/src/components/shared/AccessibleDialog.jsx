"use client";
import { useEffect, useRef } from "react";

const controls = "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

export default function AccessibleDialog({ children, onClose, labelledBy, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const visibleFocusable = [...(ref.current?.querySelectorAll(controls) || [])]
      .find(element => element.getClientRects().length > 0);
    (visibleFocusable || ref.current)?.focus();
    return () => { document.body.style.overflow = overflow; if (opener?.isConnected) opener.focus?.(); };
  }, []);
  const onKeyDown = (event) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); }
    if (event.key !== "Tab") return;
    const items = [...ref.current.querySelectorAll(controls)].filter(element => element.getClientRects().length);
    const first = items[0], last = items.at(-1);
    if (!first) { event.preventDefault(); return; }
    if (!ref.current.contains(document.activeElement)) { event.preventDefault(); first.focus(); return; }
    if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };
  return <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}
    className={className} onKeyDown={onKeyDown} onClick={event => event.stopPropagation()}>{children}</div>;
}
