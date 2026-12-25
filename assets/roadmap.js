function h(tag, attrs = {}, children = []) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
  // append treats strings from guide JSON as text, never markup.
  element.append(...[children].flat());
  return element;
}

let typingTimer;
function typeWriter(element, text) {
  clearTimeout(typingTimer);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    element.textContent = text;
    return;
  }
  const letters = Array.from(text);
  element.textContent = '';
  let cursor = 0;
  function write() {
    if (cursor >= letters.length) return;
    element.append(letters[cursor++]);
    typingTimer = setTimeout(write, 25);
  }
  write();
}

let currentGuide;
async function loadRoadmap(json) {
  const app = document.getElementById('app');
  currentGuide?.abort();
  clearTimeout(typingTimer);
  currentGuide = new AbortController();
  const { signal } = currentGuide;
  let cfg;
  try {
    const response = await fetch(json, { signal });
    if (!response.ok) throw new Error('Guide unavailable');
    cfg = await response.json();
    if (!Array.isArray(cfg.steps) || !cfg.steps.length ||
        !cfg.steps.every(step => typeof step.short === 'string' && typeof step.long === 'string')) {
      throw new Error('Invalid guide');
    }
  } catch {
    if (!signal.aborted) app.replaceChildren(h('p', { role: 'alert' }, 'Unable to load this guide. Please try again.'));
    return;
  }
  if (signal.aborted) return;

  const headings = cfg.steps.map((step, index) => {
    const button = h('button', { class: 'sidebar-step' }, [
      h('span', { 'aria-hidden': 'true' }, step.emoji || String(index + 1)), step.short,
    ]);
    button.onclick = () => render(index);
    return button;
  });
  const title = h('h2', { id: 'pTitle', 'aria-live': 'polite' });
  const text = h('div', { id: 'typebox' });
  const bar = h('div', { id: 'bar' });
  const number = h('span', { id: 'num' });
  const prev = h('button', { class: 'nav', id: 'prev' }, 'Prev');
  const next = h('button', { class: 'nav', id: 'next' }, 'Next');
  const restart = h('button', { class: 'nav', id: 'restart' }, 'Restart');
  app.replaceChildren(
    h('header', {}, cfg.title),
    h('nav', { class: 'sidebar', 'aria-label': 'Guide steps' }, headings),
    h('section', { class: 'panel', 'aria-labelledby': 'pTitle' }, [title, text]),
    h('div', { class: 'controls' }, [
      h('div', { class: 'counter' }, ['Step ', number, ' / ', cfg.steps.length]),
      h('div', { class: 'progress', 'aria-hidden': 'true' }, bar),
      prev, next, restart,
    ]),
  );

  let current = 0;
  function render(index) {
    if (index < 0 || index >= cfg.steps.length) return;
    current = index;
    headings.forEach((item, i) => {
      if (i === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    number.textContent = index + 1;
    bar.style.width = (index + 1) / cfg.steps.length * 100 + '%';
    prev.disabled = index === 0;
    next.disabled = index === cfg.steps.length - 1;
    restart.hidden = !next.disabled;
    title.textContent = cfg.steps[index].short;
    typeWriter(text, cfg.steps[index].long);
  }
  next.onclick = () => render(current + 1);
  prev.onclick = () => render(current - 1);
  restart.onclick = () => render(0);
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.isContentEditable) return;
    if (['ArrowRight', 'd'].includes(event.key)) render(current + 1);
    if (['ArrowLeft', 'a'].includes(event.key)) render(current - 1);
  }, { signal });
  render(0);
}
