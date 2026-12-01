"use client";

import { useState, type ComponentProps } from "react";
import NextLink from "next/link";

function normalizePath(path: string) {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

function resolveHrefString(href: ComponentProps<typeof NextLink>["href"]): string | null {
  if (typeof href === "string") return href;
  if (!href.pathname) return null;
  const params =
    href.query && typeof href.query === "object"
      ? new URLSearchParams(Object.entries(href.query).map(([k, v]) => [k, String(v ?? "")])).toString()
      : "";
  const search = href.search || (params ? `?${params}` : "");
  const hash = href.hash ? (href.hash.startsWith("#") ? href.hash : `#${href.hash}`) : "";
  return `${href.pathname}${search}${hash}`;
}

export function getScrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/** Smoothly scrolls the active document back to the top (respecting reduced motion). */
export function scrollPageToTop() {
  if (typeof window === "undefined") return;
  const behavior = getScrollBehavior();
  const performScroll = () => {
    window.scrollTo({ top: 0, left: 0, behavior });
    if (document.scrollingElement && document.scrollingElement !== document.body && document.body.scrollTop > 0) {
      document.body.scrollTo({ top: 0, left: 0, behavior });
    }
  };

  // Defer until a closing drawer/overlay restores body overflow.
  if (document.body.style.overflow === "hidden") {
    window.requestAnimationFrame(() => window.requestAnimationFrame(performScroll));
  } else {
    performScroll();
  }
}

/**
 * Handles links pointing to the currently active page so clicking them scrolls
 * back to the top (or re-scrolls to a matching hash) instead of doing nothing.
 * Returns true if handled in-place.
 */
export function handleSamePageScroll(href: ComponentProps<typeof NextLink>["href"]): boolean {
  if (typeof window === "undefined") return false;
  const hrefString = resolveHrefString(href);
  if (!hrefString) return false;

  let target: URL;
  try {
    target = new URL(hrefString, window.location.origin);
  } catch {
    return false;
  }

  if (target.origin !== window.location.origin) return false;
  const samePath = normalizePath(target.pathname) === normalizePath(window.location.pathname);
  const sameSearch = target.search === window.location.search;
  if (!samePath || !sameSearch) return false;

  if (!target.hash) {
    if (window.location.hash) {
      window.history.replaceState(null, "", `${target.pathname}${target.search}`);
    }
    scrollPageToTop();
    return true;
  }

  if (window.location.hash === target.hash) {
    const targetEl = document.getElementById(decodeURIComponent(target.hash.slice(1)));
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
      return true;
    }
  }

  return false;
}

// Prepare the destination when a person points to or focuses a link, rather
// than downloading every linked route's forms and media on the first screen.
export default function IntentLink({ onMouseEnter, onFocus, onClick, prefetch, ...props }: ComponentProps<typeof NextLink>) {
  const [intent, setIntent] = useState(false);

  const handleClick: ComponentProps<typeof NextLink>["onClick"] = (event) => {
    onClick?.(event);

    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0 ||
      props.target === "_blank"
    ) {
      return;
    }

    if (handleSamePageScroll(props.href)) {
      event.preventDefault();
    }
  };

  return (
    <NextLink
      {...props}
      prefetch={prefetch === undefined ? (intent ? null : false) : prefetch}
      onMouseEnter={(event) => {
        setIntent(true);
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        setIntent(true);
        onFocus?.(event);
      }}
      onClick={handleClick}
    />
  );
}
