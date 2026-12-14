const imageViewer = document.createElement("dialog");
imageViewer.className = "image-viewer";
imageViewer.setAttribute("aria-label", "Enlarged image");
imageViewer.innerHTML = '<div class="viewer-content"><button class="viewer-close" type="button" aria-label="Close image">×</button><img alt=""></div>';
document.body.append(imageViewer);

const fullImage = imageViewer.querySelector("img");
const viewerContent = imageViewer.querySelector(".viewer-content");
const closeButton = imageViewer.querySelector(".viewer-close");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let returnFocus;
let closing = false;

function animateViewer(opening) {
  const still = { opacity: 1, transform: "scale(1)" };
  const faded = { opacity: 0, transform: "scale(.91)" };
  return viewerContent.animate(opening ? [faded, still] : [still, faded], {
    duration: reducedMotion.matches ? 0 : 250,
    easing: opening ? "cubic-bezier(.2,.75,.25,1)" : "ease-in",
    fill: "both",
  });
}

function closeViewer() {
  if (!imageViewer.open || closing) return;
  closing = true;
  imageViewer.classList.remove("is-visible");
  animateViewer(false).finished.then(() => {
    imageViewer.close();
    closing = false;
    returnFocus?.focus({ preventScroll: true });
  });
}

document.querySelectorAll("main img[alt]:not([alt='']):not([data-no-zoom])").forEach((image) => {
  if (image.closest("a")) return;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "image-trigger";
  trigger.setAttribute("aria-label", `Enlarge: ${image.alt}`);
  image.replaceWith(trigger);
  trigger.append(image);
  trigger.addEventListener("click", () => {
    returnFocus = trigger;
    fullImage.src = image.currentSrc || image.src;
    fullImage.alt = image.alt;
    imageViewer.showModal();
    requestAnimationFrame(() => imageViewer.classList.add("is-visible"));
    animateViewer(true);
    closeButton.focus({ preventScroll: true });
  });
});

imageViewer.addEventListener("click", (event) => {
  if (event.target === imageViewer) closeViewer();
});
imageViewer.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeViewer();
});
closeButton.addEventListener("click", closeViewer);
