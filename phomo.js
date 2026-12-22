const gallery = document.querySelector('.phomo-gallery');
const stage = gallery.querySelector('.phomo-stage');
const caption = gallery.querySelector('[aria-live]');
const slides = [...stage.children];
const [previous, next] = gallery.querySelectorAll('button');
let current = slides.findIndex((s) => s.dataset.position === 'current');

function go(delta) {
  current = (current + delta + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    const offset = (i - current + slides.length) % slides.length;
    const pos =
      offset === 0
        ? 'current'
        : offset === 1
          ? 'next'
          : offset === slides.length - 1
            ? 'prev'
            : 'away';
    slide.dataset.position = pos;
    slide.setAttribute('aria-hidden', String(pos !== 'current'));
  });
  const index = document.createElement('span');
  index.textContent = current + 1 + ' / ' + slides.length;
  caption.replaceChildren(slides[current].dataset.caption + ' ', index);
}

previous.hidden = next.hidden = false;
previous.addEventListener('click', () => go(-1));
next.addEventListener('click', () => go(1));
gallery.addEventListener('keydown', (event) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  go(event.key === 'ArrowLeft' ? -1 : 1);
});
let start;
stage.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  start = event;
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointercancel', () => {
  start = null;
});
stage.addEventListener('pointerup', (event) => {
  if (start?.pointerId !== event.pointerId) return;
  const x = event.clientX - start.clientX,
    y = event.clientY - start.clientY;
  const position = start.target.closest('.device')?.dataset.position;
  start = null;
  if (Math.abs(x) > 32 && Math.abs(x) > Math.abs(y)) go(x < 0 ? 1 : -1);
  else if (Math.hypot(x, y) < 10 && ['prev', 'next'].includes(position))
    go(position === 'next' ? 1 : -1);
});
