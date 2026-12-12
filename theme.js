const menu = document.querySelector('.menu');
const nav = document.getElementById('navLinks');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}

if (menu) {
  menu.hidden = false;
  menu.addEventListener('click', () => {
    const opening = menu.getAttribute('aria-expanded') === 'false';
    setMenu(opening);
    if (opening) nav.querySelector('a').focus();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.querySelector('header').addEventListener('focusout', event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false);
  });
}

for (const button of document.querySelectorAll('[data-copy]')) {
  if (!navigator.clipboard) continue;
  const source = document.getElementById(button.dataset.copy);
  const label = button.textContent;
  button.hidden = false;
  button.setAttribute('aria-live', 'polite');
  let timer;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(source.textContent);
      button.textContent = '已复制 ✓';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      button.textContent = '已选中，请手动复制';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = label; }, 2200);
  });
}

for (const group of document.querySelectorAll('[data-panels]')) {
  const list = group.querySelector('.tabs');
  const buttons = [...list.querySelectorAll('button')];
  function select(active) {
    for (const button of buttons) {
      button.setAttribute('aria-selected', String(button === active));
      button.tabIndex = button === active ? 0 : -1;
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== active;
    }
  }
  list.setAttribute('role', 'tablist');
  for (const [index, button] of buttons.entries()) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    button.id = panel.id + '-tab';
    button.setAttribute('role', 'tab');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', button.id);
    panel.tabIndex = 0;
    button.addEventListener('click', () => select(button));
    button.addEventListener('keydown', event => {
      const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: buttons.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = buttons[(next + buttons.length) % buttons.length];
      select(target);
      target.focus();
    });
  }
  select(buttons[0]);
  list.hidden = false;
}

// 从云形轮廓绘制线条，所有内容在关闭脚本时仍可阅读。
for (const figure of document.querySelectorAll('#workflow, .share-art')) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 1100 840');
  svg.setAttribute('class', 'contours');
  svg.setAttribute('aria-hidden', 'true');
  const rings = document.createElementNS(ns, 'g');
  rings.setAttribute('fill', 'none');
  rings.setAttribute('stroke', 'currentColor');
  for (let i = 0; i < 43; i++) {
    const ring = document.createElementNS(ns,'path');
    ring.setAttribute('d','M-376 15C-388-129-293-135-217-177S-92-388 63-370C193-356 180-184 297-153S477-44 423 105C344 321 106 124 15 195S-202 381-323 268C-419 178-369 99-376 15Z');
    ring.setAttribute('transform', 'translate(550 420) rotate(' + (i * .85 - 25) + ') scale(' + (1.16 - i * .013) + ')');
    rings.append(ring);
  }
  svg.append(rings);
  figure.prepend(svg);
}
