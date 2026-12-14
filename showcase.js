// Paste the YouTube share links here when the two videos are ready.
const videoLinks = {
  intro: "",
  field: "",
};

function youtubeVideoId(link) {
  if (!link) return null;
  let url;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  const path = url.pathname.split("/").filter(Boolean);
  const id = host === "youtu.be"
    ? path[0]
    : ["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(host)
      ? url.searchParams.get("v") || (["embed", "shorts", "live"].includes(path[0]) ? path[1] : null)
      : null;
  return /^[\w-]{11}$/.test(id ?? "") ? id : null;
}

document.querySelectorAll("[data-video]").forEach((card) => {
  const id = youtubeVideoId(videoLinks[card.dataset.video]);
  if (!id) return;
  const info = card.querySelector(".video-info");
  const label = info.querySelector(".video-label").textContent;
  info.querySelector(".video-status").textContent = "Play video";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "video-trigger";
  button.append(...info.children);
  info.append(button);
  button.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.title = label;
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`;
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    const link = document.createElement("a");
    link.href = `https://www.youtube.com/watch?v=${id}`;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Watch on YouTube ↗";
    card.classList.add("video-player");
    card.replaceChildren(frame, link);
    link.focus({ preventScroll: true });
  }, { once: true });
});

const masthead = document.querySelector(".masthead");
const chapterRail = document.querySelector(".rail");
const mobileRail = matchMedia("(max-width: 690px)");

function updateStickyOffsets() {
  const root = document.documentElement;
  root.style.setProperty("--masthead-height", `${masthead.offsetHeight}px`);
  if (mobileRail.matches) {
    root.style.setProperty("--mobile-rail-height", `${chapterRail.offsetHeight}px`);
  }
}
updateStickyOffsets();
if ("ResizeObserver" in window) {
  const navigationObserver = new ResizeObserver(updateStickyOffsets);
  navigationObserver.observe(masthead);
  navigationObserver.observe(chapterRail.querySelector("nav"));
}
window.addEventListener("resize", updateStickyOffsets);

const actionsToggle = chapterRail.querySelector(".actions-toggle");
const actionsSubnav = document.getElementById("actions-subnav");
actionsToggle?.addEventListener("click", () => {
  const opening = actionsSubnav.hidden;
  actionsSubnav.hidden = !opening;
  actionsToggle.setAttribute("aria-expanded", String(opening));
  updateChapter();
});
const chapterLinks = [...chapterRail.querySelectorAll("a, [data-section]")];
const chapters = chapterLinks.map((link) => document.getElementById(link.dataset.section ?? link.hash.slice(1)));
function updateChapter() {
  let active = 0;
  const navHeight = masthead.offsetHeight + (mobileRail.matches ? chapterRail.offsetHeight : 0);
  const threshold = Math.max(navHeight + 32, Math.min(185, window.innerHeight * .27));
  chapters.forEach((chapter, index) => {
    if (chapter.getBoundingClientRect().top <= threshold) active = index;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) {
    active = chapters.length - 1;
  }
  const activeLink = chapterLinks[active];
  actionsToggle?.classList.toggle("actions-current", activeLink === actionsToggle || actionsSubnav.contains(activeLink));
  chapterLinks.forEach((link, index) => {
    if (index === active && (link === actionsToggle || !link.closest("[hidden]"))) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

let scheduled = false;
window.addEventListener("scroll", () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    updateChapter();
  });
}, { passive: true });
window.addEventListener("resize", updateChapter);
updateChapter();

// Sequence the hero and navigation on each visit, then reveal content as it comes into view.
document.addEventListener("DOMContentLoaded", () => {
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  if (motionPreference.matches) return;

  function animateOnArrival(elements, step, offset = 0) {
    elements.forEach((element, index) => {
      element.style.setProperty("--entry-delay", `${offset + index * step}ms`);
      element.classList.add("entry-motion");
    });
  }

  const heroCopy = [...document.querySelectorAll(".hero-copy > *, .journal .hero .lead > *")];
  const heroMedia = [...document.querySelectorAll(".hero > .video-card, .hero > .hero-screens")];
  const globalLinks = [...document.querySelectorAll(".site-nav a")];
  function playArrival() {
    animateOnArrival(heroCopy, 95, 45);
    animateOnArrival(heroMedia, 0, 170);
    animateOnArrival(chapterLinks, 63, 95);
    animateOnArrival(globalLinks, 70, 40);
    document.querySelector(".masthead")?.classList.add("brand-arrival");
    document.querySelector(".journey-phones")?.classList.add("phone-arrival");
  }
  playArrival();
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted || motionPreference.matches) return;
    [...heroCopy, ...heroMedia, ...chapterLinks, ...globalLinks].forEach((item) => item.classList.remove("entry-motion"));
    document.querySelector(".masthead")?.classList.remove("brand-arrival");
    document.querySelector(".journey-phones")?.classList.remove("phone-arrival");
    requestAnimationFrame(() => requestAnimationFrame(playArrival));
  });

  if (!("IntersectionObserver" in window)) return;
  const content = document.querySelectorAll([
    "main h2", "main h3", "main h4", "main p", "main figcaption",
    "main .image-trigger", "main .video-card", "main .eyebrow", "main .overline",
    "main dl", "main summary", "main li", "main .row-head > span",
    "main .testing-link", "main .build-document", "footer > *"
  ].join(","));
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("entry-motion");
      observer.unobserve(target);
    }
  });
  content.forEach((element) => {
    if (!element.closest(".hero")) observer.observe(element);
  });
});
