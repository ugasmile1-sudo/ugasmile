(() => {
  "use strict";

  const art = document.querySelector(".hero-art");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pageUrl = new URL(location.href);
  const motionKey = "smile-motion";
  const motionRequest = pageUrl.searchParams.get(motionKey);
  let floatOptedIn = motionRequest === "on";

  try {
    if (motionRequest === "on" || motionRequest === "system") {
      if (floatOptedIn) localStorage.setItem(motionKey, "on");
      else localStorage.removeItem(motionKey);
      pageUrl.searchParams.delete(motionKey);
      history.replaceState(history.state, "", pageUrl);
    } else {
      floatOptedIn = localStorage.getItem(motionKey) === "on";
    }
  } catch {
    // The opt-in link still works for this visit if storage is unavailable.
  }
  art.classList.toggle("float-opted-in", floatOptedIn);

  if (reducedMotion.matches || (location.hash && location.hash !== "#top")) return;

  art.classList.add("is-awaiting-reveal");

  // A hidden tab or preloaded preview should not consume the opening animation.
  function revealOnFrame() {
    if (document.hidden) {
      document.addEventListener("visibilitychange", revealOnFrame, { once: true });
      return;
    }
    requestAnimationFrame(() => {
      art.classList.remove("is-awaiting-reveal");
      if (!reducedMotion.matches) art.classList.add("is-unfolding");
    });
  }

  const lastSlot = art.querySelector(".ribbon-slot:last-child");
  const finishReveal = () => art.classList.remove("is-unfolding");
  lastSlot.addEventListener("animationend", finishReveal, { once: true });
  lastSlot.addEventListener("animationcancel", finishReveal, { once: true });

  if (!("IntersectionObserver" in window)) {
    revealOnFrame();
    return;
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    revealOnFrame();
  }, { threshold: .2 });
  observer.observe(art);
})();
