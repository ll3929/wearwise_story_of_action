const guide = document.querySelector(".phone-guide");
const guideTrigger = document.querySelector(".phone-guide-trigger");
const qrDialog = document.querySelector("#wearwise-qr");
const guideMotion = matchMedia("(prefers-reduced-motion: reduce)");
let guideClosing = false;

function slideGuide(entering) {
  const shown = { transform: "translateX(0)" };
  const hidden = { transform: "translateX(100%)" };
  return guide.animate(entering ? [hidden, shown] : [shown, hidden], {
    duration: guideMotion.matches ? 0 : 290,
    easing: "ease-in-out",
    fill: "both",
  });
}

guideTrigger.addEventListener("click", () => {
  guide.querySelector(".guide-steps").scrollLeft = 0;
  guide.showModal();
  slideGuide(true);
});

async function closeGuide() {
  if (!guide.open || guideClosing) return;
  guideClosing = true;
  await slideGuide(false).finished;
  guide.close();
  guide.getAnimations().forEach((animation) => animation.cancel());
  guideClosing = false;
  guideTrigger.focus({ preventScroll: true });
}

guide.querySelector(".guide-close").addEventListener("click", closeGuide);
guide.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeGuide();
});
guide.addEventListener("click", (event) => {
  const bounds = guide.getBoundingClientRect();
  if (event.target === guide && event.clientX < bounds.left) closeGuide();
});
guide.querySelector(".guide-qr-trigger").addEventListener("click", () => qrDialog.showModal());
qrDialog.addEventListener("click", (event) => {
  if (event.target !== qrDialog) return;
  const bounds = qrDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) qrDialog.close();
});
