const nav = document.querySelector('.contents');
const trigger = nav.querySelector('.contents-trigger');
const list = nav.querySelector('ol');
const links = [...list.querySelectorAll('a')];
const heads = links.map((link) => document.getElementById(link.hash.slice(1)));
let stops = [];
let active;

// Keep the current section in view when a long contents list scrolls independently.
function revealActive() {
  if (list.scrollHeight <= list.clientHeight) return;
  const item = links[active];
  const top = item.offsetTop;
  const bottom = top + item.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
}

function select(index) {
  if (index === active) return;
  active = index;
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  trigger.querySelector('strong').textContent = links[index].textContent;
  revealActive();
}

function followScroll() {
  if (!stops.at(-1)) {
    select(
      Math.max(
        0,
        links.findIndex((a) => a.hash === location.hash),
      ),
    );
    return;
  }
  let index = 0;
  for (let i = 1; i < stops.length; i++) {
    const lead = Math.min(innerHeight * 0.16, (stops[i] - stops[i - 1]) * 0.3);
    if (scrollY + 0.5 >= stops[i] - lead) index = i;
  }
  select(index);
}

// Leave room for each link to reach a distinct position near the end of a short post.
// Native fragment navigation handles keyboard focus, deep links and browser history.
function measure() {
  const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const inset = trigger.offsetHeight ? trigger.offsetHeight + 24 : 38;
  const positions = heads.map((el) => el.getBoundingClientRect().top + scrollY);
  let limit = max;
  for (let i = heads.length - 1; i >= 0; i--) {
    stops[i] = Math.max(0, Math.min(positions[i] - inset, limit));
    heads[i].style.scrollMarginTop = positions[i] - stops[i] + 'px';
    if (i) limit = stops[i] - Math.min(positions[i] - positions[i - 1], max / heads.length);
  }
  followScroll();
  revealActive();
}

function close() {
  trigger.setAttribute('aria-expanded', 'false');
}

trigger.hidden = false;
trigger.addEventListener('click', () => {
  trigger.setAttribute('aria-expanded', trigger.getAttribute('aria-expanded') !== 'true');
  revealActive();
});
document.addEventListener('click', (e) => {
  if (!trigger.contains(e.target)) close();
});
document.addEventListener('focusin', (e) => {
  if (!nav.contains(e.target)) close();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
    close();
    trigger.focus({ preventScroll: true });
  }
});
window.addEventListener('scroll', followScroll, { passive: true });
window.addEventListener('hashchange', followScroll);
window.addEventListener('resize', measure);
new ResizeObserver(measure).observe(document.body);
measure();

// The first font swap can move a deep-linked heading after the browser starts scrolling.
const landing = heads.find((head) => head.id === location.hash.slice(1));
if (landing && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
  // Do not race a native smooth scroll while the text is still reflowing.
  document.documentElement.style.scrollBehavior = 'auto';
  const pending = new AbortController();
  for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
    window.addEventListener(event, () => pending.abort(), { passive: true, signal: pending.signal });
  }
  document.fonts.ready.then(() => {
    document.documentElement.style.removeProperty('scroll-behavior');
    if (pending.signal.aborted) return;
    pending.abort();
    if (location.hash !== '#' + landing.id) return;
    measure();
    landing.scrollIntoView({ behavior: 'instant' });
  });
}
