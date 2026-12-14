const classroomPhotos = document.querySelector(".classroom-photos");
const classroomSlides = [...classroomPhotos.querySelectorAll(".classroom-slide")];
const classroomControls = classroomPhotos.querySelector(".classroom-photo-controls");
const classroomCounter = classroomControls.querySelector("[aria-live]");
let classroomPhotoIndex = 0;

classroomControls.hidden = false;
classroomControls.addEventListener("click", (event) => {
  const button = event.target.closest("[data-photo-step]");
  if (!button) return;
  classroomSlides[classroomPhotoIndex].hidden = true;
  const count = classroomSlides.length;
  classroomPhotoIndex = (classroomPhotoIndex + Number(button.dataset.photoStep) + count) % count;
  classroomSlides[classroomPhotoIndex].hidden = false;
  classroomCounter.textContent = `${classroomPhotoIndex + 1} / ${count}`;
});
