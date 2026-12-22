const walkthrough = document.querySelector('.walkthrough');
if (walkthrough) {
  const steps = [...walkthrough.querySelectorAll('.steps button')];
  function showStep(step) {
    for (const button of steps) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      panel.hidden = panel.id !== step;
      button.setAttribute('aria-pressed', String(!panel.hidden));
    }
  }
  for (const button of steps) {
    button.addEventListener('click', () => showStep(button.getAttribute('aria-controls')));
  }
  for (const next of walkthrough.querySelectorAll('.next')) {
    next.hidden = false;
    next.addEventListener('click', () => {
      showStep(next.dataset.step);
      steps
        .find((button) => button.getAttribute('aria-controls') === next.dataset.step)
        .focus({ preventScroll: true });
    });
  }
  walkthrough.querySelector('.steps').hidden = false;
  const game = walkthrough.querySelector('.pickup');
  const play = game.querySelector('.play');
  function status(inNet) {
    return inNet ? 'You’re in net' : 'Goalie needed';
  }
  play.addEventListener('click', () => {
    const inNet = game.classList.toggle('joined');
    game.querySelector('#roster').textContent = status(inNet);
    play.textContent = inNet ? 'Leave spot' : 'Play in net';
  });
}

const clock = document.querySelector('.clock-demo');
if (clock) {
  const minute = clock.querySelector('#minute');
  const ruling = clock.querySelector('#ruling');
  const time = clock.querySelector('#signup');
  function update() {
    const n = minute.valueAsNumber;
    const stamp = n < 0 ? '6:' + (60 + n) : '7:0' + n;
    time.value = stamp + ' pm';
    minute.setAttribute('aria-valuetext', time.value);
    clock.classList.toggle('joined', n < 0);
    clock.classList.toggle('tie', n === 0);
    const [decision, reason] =
      n < 0
        ? ['Skip the text.', 'The goalie is on the roster by seven.']
        : n > 0
          ? ['Send the text.', 'At seven the spot is still open.']
          : ['It depends.', 'Did the signup finish before the roster check?'];
    const label = document.createElement('b');
    label.textContent = decision;
    ruling.replaceChildren(label, ' ' + reason);
  }
  minute.addEventListener('input', update);
  update();
  clock.hidden = false;
}
