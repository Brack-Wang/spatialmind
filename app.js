'use strict';

(() => {
  const find = selector => document.querySelector(selector);
  const header = find('#masthead');
  const menu = find('#menu');
  const nav = find('#nav');
  const destinations = [...nav.querySelectorAll('a')].map(link => [link, find(link.hash)]);
  const viewer = find('#viewer');
  const content = find('.viewer-content');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function setMenu(open) {
    menu.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', event => {
    const opening = !nav.classList.contains('open');
    setMenu(opening);
    if (opening && event.detail === 0) nav.querySelector('a').focus();
  });
  document.addEventListener('focusin', event => {
    if (nav.classList.contains('open') && event.target !== menu && !nav.contains(event.target)) setMenu(false);
  });
  matchMedia('(max-width: 980px)').addEventListener('change', () => setMenu(false));
  header.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!header.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });

  function updateNav() {
    header.classList.toggle('solid', window.scrollY > 20);
    const threshold = header.offsetHeight + Math.min(200, window.innerHeight * .32);
    const active = destinations.filter(([, section]) => !section.hidden && section.getBoundingClientRect().top <= threshold).pop() || destinations[0];
    for (const [link] of destinations) {
      if (link === active?.[0]) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', updateNav);
  updateNav();

  // Both editions share navigation, figures and dialogs. Only the demo timelines differ.
  const syncPlayback = window.createRecordedPlayer
    ? window.createRecordedPlayer(viewer)
    : previewPlayer();

  function previewPlayer() {
    const motion = find('#motion');
    let paused = reduced.matches || Boolean(navigator.connection?.saveData);
    // Only start the three-way comparison after the observer sees it.
    let heroVisible = false;

    // Each set uses three synchronized edits with the same chapter boundaries.
    const demo = find('.demo');
    const sets = [...demo.querySelectorAll('.scene-grid')];
    const steps = [...demo.querySelectorAll('.phase')];
    const seek = find('#demo-seek');
    const slides = find('.slides');
    const indicators = [...demo.querySelectorAll('.pager button')];
    const predictionAt = 12;
    const referenceAt = 17;
    // Only enable the recorded-future cue for edits with a verified continuation.
    const recordings = sets.map(set => {
      const panel = set.querySelector('.future-case[data-recorded]');
      if (!panel) return null;
      const seconds = Number(panel.dataset.horizon);
      const duration = Math.min(seconds, 7);
      const clock = document.createElement('span');
      clock.className = 'recording-time';
      clock.setAttribute('aria-hidden', 'true');
      const screen = panel.querySelector('.screen');
      screen.append(clock);
      if (panel.classList.contains('crosswalk')) {
        // Projected Waymo reference boxes for frames 41 and 61, in the
        // original 1920 × 1280 coordinates. The intervening frames stay clear.
        screen.insertAdjacentHTML('beforeend', `<svg class="crosswalk-marks" aria-hidden="true"
            viewBox="0 0 1920 1280" preserveAspectRatio="xMinYMid slice">
          <path class="input-frame" d="M528 534h-32v32 M562 534h32v32 M528 684h-32v-32 M562 684h32v-32"/>
          <path class="query-frame" d="M156 559h-32v32 M206 559h32v32 M156 710h-32v-32 M206 710h32v-32"/>
        </svg>`);
      }
      return {clock, seconds, duration, answer: panel.querySelector('.actual')};
    });
    let current = 0;
    let clips = [...sets[0].querySelectorAll('video')];
    let phase = -1;
    let tick;
    let lastStep = -1;

    function renderStage(time) {
      const step = Math.floor(time * 10 + 1e-6);
      if (lastStep === step) return;
      lastStep = step;
      const next = time < predictionAt ? 0 : time < referenceAt ? 1 : 2;
      if (phase !== next) {
        phase = next;
        demo.dataset.phase = sets[current].dataset.phase = steps[phase].dataset.step;
        steps.forEach((item, i) => item.setAttribute('aria-pressed', i === phase));
      }
      const recording = recordings[current];
      if (recording) {
        const {clock, seconds, duration, answer} = recording;
        const progress = Math.min(1, Math.max(0, (time - referenceAt) / duration));
        clock.hidden = time < referenceAt;
        clock.textContent = '+' + (seconds * progress).toFixed(1) + ' s';
        answer.hidden = progress < 1;
      }
      seek.value = time;
      seek.style.setProperty('--progress', (100 * time / seek.max).toFixed(2) + '%');
      seek.setAttribute('aria-valuetext', steps[phase].textContent + ', ' + Math.floor(time) + ' of 26 seconds');
    }

    function updateStage() {
      const scene = clips[0];
      renderStage(scene.currentTime);
      for (const video of clips.slice(1)) {
        if (video.readyState >= 2 && !video.seeking && Math.abs(video.currentTime - scene.currentTime) > .12) {
          video.currentTime = scene.currentTime;
        }
      }
      tick = requestAnimationFrame(updateStage);
    }

    function syncPlayback() {
      const label = paused ? 'Play examples' : 'Pause examples';
      motion.setAttribute('aria-label', label);
      motion.title = label;
      find('#motion use').setAttribute('href', paused ? '#play' : '#pause');
      cancelAnimationFrame(tick);
      if (paused || document.hidden || viewer.open || !heroVisible) {
        clips.forEach(video => video.pause());
        return;
      }
      for (const video of clips) {
        video.play().catch(error => {
          if (error.name === 'NotAllowedError' || error.name === 'NotSupportedError') {
            paused = true;
            syncPlayback();
          }
        });
      }
      tick = requestAnimationFrame(updateStage);
    }

    function seekDemo(time) {
      for (const video of clips) {
        video.preload = 'auto';
        video.currentTime = time;
      }
      renderStage(time);
      syncPlayback();
    }
    steps.forEach((step, i) => step.addEventListener('click', () => {
      const end = paused && recordings[current] ? recordings[current].duration : 0;
      seekDemo([0, predictionAt, referenceAt + end][i]);
    }));
    seek.addEventListener('input', () => {
      paused = true;
      seekDemo(seek.valueAsNumber);
    });
    // Slide all three clips together. The outgoing row keeps its own answers
    // visible until it leaves the screen.
    let sliding = false;
    function switchSet(direction) {
      if (sliding) return;
      const outgoing = sets[current];
      clips.forEach(video => video.pause());
      current = (current + direction + sets.length) % sets.length;
      const incoming = sets[current];
      indicators.forEach((button, index) => button.setAttribute('aria-current', index === current));
      if (outgoing.contains(document.activeElement)) indicators[current].focus({preventScroll: true});
      outgoing.inert = true;
      outgoing.classList.add('departing');
      incoming.inert = false;
      incoming.classList.add('arriving');
      incoming.hidden = false;
      clips = [...incoming.querySelectorAll('video')];
      lastStep = phase = -1;
      seekDemo(0);

      const finish = () => {
        incoming.classList.remove('arriving');
        outgoing.hidden = true;
        outgoing.classList.remove('departing');
        sliding = false;
      };
      if (reduced.matches || !incoming.animate) {
        finish();
        return;
      }
      sliding = true;
      const options = {duration: 760, easing: 'cubic-bezier(.55,0,.18,1)'};
      const translate = x => ({transform: 'translateX(' + x * 103 + '%)'});
      outgoing.animate([translate(0), translate(-direction)], options);
      incoming.animate([translate(direction), translate(0)], options).finished.then(finish, finish);
    }
    find('#prev-set').addEventListener('click', () => switchSet(-1));
    find('#next-set').addEventListener('click', () => switchSet(1));
    indicators.forEach((button, i) => button.addEventListener('click', () => {
      if (i !== current) switchSet(i > current ? 1 : -1);
    }));
    let touch;
    slides.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive: true});
    slides.addEventListener('touchend', event => {
      if (!touch) return;
      const dx = event.changedTouches[0].clientX - touch.clientX;
      const dy = event.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.5) switchSet(dx < 0 ? 1 : -1);
    }, {passive: true});

    sets.forEach((set, i) => {
      const videos = set.querySelectorAll('video');
      videos.forEach(video => {
        video.muted = true;
        // A hidden video can take a frame to paint when entering the carousel.
        video.parentElement.style.backgroundImage = 'url("' + video.poster + '")';
      });
      // Buffer the following set only once the viewer has reached the answers.
      videos[0].addEventListener('timeupdate', () => {
        if (i !== current || paused || videos[0].currentTime < predictionAt) return;
        const following = sets[(i + 1) % sets.length];
        for (const video of following.querySelectorAll('video')) {
          if (video.preload !== 'auto') video.preload = 'auto';
        }
      });
      videos[0].addEventListener('ended', () => {
        if (i === current && !paused) switchSet(1);
      });
    });
    motion.addEventListener('click', () => { paused = !paused; syncPlayback(); });
    reduced.addEventListener('change', e => { if (e.matches) { paused = true; syncPlayback(); } });
    document.addEventListener('visibilitychange', syncPlayback);
    new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      heroVisible = entry.isIntersecting && entry.intersectionRatio >= .2;
      syncPlayback();
    }, { threshold: [0, .2] }).observe(demo);
    renderStage(0);
    return syncPlayback;
  }

  for (const link of document.querySelectorAll('[data-sample]')) {
    link.addEventListener('click', () => window.exploreSample(link.dataset.sample));
  }

  const reveal = find('.walkthrough #show-future');
  reveal?.addEventListener('click', () => {
    const show = reveal.getAttribute('aria-pressed') === 'false';
    reveal.setAttribute('aria-pressed', show);
    reveal.querySelector('img').hidden = !show;
    reveal.querySelector('span').hidden = show;
    reveal.setAttribute('aria-label', show ? 'Hide frame 54' : 'Reveal frame 54, withheld from the model');
  });

  const figures = {
    'paper-relative-motion': 'Figure 6 · Relative motion of the silver pickup',
    'paper-computation': 'Figure 7 · Computing the change in distance and bearing',
    'paper-future-distance': 'Figure 11 · Predicting the pedestrian’s distance',
    'data-engine': 'SpatialMind data engine · Figure 2',
    'task-distribution': 'Task distribution · SpatialMind-2K',
    benchmark: 'SpatialMind-2K benchmark · Figure 1b',
    model: 'Metric depth adaptation and progressive state chain',
    teaser: 'From sight to foresight · Figure 1'
  };
  function openViewer(title, element) {
    find('#research-film').pause();
    find('#viewer-title').textContent = title;
    content.replaceChildren(element);
    viewer.showModal();
    syncPlayback();
    find('#sample-video').pause();
    content.scrollTo(0, 0);
  }
  content.addEventListener('click', e => {
    if (e.target.closest('a[href^="#"]')) viewer.close();
  });
  find('[data-method]').addEventListener('click', () => {
    openViewer('How the predictions were made', find('#method').content.firstElementChild.cloneNode(true));
  });
  for (const button of document.querySelectorAll('[data-figure]')) {
    button.addEventListener('click', () => {
      const key = button.dataset.figure;
      const image = new Image();
      image.src = 'assets/' + key + '.png';
      image.alt = figures[key];
      image.title = 'Toggle zoom';
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', 'Toggle zoom for ' + figures[key]);
      image.addEventListener('click', () => image.classList.toggle('large'));
      image.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.code === 'Space') { e.preventDefault(); image.click(); }
      });
      openViewer(figures[key], image);
    });
  }
  // Load the one-minute research film only when the reader chooses to play it.
  const film = find('#research-film');
  const playFilm = find('[data-film]');
  film.querySelector('track').src = 'data:text/vtt;charset=utf-8,' +
    encodeURIComponent(find('#film-captions').textContent.trim() + '\n');
  film.controls = false;
  playFilm.hidden = false;
  playFilm.addEventListener('click', () => {
    film.controls = true;
    playFilm.hidden = true;
    film.focus({preventScroll: true});
    film.play().catch(() => { playFilm.hidden = false; });
  });
  film.addEventListener('play', () => find('#sample-video').pause());
  find('#sample-video').addEventListener('play', () => film.pause());
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && !document.fullscreenElement && !film.webkitDisplayingFullscreen) film.pause();
  }).observe(film);

  // Keep the exact text available to assistive technology during the count-up.
  const scale = find('.scale');
  const totals = [...scale.querySelectorAll('b')].map(node => ({
    node, label: node.textContent, value: Number(node.textContent.replaceAll(',', ''))
  }));
  const numberFormat = new Intl.NumberFormat('en-US');
  const countObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || entry.intersectionRatio < .24) return;
    countObserver.disconnect();
    if (reduced.matches) return;
    const start = performance.now();
    for (const {node} of totals) {
      node.parentElement.setAttribute('aria-label', node.textContent + ' ' + node.parentElement.lastChild.textContent);
      node.setAttribute('aria-hidden', 'true');
    }
    function count(now) {
      const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 1450));
      const ratio = 1 - (1 - progress) ** 2.5;
      for (const {node, label, value} of totals) {
        node.textContent = progress === 1 ? label : numberFormat.format(Math.round(value * ratio));
      }
      if (progress < 1) requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }, {threshold: .24});
  countObserver.observe(scale);

  find('.viewer-bar button').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => {
    content.replaceChildren();
    syncPlayback();
  });

  // Browsers isolate local files. Use in-memory copies for text downloads
  // and let the native player open the original MP4 without leaving the page.
  if (location.protocol === 'file:') {
    const localText = (path, text, type) => {
      const link = find('a[href="' + path + '"]');
      link.download = path.split('/').pop();
      link.href = URL.createObjectURL(new Blob([text], { type }));
    };
    localText('citation.bib', find('#bibtex').textContent.trim() + '\n', 'application/x-bibtex');
    localText('assets/samples.json', JSON.stringify(window.SPATIALMIND_SAMPLES, null, 2) + '\n', 'application/json');
    const link = find('#sample-download');
    link.target = '_blank';
    link.rel = 'noopener';
    link.title = 'Open original observation';
    link.setAttribute('aria-label', link.title);
  }

  let copyTimer;
  find('#copy').addEventListener('click', async () => {
    const status = find('#copy span');
    const pre = find('#bibtex');
    try {
      await navigator.clipboard.writeText(pre.textContent.trim());
      status.textContent = 'Copied';
    } catch {
      const selection = getSelection();
      const range = document.createRange();
      range.selectNodeContents(pre);
      pre.focus();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = document.execCommand('copy') ? 'Copied' : 'Selected · Copy manually';
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { status.textContent = 'Copy BibTeX'; }, 2600);
  });

  // Preserve incoming section links from the previous site.
  const legacy = { '#top': 'overview', '#main': 'overview', '#abstract': 'teaser', '#data': 'dataset', '#cite': 'citation', '#research': 'overview', '#data-engine': 'dataset', '#method': 'model', '#resources': 'citation' };
  if (legacy[location.hash]) location.replace('#' + legacy[location.hash]);
})();
