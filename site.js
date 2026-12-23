const siteTranslations = JSON.parse(document.getElementById('site-translations')?.textContent || '{}');
const translateSite = value => siteTranslations[value] || value;
const views = {
  gallery: {
    file: 'gallery', height: 975,
    alt: translateSite('Louppe Gallery with a mountain sunset, five stars, a purple label, and a Yes mark, beside camera settings and a histogram')
  },
  grid: {
    file: 'grid', height: 975,
    alt: translateSite('Louppe Grid with landscape photos grouped by date, showing stars, color labels, and Yes/No marks on each photo')
  }
};
const appImage = document.getElementById('app-image');
const imageLink = document.getElementById('image-link');
const imageDialog = document.getElementById('image-dialog');
const dialogImage = document.getElementById('dialog-image');
let currentView = 'gallery';

const imagePanel = document.getElementById('image-panel');
const demoPanel = document.getElementById('review-demo');
const tryPanel = document.getElementById('try-panel');
const demoVideo = demoPanel.querySelector('video');
const viewButtons = document.querySelectorAll('[data-view]');
let demoLoaded = false;

function loadDemo() {
  if (demoLoaded) return;
  demoLoaded = true;
  demoVideo.poster = demoVideo.dataset.poster;
  demoVideo.querySelectorAll('[data-src]').forEach(media => {
    media.src = media.dataset.src;
  });
  demoVideo.load();
}

function selectView(name) {
  const isDemo = name === 'demo';
  const isTry = name === 'try' && Boolean(tryPanel);
  if (!isDemo && !isTry && !views[name]) return;
  // Every panel keeps its layout space (see .showcase in styles.css); inert keeps the hidden ones out of focus.
  for (const [panel, shown] of [[imagePanel, !isDemo && !isTry], [demoPanel, isDemo], [tryPanel, isTry]]) {
    if (!panel) continue;
    panel.hidden = !shown;
    panel.inert = !shown;
  }
  if (isDemo) loadDemo();
  else demoVideo.pause();
  if (views[name]) {
    currentView = name;
    const view = views[name];
    appImage.srcset = `/media/2026-11-04/${view.file}-small.webp 960w, /media/2026-11-04/${view.file}.webp 1800w`;
    appImage.src = `/media/2026-11-04/${view.file}.webp`;
    appImage.alt = view.alt;
    appImage.height = view.height;
    imageLink.href = `/media/2026-11-04/${view.file}.webp`;
    imageLink.setAttribute('aria-label', translateSite(`Enlarge ${name === 'gallery' ? 'Gallery' : 'Grid'} screenshot`));
  }
  viewButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.view === name));
  });
}
viewButtons.forEach(button => {
  button.addEventListener('click', () => selectView(button.dataset.view));
});
function openLinkedDemo() {
  if (location.hash !== '#review-demo' && location.hash !== '#walkthrough') return;
  selectView('demo');
  demoPanel.scrollIntoView({ block: 'start' });
}
window.addEventListener('hashchange', openLinkedDemo);
openLinkedDemo();

function showImage() {
  const view = views[currentView];
  dialogImage.src = `/media/2026-11-04/${view.file}.webp`;
  dialogImage.alt = view.alt;
  dialogImage.height = view.height;
  imageDialog.showModal();
}
imageLink.addEventListener('click', event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showImage();
});
imageDialog.addEventListener('close', () => {
  // Let the browser release the full-resolution decode after enlargement.
  if (!imageDialog.open) dialogImage.removeAttribute('src');
});

function updateVisibility() {
  document.body.style.setProperty('--grain-play-state', document.hidden ? 'paused' : 'running');
  if (document.hidden) demoVideo.pause();
}
document.addEventListener('visibilitychange', updateVisibility);
window.addEventListener('pagehide', () => demoVideo.pause());
updateVisibility();
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) demoVideo.pause();
  });
  observer.observe(demoVideo);
}

// The playable session's code and its other 23 photos load on the first sign of interest.
const trySession = document.getElementById('try-session');
if (trySession) {
  let requested = false;
  const loadTry = pending => {
    if (trySession.dataset.ready) return;
    if (pending) window.louppeTryPending = pending;
    if (requested) return;
    requested = true;
    const script = document.createElement('script');
    script.src = '/try.js?v=20261223-1';
    document.head.append(script);
  };
  for (const type of ['pointerenter', 'touchstart', 'focusin', 'dragenter']) trySession.addEventListener(type, () => loadTry(), { once: true, passive: true });
  trySession.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (control) loadTry({ click: control });
  });
  // F and D start the session while it is on screen and nothing else has focus; try.js takes over once loaded.
  document.addEventListener('keydown', event => {
    if (trySession.dataset.ready || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if ((key !== 'f' && key !== 'd') || tryPanel.hidden) return;
    const focused = document.activeElement;
    if (focused && focused !== document.body && focused !== document.documentElement && !trySession.contains(focused)) return;
    const bounds = trySession.getBoundingClientRect();
    const height = window.innerHeight;
    if (bounds.top > height * 0.75 || bounds.bottom < height * 0.25) return;
    event.preventDefault();
    loadTry({ key });
  });
}

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});
