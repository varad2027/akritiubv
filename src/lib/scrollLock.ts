/**
 * Shared viewport scroll isolation utility for modal dialogs and mobile drawers.
 * Locks both <html> and <body> overflow, compensates desktop scrollbar width,
 * and blocks background wheel/touchmove scroll chaining outside `[data-modal-scroll='true']`.
 */
export function lockDocumentScroll(): () => void {
  const html = document.documentElement;
  const body = document.body;

  const prevHtmlOverflow = html.style.overflow;
  const prevHtmlOverscroll = html.style.overscrollBehavior;
  const prevBodyOverflow = body.style.overflow;
  const prevBodyOverscroll = body.style.overscrollBehavior;
  const prevBodyPaddingRight = body.style.paddingRight;

  const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);

  html.style.overflow = "hidden";
  html.style.overscrollBehavior = "none";
  body.style.overflow = "hidden";
  body.style.overscrollBehavior = "none";
  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${scrollbarWidth}px`;
  }

  const handleScrollAttempt = (event: WheelEvent | TouchEvent) => {
    const target = event.target as HTMLElement | null;
    const scrollContainer = target?.closest<HTMLElement>(
      "[data-modal-scroll='true']",
    );

    if (!scrollContainer) {
      if (event.cancelable) event.preventDefault();
      return;
    }

    if (event.type === "wheel") {
      const wheelEvent = event as WheelEvent;
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      const canScroll = scrollHeight > clientHeight + 1;
      const atTop = scrollTop <= 0 && wheelEvent.deltaY < 0;
      const atBottom =
        scrollTop + clientHeight >= scrollHeight - 1 && wheelEvent.deltaY > 0;

      if ((!canScroll || atTop || atBottom) && event.cancelable) {
        event.preventDefault();
      }
    }
  };

  window.addEventListener("wheel", handleScrollAttempt, { passive: false });
  window.addEventListener("touchmove", handleScrollAttempt, { passive: false });

  return () => {
    window.removeEventListener("wheel", handleScrollAttempt);
    window.removeEventListener("touchmove", handleScrollAttempt);
    html.style.overflow = prevHtmlOverflow;
    html.style.overscrollBehavior = prevHtmlOverscroll;
    body.style.overflow = prevBodyOverflow;
    body.style.overscrollBehavior = prevBodyOverscroll;
    body.style.paddingRight = prevBodyPaddingRight;
  };
}
