'use strict';
(() => {
  // Add new entries at the top with a new, stable ID. This never touches scores.
  const releases = [
    {
      id: '2026-12-08-calendar-crashers',
      date: '8 December 2026',
      changes: [
        ['A gentler start', 'Things only start getting properly chaotic once Hollie arrives.'],
        ['Santa at seven minutes', 'Watch for falling presents in December.'],
        ['The calendar has given up', 'Every thirty seconds after Santa’s slot, another out-of-season visitor turns up.']
      ]
    },
    {
      id: '2026-12-08-festive-cats',
      date: '8 December 2026',
      changes: [
        ['Bigger cat storms', 'The sky is less organised than ever.'],
        ['More silly lines', 'The gang has even more nonsense to say.'],
        ['Christmas decorations all December', 'It’s festive chaos for the whole month.'],
        ['Riley and the gang resized', 'Oscar is still shorter than Riley. The grown-ups are back to grown-up size.']
      ]
    }
  ];
  const storageKey = 'riley-whats-new-seen-v1';
  const home = document.getElementById('home');
  const toolbar = document.querySelector('#game-book > .toolbar');
  if (!home || !toolbar || !releases.length || document.getElementById('riley-news')) return;

  const node = (tag, body) => {
    const element = document.createElement(tag);
    if (body) element.textContent = body;
    return element;
  };
  let readId = '';
  try { readId = localStorage.getItem(storageKey) || ''; } catch {}
  let closeMode = '';
  const button = node('button');
  button.id = 'riley-news';
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', 'riley-news-dialog');
  const ns = 'http://www.w3.org/2000/svg';
  const bell = document.createElementNS(ns, 'svg');
  bell.setAttribute('viewBox', '0 0 24 24');
  bell.setAttribute('aria-hidden', 'true');
  const drawing = document.createElementNS(ns, 'path');
  drawing.setAttribute('d', 'M4.5 17.4q3-2 2.8-6.3-.1-5.6 4.5-6.5 4.8.4 4.9 6.4.2 4.2 2.9 6.2-7.9 1-15.1.2ZM10 20.4q2 2 4 .1M11.8 4.6l.1-2');
  bell.append(drawing);
  const label = node('span', 'What’s new');
  const dot = node('span');
  dot.className = 'riley-news-dot';
  dot.setAttribute('aria-hidden', 'true');
  button.append(bell, label, dot);
  toolbar.insertBefore(button, toolbar.querySelector('#sound') || null);

  const dialog = node('dialog');
  dialog.id = 'riley-news-dialog';
  dialog.setAttribute('aria-labelledby', 'riley-news-title');
  const form = node('form');
  form.method = 'dialog';
  const close = node('button', 'Close');
  close.type = 'submit';
  close.className = 'close';
  close.autofocus = true;
  form.append(close);
  const heading = node('h2', 'WHAT’S NEW?');
  heading.id = 'riley-news-title';
  dialog.append(form, heading);

  releases.forEach((release) => {
    const section = node('section');
    const stamp = node('h3', release.date);
    const items = node('ul');
    release.changes.forEach(([title, detail]) => {
      const item = node('li');
      item.append(node('strong', title), node('span', detail));
      items.append(item);
    });
    section.append(stamp, items);
    dialog.append(section);
  });
  document.getElementById('game-book').append(dialog);

  const renderRead = () => {
    const unread = readId !== releases[0].id;
    dot.hidden = !unread;
    button.dataset.unread = String(unread);
    button.setAttribute('aria-label', unread ? 'What’s new, unread game updates' : 'What’s new');
  };
  button.addEventListener('click', () => {
    if (home.hidden || dialog.open || closeMode) return;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
      closeMode = 'modal';
    } else {
      dialog.setAttribute('open', '');
      closeMode = 'fallback';
      close.focus();
    }
    readId = releases[0].id;
    try { localStorage.setItem(storageKey, readId); } catch {}
    renderRead();
  });
  const finish = () => {
    closeMode = '';
    if (!home.hidden) button.focus();
  };
  dialog.addEventListener('close', finish);
  form.addEventListener('submit', (event) => {
    if (closeMode !== 'fallback') return;
    event.preventDefault();
    dialog.removeAttribute('open');
    finish();
  });
  const renderHome = () => { button.hidden = home.hidden; };
  new MutationObserver(renderHome).observe(home, { attributes: true, attributeFilter: ['hidden'] });
  renderHome();
  renderRead();
})();
