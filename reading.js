const nav = document.querySelector('.contents');
const trigger = nav.querySelector('.contents-trigger');
const links = [...nav.querySelectorAll('a')];
const heads = links.map((link) => document.getElementById(link.hash.slice(1)));
let stops = [];
let active;

function select(index) {
  if (index === active) return;
  active = index;
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  trigger.querySelector('strong').textContent = links[index].textContent;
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
}

function close() {
  trigger.setAttribute('aria-expanded', 'false');
}

trigger.hidden = false;
trigger.addEventListener('click', () => {
  trigger.setAttribute('aria-expanded', trigger.getAttribute('aria-expanded') !== 'true');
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
