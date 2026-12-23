// The homepage's playable review session. Decisions follow Louppe 1.15:
// app/Sources/Louppe/SessionStore.swift (rate, advanceAfterDecision, goVertical) and SessionView.handleKey.
(() => {
  // Session state without any page access, so the rules can be tested on their own.
  function createSession(total) {
    const state = { total, ratings: new Array(total).fill(null), current: total ? 0 : -1, filter: 'all', view: 'gallery', startedAt: null, finishedAt: null };
    const passes = index => state.filter === 'all' || state.ratings[index] === state.filter;
    const visible = () => state.ratings.map((_, index) => index).filter(passes);
    const touch = now => { if (state.startedAt === null) state.startedAt = now; };
    // A decision or filter can hide the current photo: take the next one that is still shown, then the nearest before it.
    const nearest = (order, position) => order.slice(position).find(passes) ?? order.slice(0, position).reverse().find(passes) ?? visible()[0] ?? -1;

    return {
      state,
      visible,
      // F or D. A new mark moves to the next photo and stops at the last one; the same key again unmarks and stays.
      rate(rating, now) {
        if (state.current < 0) return { marked: false, moved: false };
        touch(now);
        const order = visible();
        const position = order.indexOf(state.current);
        const from = state.current;
        if (state.ratings[from] === rating) {
          state.ratings[from] = null;
          if (!passes(from)) state.current = nearest(order, position);
          return { marked: false, moved: state.current !== from };
        }
        state.ratings[from] = rating;
        state.current = order.slice(position + 1).find(passes) ?? nearest(order, position);
        return { marked: true, moved: state.current !== from, last: position === order.length - 1 };
      },
      // A click on a Grid photo's mark: unmarked, yes, no, unmarked. It selects that photo and never moves on.
      cycle(index, now) {
        if (!passes(index)) return;
        touch(now);
        const order = visible();
        state.ratings[index] = { null: 'yes', yes: 'no', no: null }[state.ratings[index]];
        state.current = passes(index) ? index : nearest(order, order.indexOf(index));
      },
      select(index, now) {
        if (!passes(index)) return;
        touch(now);
        state.current = index;
      },
      step(delta, now) {
        const order = visible();
        if (!order.length) return;
        touch(now);
        const position = order.indexOf(state.current);
        state.current = position < 0 ? order[0] : order[Math.min(Math.max(position + delta, 0), order.length - 1)];
      },
      // Up and down in Grid keep the column and stop at the first and last rows.
      row(delta, columns, now) {
        const order = visible();
        const position = order.indexOf(state.current);
        if (position < 0) return this.step(0, now);
        touch(now);
        const row = Math.floor(position / columns) + delta;
        if (row < 0 || row * columns >= order.length) return;
        state.current = order[Math.min(row * columns + position % columns, order.length - 1)];
      },
      setFilter(filter) {
        const from = state.current;
        state.filter = filter;
        if (from >= 0 && passes(from)) return;
        const order = visible();
        state.current = order.find(index => index > from) ?? order.at(-1) ?? -1;
      },
      setView(view) { state.view = view; },
      counts() {
        const yes = state.ratings.filter(rating => rating === 'yes').length;
        const no = state.ratings.filter(rating => rating === 'no').length;
        return { yes, no, unmarked: total - yes - no, total };
      },
      position() {
        const order = visible();
        return { index: order.indexOf(state.current) + 1, of: order.length };
      },
      finish(now) {
        state.finishedAt = now;
        return { ...this.counts(), ms: now - (state.startedAt ?? now) };
      },
      // Time spent looking at the result is not review time.
      resume(now) {
        if (state.startedAt !== null && state.finishedAt !== null) state.startedAt += now - state.finishedAt;
        state.finishedAt = null;
      },
    };
  }

  // "48 seconds" or "1 minute 12 seconds" in the page's language, with Western digits like the rest of the page.
  function formatDuration(ms, language) {
    const seconds = Math.max(1, Math.round(ms / 1000));
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    try {
      const unit = (value, name) => new Intl.NumberFormat(language, { style: 'unit', unit: name, unitDisplay: 'long', numberingSystem: 'latn' }).format(value);
      return minutes ? (rest ? `${unit(minutes, 'minute')} ${unit(rest, 'second')}` : unit(minutes, 'minute')) : unit(seconds, 'second');
    } catch (_) {
      return minutes ? `${minutes}:${String(rest).padStart(2, '0')}` : `${seconds} s`;
    }
  }

  // Which review key a keydown means. Browser shortcuts, Tab, and held F or D are never taken.
  function keyAction(event, view) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return null;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === 'f' || key === 'd') return event.repeat ? { type: 'none' } : { type: 'rate', rating: key === 'f' ? 'yes' : 'no' };
    if (key === 'ArrowLeft' || key === 'j') return { type: 'step', delta: -1 };
    if (key === 'ArrowRight' || key === 'l' || key === ' ') return { type: 'step', delta: 1 };
    if (key === 'ArrowUp') return view === 'grid' ? { type: 'row', delta: -1 } : { type: 'step', delta: -1 };
    if (key === 'ArrowDown') return view === 'grid' ? { type: 'row', delta: 1 } : { type: 'step', delta: 1 };
    if (key === 'g') return event.repeat ? { type: 'none' } : { type: 'view' };
    return null;
  }

  // The sample set. Eight frames are altered copies of the photo named in `of`; see media/2026-12-23-try/README.md.
  const wide = { width: 1280, height: 854, small: true };
  const sampleFrames = [
    { alt: 'streetcar wires over a Toronto crossing, with the CN Tower behind', ...wide },
    { of: 0, change: 'tighter crop', ...wide },
    { of: 0, change: 'sideways blur', ...wide },
    { alt: 'people with umbrellas walking away on a wet street', width: 640, height: 360 },
    { of: 3, change: 'sideways blur', width: 640, height: 360 },
    { of: 6, change: 'out of focus', ...wide },
    { alt: 'a pale and two red maple leaves on wet black metal', ...wide },
    { of: 6, change: 'tighter crop', ...wide },
    { alt: 'a purple morning glory with raindrops among green leaves', ...wide },
    { of: 8, change: 'overexposed', ...wide },
    { alt: 'raindrops on glass with a reflected camera, black and white', width: 640, height: 427 },
    { alt: 'a subway train arriving at St. George station, black and white', width: 640, height: 427 },
    { of: 11, change: 'underexposed', width: 640, height: 427 },
    { alt: 'a subway train waiting at a platform, black and white', width: 640, height: 427 },
    { alt: 'a subway train passing in a blur, black and white', width: 640, height: 427 },
    { alt: 'an empty road through a lit underpass, black and white', width: 640, height: 427 },
    { alt: 'a figure in silhouette beside columns and bright windows, black and white', width: 640, height: 427 },
    { of: 18, change: 'underexposed', ...wide },
    { alt: 'purple asters and red branches in low sun before dark steps', ...wide },
    { alt: 'glass blocks with a red outline showing through', width: 640, height: 960 },
    { alt: 'reflections on a rippled black surface, black and white', width: 640, height: 427 },
    { alt: 'a street lamp, a traffic light, and wires at night, black and white', width: 640, height: 640 },
    { alt: 'wine glasses hanging above a bar, black and white', width: 640, height: 512 },
    { alt: 'yellow leaves on glass before bare branches', width: 640, height: 427 },
  ];

  window.LouppeTry = { createSession, formatDuration, keyAction, sampleFrames };

  const root = document.getElementById('try-session');
  if (!root) return;

  const translations = JSON.parse(document.getElementById('site-translations')?.textContent || '{}');
  const t = (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), translations[key] || key);
  const language = document.documentElement.lang || 'en';
  const folder = root.dataset.photos;
  const $ = selector => root.querySelector(selector);
  const view = $('.try-view');
  const strip = $('.try-strip');
  const grid = $('.try-grid');
  const image = $('[data-try-image]');
  const mark = $('[data-try-mark]');
  const empty = $('[data-try-empty]');
  const status = $('[data-try-status]');
  const live = $('[data-try-live]');
  const summary = $('[data-try-summary]');
  const result = $('[data-try-result]');
  const kept = $('[data-try-kept]');
  const picker = $('[data-try-files]');
  const columns = 6;
  const ownLimit = 300;

  const samples = sampleFrames.map((photo, index, all) => {
    const number = String(index + 1).padStart(2, '0');
    const alt = photo.of === undefined ? t(photo.alt) : `${t(all[photo.of].alt)} (${t(photo.change)})`;
    return {
      alt, width: photo.width, height: photo.height,
      src: `${folder}${number}.webp`,
      srcset: photo.small ? `${folder}${number}-640.webp 640w, ${folder}${number}-960.webp 960w, ${folder}${number}.webp 1280w` : '',
      // Sheet 1 holds the first eight thumbnails in a row; sheet 2 the other sixteen in two rows.
      sprite: index < 8 ? [1, index, 0] : [2, (index - 8) % 8, Math.floor((index - 8) / 8)],
    };
  });

  let photos = samples;
  let session = createSession(photos.length);
  let own = false;
  let warm = [];
  let summaryTimer = 0;
  let thumbnailJob = 0;
  const now = () => Date.now();
  const labels = { yes: t('yes'), no: t('no'), null: t('unmarked') };

  function thumbnail(element, photo) {
    element.style.cssText = photo.sprite ? `--x:${photo.sprite[1]};--y:${photo.sprite[2]}` : '';
    if (photo.sprite) element.dataset.sheet = photo.sprite[0];
    else delete element.dataset.sheet;
    element.classList.toggle('is-own', !photo.sprite);
    if (!photo.sprite && photo.thumb) element.style.backgroundImage = `url("${photo.thumb}")`;
  }

  function build() {
    strip.replaceChildren(...photos.map((photo, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'try-thumb';
      button.tabIndex = -1;
      button.dataset.index = index;
      thumbnail(button, photo);
      button.append(Object.assign(document.createElement('span'), { className: 'try-badge' }));
      return button;
    }));
    grid.replaceChildren(...photos.map((photo, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'try-tile';
      button.tabIndex = -1;
      button.dataset.index = index;
      const picture = document.createElement('img');
      picture.alt = '';
      picture.decoding = 'async';
      picture.loading = 'lazy';
      picture.dataset.src = photo.thumb || (photo.srcset ? photo.srcset.split(' ')[0] : photo.src);
      button.append(picture, Object.assign(document.createElement('span'), { className: 'try-badge' }));
      return button;
    }));
  }

  function statusText() {
    const { index, of } = session.position();
    const { yes, no } = session.counts();
    const parts = [of ? t('item {index} of {total}', { index, total: of }) : t('nothing marked yes yet'), t('{count} yes', { count: yes })];
    if (no) parts.push(t('{count} no', { count: no }));
    return parts;
  }

  function render(announce) {
    const { state } = session;
    const current = state.current;
    const photo = photos[current];
    root.dataset.mode = state.view;
    root.dataset.started = String(state.startedAt !== null);
    for (const button of root.querySelectorAll('[data-try-view]')) button.setAttribute('aria-pressed', String(button.dataset.tryView === state.view));
    for (const button of root.querySelectorAll('[data-try-filter]')) button.setAttribute('aria-pressed', String(button.dataset.tryFilter === state.filter));
    for (const button of root.querySelectorAll('[data-try-rate]')) button.setAttribute('aria-pressed', String(Boolean(photo) && state.ratings[current] === button.dataset.tryRate));
    const { index, of } = session.position();
    $('[data-try-step="-1"]').setAttribute('aria-disabled', String(index <= 1));
    $('[data-try-step="1"]').setAttribute('aria-disabled', String(index >= of));
    for (const button of root.querySelectorAll('[data-try-rate]')) button.setAttribute('aria-disabled', String(!photo));

    const shown = state.view === 'gallery' && photo;
    image.hidden = !shown;
    mark.hidden = !shown;
    if (shown && image.dataset.index !== `${own}:${current}`) {
      image.dataset.index = `${own}:${current}`;
      image.srcset = photo.srcset;
      image.src = photo.src;
      image.alt = photo.alt;
      for (const side of ['width', 'height']) {
        if (photo[side]) image.setAttribute(side, photo[side]);
        else image.removeAttribute(side);
      }
    }
    if (photo) mark.dataset.mark = String(state.ratings[current]);
    empty.hidden = Boolean(photo);
    grid.hidden = state.view !== 'grid' || !photo;

    for (const list of [strip, grid]) {
      for (const button of list.children) {
        const itemIndex = Number(button.dataset.index);
        const rating = state.ratings[itemIndex];
        button.hidden = state.filter !== 'all' && rating !== state.filter;
        button.setAttribute('aria-current', String(itemIndex === current));
        button.setAttribute('aria-label', `${photos[itemIndex].alt}, ${labels[rating]}`);
        button.lastChild.dataset.mark = String(rating);
      }
    }
    if (state.view === 'grid') {
      for (const picture of grid.querySelectorAll('img[data-src]')) {
        picture.src = picture.dataset.src;
        delete picture.dataset.src;
      }
    }
    // Keep the current thumbnail or tile in view without moving the page.
    for (const list of [strip, grid]) {
      const item = list.children[current];
      if (!item || !list.clientHeight) continue;
      const top = item.offsetTop - list.offsetTop;
      if (top < list.scrollTop + 8) list.scrollTop = top - 8;
      else if (top + item.offsetHeight > list.scrollTop + list.clientHeight - 8) list.scrollTop = top + item.offsetHeight - list.clientHeight + 8;
    }

    const parts = statusText();
    status.textContent = parts.slice(photo ? 0 : 1).join(' · ');
    if (announce !== false) {
      const place = photo ? `${parts[0]}: ${photo.alt}, ${labels[state.ratings[current]]}` : parts[0];
      live.textContent = [announce, place, ...parts.slice(1)].filter(Boolean).join('. ');
    }
    if (photo && (state.startedAt !== null || own)) warmAround(current);
  }

  // Decode the next photos ahead of the key press, nearest first, and keep them.
  function warmAround(current) {
    const wanted = [1, 2, -1, 3, 4].map(offset => current + offset).filter(index => photos[index]);
    const order = own ? wanted : [...wanted, ...photos.keys()];
    warm = warm.filter(entry => entry.own === own);
    for (const index of order) {
      if (warm.some(entry => entry.index === index)) continue;
      const picture = new Image();
      picture.srcset = photos[index].srcset;
      picture.sizes = image.sizes;
      picture.src = photos[index].src;
      picture.decode?.().catch(() => {});
      warm.push({ own, index, picture });
    }
    // A folder of large files stays within a few decoded photos.
    if (own) warm = warm.filter(entry => Math.abs(entry.index - current) <= 4);
  }

  function showSummary() {
    clearTimeout(summaryTimer);
    const totals = session.finish(now());
    result.textContent = t('you kept {yes} of {total} in {time}', { yes: totals.yes, total: totals.total, time: formatDuration(totals.ms, language) });
    kept.replaceChildren(...session.state.ratings.flatMap((rating, index) => {
      if (rating !== 'yes') return [];
      const item = document.createElement('span');
      item.className = 'try-thumb';
      item.setAttribute('role', 'img');
      item.setAttribute('aria-label', photos[index].alt);
      thumbnail(item, photos[index]);
      return [item];
    }));
    root.dataset.own = String(own);
    summary.hidden = false;
    for (const part of [$('.try-bar'), view, $('.try-controls')]) part.inert = true;
    result.focus({ preventScroll: true });
  }

  function hideSummary() {
    summary.hidden = true;
    for (const part of [$('.try-bar'), view, $('.try-controls')]) part.inert = false;
    session.resume(now());
    view.focus({ preventScroll: true });
  }

  function restart(list, isOwn) {
    clearTimeout(summaryTimer);
    if (own && list !== photos) {
      for (const photo of photos) {
        URL.revokeObjectURL(photo.src);
        if (photo.thumb && photo.thumb !== photo.src) URL.revokeObjectURL(photo.thumb);
      }
    }
    photos = list;
    own = isOwn;
    warm = [];
    thumbnailJob++;
    session = createSession(photos.length);
    image.dataset.index = '';
    root.dataset.own = String(own);
    build();
    if (!summary.hidden) hideSummary();
    render(false);
    if (own) makeThumbnails(thumbnailJob);
  }

  function act(action) {
    if (!action || !summary.hidden) return;
    const wasStarted = session.state.startedAt !== null;
    let said = '';
    clearTimeout(summaryTimer);
    if (action.type === 'rate') {
      const outcome = session.rate(action.rating, now());
      said = session.state.current < 0 ? '' : labels[outcome.marked ? action.rating : null];
      // The last photo has nowhere to move on to, so its mark ends the pass.
      if (outcome.marked && outcome.last && session.state.filter === 'all') summaryTimer = setTimeout(showSummary, 450);
    } else if (action.type === 'step') session.step(action.delta, now());
    else if (action.type === 'row') session.row(action.delta, columns, now());
    else if (action.type === 'select') session.select(action.index, now());
    else if (action.type === 'cycle') session.cycle(action.index, now());
    else if (action.type === 'view') session.setView(action.view || (session.state.view === 'gallery' ? 'grid' : 'gallery'));
    else if (action.type === 'filter') session.setFilter(action.filter);
    render(action.type === 'none' ? false : said);
    if (!wasStarted && session.state.startedAt !== null) reveal();
  }

  // The first action brings the rest of the window on screen, without pushing its top edge off.
  function reveal() {
    const box = $('.try-window').getBoundingClientRect();
    const top = Math.min(box.bottom + 16 - window.innerHeight, box.top - 16);
    if (top <= 0) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top, behavior: still ? 'auto' : 'smooth' });
  }

  root.addEventListener('click', event => {
    const target = event.target.closest('button, a, label');
    if (!target || !root.contains(target)) return;
    if (target.getAttribute('aria-disabled') === 'true') return;
    if (target.dataset.tryRate) act({ type: 'rate', rating: target.dataset.tryRate });
    else if (target.dataset.tryStep) act({ type: 'step', delta: Number(target.dataset.tryStep) });
    else if (target.dataset.tryView) act({ type: 'view', view: target.dataset.tryView });
    else if (target.dataset.tryFilter) act({ type: 'filter', filter: target.dataset.tryFilter });
    else if (target.matches('.try-tile') && event.target.closest('.try-badge')) act({ type: 'cycle', index: Number(target.dataset.index) });
    else if (target.matches('.try-thumb, .try-tile')) act({ type: 'select', index: Number(target.dataset.index) });
    else if (target.matches('[data-try-finish]')) showSummary();
    else if (target.matches('[data-try-resume]')) hideSummary();
    else if (target.matches('[data-try-restart]')) { restart(photos, own); view.focus({ preventScroll: true }); }
    else if (target.matches('[data-try-samples]')) { $('[data-try-own-note]').textContent = ''; restart(samples, false); view.focus({ preventScroll: true }); }
    else return;
    // Thumbnails and tiles are not Tab stops, so the keyboard returns to the photo area.
    if (target.matches('.try-thumb, .try-tile')) view.focus({ preventScroll: true });
  });
  grid.addEventListener('dblclick', event => {
    if (event.target.closest('.try-tile') && !event.target.closest('.try-badge')) act({ type: 'view', view: 'gallery' });
  });

  root.addEventListener('keydown', event => {
    if (!summary.hidden) {
      if (event.key === 'Escape') hideSummary();
      return;
    }
    // Space and Enter keep their meaning on a focused button.
    if ((event.key === ' ' || event.key === 'Enter') && event.target.closest('button, a, label')) return;
    const action = keyAction(event, session.state.view);
    if (!action) return;
    event.preventDefault();
    act(action);
  });

  // F and D also start the session from anywhere on the page while it is on screen and nothing else has focus.
  let onScreen = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { onScreen = entries.at(-1).isIntersecting; }, { threshold: 0.5 }).observe(view);
  function pageKey(event) {
    if (event.defaultPrevented || !onScreen || root.closest('[hidden]')) return;
    const focused = document.activeElement;
    if (focused && focused !== document.body && focused !== document.documentElement) return;
    const action = keyAction(event, session.state.view);
    if (action?.type !== 'rate') return;
    event.preventDefault();
    view.focus({ preventScroll: true });
    act(action);
  }
  document.addEventListener('keydown', pageKey);

  // Touch: swipe sideways on the photo.
  let swipe = null;
  view.addEventListener('pointerdown', event => {
    swipe = event.pointerType === 'touch' && session.state.view === 'gallery' ? { x: event.clientX, y: event.clientY } : null;
  });
  view.addEventListener('pointerup', event => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const forward = (dx < 0) !== (getComputedStyle(root).direction === 'rtl');
    act({ type: 'step', delta: forward ? 1 : -1 });
  });
  view.addEventListener('pointercancel', () => { swipe = null; });

  // The visitor's own JPEGs: read in this page only, never sent anywhere.
  function open(files) {
    const list = [...files].filter(file => file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const note = $('[data-try-own-note]');
    if (!list.length) {
      note.textContent = t('no JPEG files there');
      return;
    }
    note.textContent = list.length > ownLimit ? t('the first {count} of {total} JPEGs', { count: ownLimit, total: list.length }) : '';
    restart(list.slice(0, ownLimit).map(file => ({ file, alt: file.name, src: URL.createObjectURL(file), srcset: '' })), true);
    view.focus({ preventScroll: true });
  }

  // Small copies for the browser strip and Grid, one file at a time so a large folder never stalls the page.
  async function makeThumbnails(job) {
    for (const [index, photo] of photos.entries()) {
      if (job !== thumbnailJob) return;
      if (!photo.thumb) try {
        const bitmap = await createImageBitmap(photo.file, { resizeWidth: 336, resizeQuality: 'medium' });
        const canvas = Object.assign(document.createElement('canvas'), { width: bitmap.width, height: bitmap.height });
        canvas.getContext('2d').drawImage(bitmap, 0, 0);
        photo.width = bitmap.width;
        photo.height = bitmap.height;
        bitmap.close();
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8));
        if (job !== thumbnailJob) return;
        photo.thumb = URL.createObjectURL(blob);
      } catch (_) {
        photo.thumb = photo.src;
      }
      thumbnail(strip.children[index], photo);
      const picture = grid.children[index].firstChild;
      if (picture.dataset.src !== undefined) picture.dataset.src = photo.thumb;
      else picture.src = photo.thumb;
      if (session.state.view === 'grid') render(false);
    }
  }

  picker.addEventListener('change', () => {
    open(picker.files);
    picker.value = '';
  });
  root.addEventListener('dragover', event => {
    if ([...event.dataTransfer.types].includes('Files')) event.preventDefault();
  });
  root.addEventListener('drop', event => {
    if (!event.dataTransfer.files.length) return;
    event.preventDefault();
    open(event.dataTransfer.files);
  });

  build();
  render(false);
  root.dataset.ready = 'true';

  // Replay what the visitor did while this file was loading.
  const pending = window.louppeTryPending;
  window.louppeTryPending = null;
  if (pending?.key) { view.focus({ preventScroll: true }); act(keyAction({ key: pending.key }, 'gallery')); }
  else if (pending?.click && root.contains(pending.click)) pending.click.click();
  // The page's own thumbnails were rebuilt above, so a click on one is replayed by its number.
  else if (pending?.click?.dataset.index !== undefined) { view.focus({ preventScroll: true }); act({ type: 'select', index: Number(pending.click.dataset.index) }); }
  // Files chosen before this file arrived.
  if (picker.files.length) { open(picker.files); picker.value = ''; }
})();
