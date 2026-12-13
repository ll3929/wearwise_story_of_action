const menu = document.querySelector('#menu');
const mobileNav = document.querySelector('#mobile-nav');
function setMenu(open) {
  mobileNav.hidden = !open;
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.addEventListener('click', () => setMenu(mobileNav.hidden));
mobileNav.addEventListener('click', () => setMenu(false));
matchMedia('(min-width:771px)').addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileNav.hidden) {
    setMenu(false);
    menu.focus();
  }
});
const screens = [
  ['Check a garment', 'current-analysis', 'Analysis screen showing the garment blend, main insights and Share button', 'Start with a label photo or product URL. Read the key garment details, then open Explore to check a claim.'],
  ['Examine a claim', 'explore', 'Earlier Explore screen with a sustainability claim, source scope and open questions', 'Explore shows the claim, the scope of its evidence, and what is still unclear. This earlier screen uses a sweater example.'],
  ['Ask a friend', 'ask', 'Ask friends screen with friend selection and an optional question', 'Send a specific question before choosing Pass or Save for later. Friends can reply through Inbox.'],
  ['Revisit a decision', 'current-home', 'My Box with separate Passed Items and Saved for Later lists', 'My Box keeps saved garments and recent passes available to review. A decision can wait while you check the evidence.'],
  ['Reflect and return', 'journey', 'Journey daily tasks and reflection screen', 'Journey connects daily actions with a reflection you can revisit in the calendar or weekly review.'],
  ['See weekly participation', 'ranks', 'Weekly XP ranking among friends', 'Weekly XP reflects participation in the app. We want to learn whether seeing friends’ progress encourages people to return.'],
  ['Read an industry story', 'globe', 'Globe map and regional news story list', 'Select a region and follow a story to its source to explore the industry behind a garment.']
];
const tabs = document.querySelector('#tour-tabs');
const panel = document.querySelector('#tour-panel');
const photo = document.querySelector('#tour-image');
function activate(index) {
  const [, file, alt, caption] = screens[index];
  Array.from(tabs.children).forEach((button, i) => {
    button.setAttribute('aria-selected', String(i === index));
    button.tabIndex = i === index ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', 'step-' + index);
  photo.src = 'assets/' + file + '.webp';
  photo.alt = alt;
  document.querySelector('#tour-caption').textContent = caption;
}
screens.forEach(([label], index) => {
  const button = document.createElement('button');
  button.textContent = label;
  button.id = 'step-' + index;
  button.setAttribute('role','tab');
  button.setAttribute('aria-controls','tour-panel');
  button.addEventListener('click', () => activate(index));
  button.addEventListener('keydown', event => {
    let next = index;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = screens.length - 1;
    else if (['ArrowRight','ArrowDown'].includes(event.key)) next = (index + 1) % screens.length;
    else if (['ArrowLeft','ArrowUp'].includes(event.key)) next = (index + screens.length - 1) % screens.length;
    else return;
    event.preventDefault();
    activate(next);
    tabs.children[next].focus();
  });
  tabs.append(button);
});
activate(0);
const viewer = document.querySelector('#viewer');
const enlarged = document.querySelector('#viewer-image');
document.querySelectorAll('.zoomable').forEach(image => {
  const opener = document.createElement('button');
  opener.className = 'img-btn';
  opener.setAttribute('aria-label','Enlarge: ' + image.alt);
  image.replaceWith(opener);
  opener.append(image);
  opener.addEventListener('click', () => {
    enlarged.src = image.src;
    enlarged.alt = image.alt;
    viewer.showModal();
  });
});
document.querySelector('#close-viewer').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

// Reveal journal entries once while leaving the text accessible before initialization.
function revealJournalEntries() {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < 0.15) continue;
      entry.target.classList.replace('reveal-pending', 'reveal-enter');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  const sections = document.querySelectorAll([
    '.issue-grid > *', '.readings > article', '.field.spread', '.title-row',
    '.look-grid > figure', '.case > *', '.feedback > div', '.challenge-list > article',
    '.structure', '.tour', '#reflections .wide'
  ].join(', '));
  for (const section of sections) {
    section.classList.add('reveal-pending');
    observer.observe(section);
  }
}
revealJournalEntries();
