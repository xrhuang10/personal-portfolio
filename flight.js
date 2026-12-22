import { dissolve, finishTransitions } from './covers.js';
import { drawScene, drawPruning } from './scenes.js';

const sprite = document.querySelector('[data-scene]');
const diagram = document.querySelector('[data-pruning]');
const videos = document.querySelectorAll('video');
const pause = document.querySelector('#pause');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
try {
  paused = JSON.parse(sessionStorage.getItem('flightPaused')) ?? paused;
} catch {
  /* Private browsing can disable storage. */
}

let selected = null;
let elapsed = 0.15;
let diagramTime = paused ? 4.54 : 1.02;
let last = 0;
let frame;

function visible(element) {
  return element && (!element.classList.contains('preview') || selected?.contains(element));
}

function draw() {
  if (sprite) drawScene(sprite, elapsed);
  if (visible(diagram)) drawPruning(diagram, diagramTime);
}

function animate(now) {
  // Use the same 2x canvas resolution and timing at every display refresh rate.
  if (now - last >= 24) {
    const delta = Math.min(75, now - last) / 1000;
    elapsed += delta;
    if (visible(diagram)) diagramTime += delta;
    draw();
    last = now;
  }
  frame = requestAnimationFrame(animate);
}

function updatePlayback() {
  if (paused || reduced.matches || document.hidden) finishTransitions();
  cancelAnimationFrame(frame);
  const running = !paused && !document.hidden;
  const label = paused ? 'Play motion' : 'Pause motion';
  pause.textContent = label;
  pause.setAttribute('aria-label', label);
  for (const video of videos) {
    if (running && visible(video)) {
      // Keep the poster visible if autoplay is blocked.
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }
  if (running && (sprite || visible(diagram))) frame = requestAnimationFrame(animate);
}

function show(button) {
  if (button === selected) return;
  if (selected) {
    dissolve(selected, false, !paused && !reduced.matches);
    selected.classList.remove('show');
    selected.setAttribute('aria-pressed', 'false');
  }
  selected = button;
  if (button) {
    button.classList.add('show');
    button.setAttribute('aria-pressed', 'true');
    const video = button.querySelector('video');
    if (video?.readyState > 0) video.currentTime = 0;
    if (visible(diagram)) diagramTime = paused ? 4.54 : 1.02;
  }
  draw();
  if (button) dissolve(button, true, !paused && !reduced.matches);
  updatePlayback();
}

for (const button of document.querySelectorAll('.cover button')) {
  button.hidden = false;
  let pointer;
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') show(button);
  });
  button.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && selected === button) show(null);
  });
  button.addEventListener('pointerdown', (event) => {
    pointer = event.pointerType;
  });
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible') && !pointer) show(button);
  });
  button.addEventListener('blur', (event) => {
    pointer = null;
    if (selected === button && event.relatedTarget !== pause) show(null);
  });
  button.addEventListener('click', (event) => {
    // Mouse users already have a preview. Touch users tap to toggle it.
    if (event.detail && pointer === 'mouse') {
      button.closest('.card').querySelector('.title a').click();
    } else {
      show(selected === button ? null : button);
    }
  });
}
document.addEventListener('pointerdown', (event) => {
  if (selected && !event.target.closest('.cover,#pause')) show(null);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') show(null);
});
pause.hidden = false;
pause.addEventListener('click', () => {
  paused = !paused;
  try {
    sessionStorage.setItem('flightPaused', JSON.stringify(paused));
  } catch {}
  updatePlayback();
});
reduced.addEventListener('change', (event) => {
  paused = event.matches;
  try {
    sessionStorage.removeItem('flightPaused');
  } catch {}
  updatePlayback();
});
document.addEventListener('themechange', draw);
document.addEventListener('visibilitychange', updatePlayback);

const observer = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    target.width = target.clientWidth * 2;
    target.height = target.clientHeight * 2;
  }
  draw();
});
for (const canvas of document.querySelectorAll('[data-scene], [data-pruning]'))
  observer.observe(canvas);
updatePlayback();

// The official widget inserts two arrow-only buttons after fetching members.
const ring = document.querySelector('.webring');
if (ring) {
  const labelRing = () => {
    const [previous, next] = ring.querySelectorAll('button');
    if (!previous || !next) return;
    previous.setAttribute('aria-label', 'Previous Waterloo Network member');
    next.setAttribute('aria-label', 'Next Waterloo Network member');
    observer.disconnect();
  };
  const observer = new MutationObserver(labelRing);
  observer.observe(ring, { childList: true, subtree: true });
  labelRing();
}
