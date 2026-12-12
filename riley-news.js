'use strict';
(() => {
  // Keep this archive append-only. Put each new release first, with a unique ID.
  // The read marker stores the latest seen ID; it never changes or prunes the archive.
  const archive = [
    [22, 'Santa and a gentler start', 'December’s sleigh flyby arrives at 7:00 with falling presents. The opening stays forgiving until Hollie arrives.'],
    [21, 'Festive polish', 'Polished how the background scene updates while the game is open.'],
    [19, 'Bigger late-game cat storms', 'Added timed cat varieties and a longer escalation, with a route through the thickest waves.'],
    [18, 'A steadier ramp', 'Started with single falls, then introduced larger waves instead of rushing into a crowd.'],
    [17, 'Hollie arrives at six', 'Hollie gets her atomic-breath button at 6:00. Riley can recover a heart each minute after five minutes.'],
    [16, 'Opt-in online high scores', 'Added the public nickname leaderboard as an option. Local bests still work without sharing a score.'],
    [15, 'Oscar and the title-screen button', 'Oscar joins in with his noises. A paused run can return straight to the title screen.'],
    [14, 'Fresh crayon portraits', 'Redrew Ben and Na for the playfield and their pop-up appearances.'],
    [13, 'The crowd gets bigger', 'Paul, Ben, Na and Maddie walk about and talk at their own entrances. None of them can hurt Riley.'],
    [12, 'A very distracting card offer', 'Paul turns up with cards and a line of dialogue; Riley can answer.'],
    [11, 'Play sideways', 'Made the game work in landscape even with phone rotation locked, with a button to flip it.'],
    [10, 'Hearts and clearer chatter', 'Added individual heart icons, readable speech bubbles and cats that scamper behind Riley after landing. Smoothed the music loop.'],
    [9, 'The survival game begins', 'The brushing prototype became a left-and-right dodge game: nine lives, endless waves and local bests by player name.'],
    [8, 'Landscape first', 'Switched to landscape play and paused the game on rotation so you didn’t lose progress.'],
    [7, 'Music starts more reliably', 'Reworked how music starts, hands off to play and honours pause and mute.'],
    [6, 'One continuous cat shower', 'Replaced the prototype’s separate boss phase with a continuous build-up and a fanfare. Added a way to stop a run.'],
    [5, 'Scribbles and chip music', 'Added the hand-drawn font, depth on the falling cats and an original chip soundtrack.'],
    [4, 'Riley can run, duck and cheer', 'Added hand-drawn poses and gave the scenery and drifting cats more depth.'],
    [3, 'Cat Files and kit', 'Added equipable rewards, a dodge record and a bigger, sillier finale for the early prototype.'],
    [2, 'Clearer cues and a front-teeth finale', 'Reworked the original brushing countdown with bigger cues and an ending just for the front teeth.'],
    [1, 'The first crayon build', 'Riley started in a two-minute brushing prototype, with falling cats and a sticker book.']
  ];
  const older = ([version, title, detail]) => ({
    id: 'riley-release-' + version, version, title,
    date: version >= 18 ? '8 December 2026' : version >= 7 ? '6 December 2026' : '5 December 2026',
    changes: [[title, detail]]
  });
  const releases = [
    {
      id: '2026-12-12-riley-weekend-bedtime', version: 28, title: 'Earlier weekend bedtime',
      date: '12 December 2026',
      changes: [
        ['The cats clock off at 8pm on weekends', 'Saturday and Sunday now close at 8pm. Monday to Friday still close at 11pm, and the game opens at 7am every day, UK time. An active run pauses at bedtime.']
      ]
    },
    {
      id: '2026-12-09-riley-balloon-skydiver', version: 27, title: 'Cats with their own flight plans',
      date: '9 December 2026',
      changes: [
        ['Balloon cat', 'Once Hollie has arrived, look out for a cat drifting slowly on a hand-scribbled balloon.'],
        ['Skydiving cat', 'A goggle-wearing cat falls faster. Look for the DIVE! marker over the lane before it lands.']
      ]
    },
    {
      id: '2026-12-09-riley-haptics', version: 26, title: 'A bump for those cats',
      date: '9 December 2026',
      changes: [
        ['Feel the chaos', 'On devices and browsers that support game vibration, Riley’s lost hearts and Hollie’s Atomic Breath now have short, distinct buzzes. Turn off vibration from the title screen. Reduced motion keeps it quiet.']
      ]
    },
    {
      id: '2026-12-09-riley-bedtime', version: 25, title: 'Even the cats are asleep',
      date: '9 December 2026',
      changes: [
        ['The gang clocks off at 11pm', 'The game is closed from 11pm to 7am UK time. If you’re still playing at bedtime, your run pauses and you can resume it in the morning without losing your place.']
      ]
    },
    {
      id: '2026-12-08-riley-frenzy', version: 24, title: 'Riley has had enough',
      date: '8 December 2026',
      changes: [
        ['Riley is trying to concentrate', 'New reactions as the crowd piles in, and a more frantic Riley later in the run. The difficulty curve is unchanged.'],
        ['The full update history', 'This bell now takes you all the way back to the first crayon build. Reading the latest entry won’t hide the older ones.']
      ]
    },
    {
      id: '2026-12-08-calendar-crashers', version: 23, title: 'The calendar has given up',
      date: '8 December 2026',
      changes: [
        ['A gentler start', 'Things only start getting properly chaotic once Hollie arrives.'],
        ['Santa at seven minutes', 'Watch for falling presents in December.'],
        ['The calendar has given up', 'Every thirty seconds after Santa’s slot, another out-of-season visitor turns up.']
      ]
    },
    ...archive.filter(([n]) => n >= 21).map(older),
    {
      id: '2026-12-08-festive-cats', version: 20, title: 'Festive cats and the new bell',
      date: '8 December 2026',
      changes: [
        ['Bigger cat storms', 'The sky is less organised than ever.'],
        ['More silly lines', 'The gang has even more nonsense to say.'],
        ['Christmas decorations all December', 'It’s festive chaos for the whole month.'],
        ['Riley and the gang resized', 'Oscar is still shorter than Riley. The grown-ups are back to grown-up size.'],
        ['A What’s New bell', 'Added a bell to the title screen so you don’t miss game updates.']
      ]
    },
    ...archive.filter(([n]) => n <= 19).map(older)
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
  const ledger = node('p', releases.length + ' updates · newest first');
  ledger.className = 'riley-news-ledger';
  dialog.append(form, heading, ledger);

  releases.forEach((release, index) => {
    const entry = node('details');
    entry.dataset.releaseId = release.id;
    entry.dataset.version = String(release.version);
    entry.open = index === 0;
    const summary = node('summary');
    summary.append(node('strong', release.title), node('small', 'v' + release.version + ' · ' + release.date));
    const items = node('ul');
    release.changes.forEach(([title, detail]) => {
      const item = node('li');
      if (title !== release.title) item.append(node('strong', title));
      item.append(node('span', detail));
      items.append(item);
    });
    entry.append(summary, items);
    dialog.append(entry);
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
    dialog.scrollTop = 0;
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
