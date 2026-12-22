'use strict';

(() => {
  const root = document.getElementById('explorer');
  const find = selector => root.querySelector(selector);
  const { samples } = window.SPATIALMIND_SAMPLES;
  const tasks = window.SPATIALMIND_TASKS;
  const levels = root.querySelectorAll('[data-level]');
  const scenePicker = find('#ex-scene');
  const count = document.createElement('span');
  count.className = 'ex-count';
  count.setAttribute('role', 'status');
  const totals = document.createElement('span');
  totals.className = 'ex-totals';
  totals.setAttribute('role', 'status');
  const filters = find('.ex-filters');
  const taskList = find('#task-list');
  const backToTasks = find('.ex-all-tasks');
  const header = document.getElementById('masthead');
  filters.prepend(count, totals);

  // Show the shortcut only after the choices have scrolled out of view.
  function updateShortcut() {
    backToTasks.hidden = taskList.getBoundingClientRect().bottom > header.offsetHeight + 8;
  }
  window.addEventListener('scroll', updateShortcut, {passive:true});
  window.addEventListener('resize', updateShortcut);
  updateShortcut();
  const gallery = find('#sample-gallery');
  const stage = find('.ex-stage');
  const media = find('.ex-media');
  const video = find('#sample-video');
  const overlay = find('.ex-play-overlay');
  const image = find('#sample-image');
  const playButton = find('#sample-play');
  const seek = find('#sample-seek');
  const speed = find('#sample-speed');
  const expand = find('#sample-fullscreen');
  const reference = find('#sample-reference');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pad = n => String(n).padStart(2, '0');

  let level, family, matches, current;
  let pendingFrame, seekableURL, download;
  let mediaVisible = !('IntersectionObserver' in window);
  let playOnArrival = false;

  // The question may name a specific frame, so the slider steps in frames.
  function currentFrame() {
    return Math.min(current.num_frames, 1 + Math.floor(video.currentTime * current.fps + 1e-6));
  }

  function updatePlayer() {
    if (!current || current.is_still) return;
    const frame = pendingFrame || currentFrame();
    media.classList.toggle('ex-playing', !video.paused);
    playButton.setAttribute('aria-label', video.paused ? 'Play observation' : 'Pause observation');
    seek.value = frame;
    seek.style.setProperty('--progress', (frame - 1) / (current.num_frames - 1) * 100 + '%');
    seek.setAttribute('aria-valuetext', 'Frame ' + frame + ' of ' + current.num_frames);
    find('#ex-frame').textContent = overlay.hidden ? 'Frame ' + frame + ' / ' + current.num_frames : current.num_frames + ' frames';
    find('#sample-time').textContent = video.currentTime.toFixed(1) + ' / ' + current.duration.toFixed(1) + 's';
    find('#ex-back').disabled = frame === 1;
    find('#ex-forward').disabled = frame === current.num_frames;
  }

  function setFrame(frame) {
    playOnArrival = false;
    video.pause();
    overlay.hidden = true;
    pendingFrame = Math.max(1, Math.min(current.num_frames, frame));
    updatePlayer();
    if (!video.readyState) video.preload = 'auto';
    else seekToFrame();
  }

  // A static server without byte ranges can play an MP4 but rejects seeking.
  // Only on an explicit seek, make that one observation seekable in memory.
  async function seekToFrame() {
    if (!pendingFrame || download) return;
    if (!seekableURL && /^https?:/.test(video.src) && video.seekable.length && !video.seekable.end(0)) {
      const request = new AbortController();
      download = request;
      try {
        const response = await fetch(current.video, { signal: request.signal });
        if (!response.ok) throw new Error('Could not load clip');
        const blob = await response.blob();
        if (request.signal.aborted) return;
        seekableURL = URL.createObjectURL(blob);
        video.src = seekableURL;
      } catch {
        if (!request.signal.aborted) {
          pendingFrame = null;
          find('.ex-error').hidden = false;
        }
      } finally {
        if (download === request) download = null;
      }
      return;
    }
    // Seek just inside the requested frame, including the last observed frame.
    video.currentTime = (pendingFrame - 1) / current.fps + 0.001;
    pendingFrame = null;
    updatePlayer();
  }

  function playVideo() {
    playOnArrival = false;
    video.play().catch(error => {
      // Switching samples can interrupt an in-flight play request.
      if (error.name === 'NotAllowedError' && video.paused && !current.is_still) {
        overlay.hidden = false;
        updatePlayer();
      }
    });
  }

  function toggleVideo() {
    if (video.paused) playVideo();
    else video.pause();
  }

  function syncFullscreen() {
    const open = document.fullscreenElement === media || media.classList.contains('ex-fullscreen');
    expand.setAttribute('aria-label', open ? 'Exit fullscreen' : 'Enter fullscreen');
    expand.title = open ? 'Exit fullscreen' : 'Fullscreen';
  }

  expand.addEventListener('click', async () => {
    if (document.fullscreenElement === media) return document.exitFullscreen();
    if (media.requestFullscreen && !media.classList.contains('ex-fullscreen')) {
      try { await media.requestFullscreen(); return; } catch { /* Embedded browser fallback. */ }
    }
    media.classList.toggle('ex-fullscreen');
    syncFullscreen();
  });
  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && media.classList.contains('ex-fullscreen')) expand.click();
  });
  playButton.addEventListener('click', toggleVideo);
  overlay.addEventListener('click', toggleVideo);
  video.addEventListener('play', () => { overlay.hidden = true; });
  video.addEventListener('loadedmetadata', () => {
    video.playbackRate = Number(speed.value);
    seekToFrame();
  });
  video.addEventListener('click', toggleVideo);
  video.addEventListener('keydown', event => {
    if (event.code === 'Space') toggleVideo();
    else if (event.key === 'ArrowLeft') setFrame(currentFrame() - 1);
    else if (event.key === 'ArrowRight') setFrame(currentFrame() + 1);
    else return;
    event.preventDefault();
  });
  find('#ex-back').addEventListener('click', () => setFrame(currentFrame() - 1));
  find('#ex-forward').addEventListener('click', () => setFrame(currentFrame() + 1));
  seek.addEventListener('input', () => setFrame(Number(seek.value)));
  speed.addEventListener('change', () => { video.playbackRate = Number(speed.value); });
  for (const event of ['play', 'pause', 'timeupdate', 'loadedmetadata', 'seeked', 'ended']) {
    video.addEventListener(event, updatePlayer);
  }
  video.addEventListener('error', () => {
    if (current.is_still) return;
    find('.ex-error').hidden = false;
    overlay.hidden = true;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      playOnArrival = false;
      video.pause();
    }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      mediaVisible = entries[entries.length - 1].isIntersecting;
      if (!mediaVisible) video.pause();
      else if (playOnArrival) playVideo();
    }).observe(media);
  }

  function setMedia(autoplay) {
    playOnArrival = false;
    if (!video.paused) video.pause();
    pendingFrame = null;
    download?.abort();
    download = null;
    if (seekableURL) URL.revokeObjectURL(seekableURL);
    seekableURL = null;
    const still = current.is_still;
    stage.classList.toggle('ex-square', current.width === current.height);
    video.hidden = still;
    image.hidden = !still;
    find('.ex-error').hidden = true;
    find('.ex-error a').href = current.video;
    find('.ex-transport').hidden = still;
    overlay.hidden = still;
    find('#sample-download').href = current.video;
    find('#sample-source').textContent = current.source;
    if (still) {
      media.classList.remove('ex-playing');
      video.removeAttribute('src');
      video.load();
      image.src = current.poster;
      image.alt = current.title;
      find('#ex-frame').textContent = 'Single frame';
    } else {
      seek.max = current.num_frames;
      video.preload = autoplay ? 'auto' : 'none';
      video.poster = current.poster;
      video.src = current.video;
      video.setAttribute('aria-label', current.title + '. Space to play, arrow keys to step through frames.');
      updatePlayer();
      // A link from a different section can take time to scroll to the player.
      if (autoplay && !document.hidden) {
        if (mediaVisible) playVideo();
        else playOnArrival = true;
      }
    }
  }

  // Keep the original prompts in the data. These short descriptions identify
  // the same targets, while times, frame numbers and answers come from the data.
  const targets = {
    'basketball': 'the camera wearer',
    'city-bus': 'the blue sightseeing bus',
    'motion-rocky-street': 'our vehicle',
    'motion-hillside-junction': 'our vehicle',
    'street-distance': 'the person with red shoes and a black handbag',
    'intersection-distance': 'the white truck with orange bottles on the side',
    'piano-sheet-music-distance': 'the black tablet displaying sheet music',
    'duet-rehearsal': 'the black tablet displaying sheet music',
    'repair-bench-spray-bottle': 'the spray bottle with a green nozzle',
    'green-packet-tabletop': 'the green packet',
    'maroon-sedan-residential-street': 'the maroon sedan with black trim',
    'silver-suv-at-intersection': 'the silver SUV with a roof rack',
    'cyclist-motion': 'the cyclist wearing a helmet and backpack',
    'target-motion': 'the dark green car',
    'blue-bus-crossing': 'the light blue UCSF bus',
    'white-van-distance-at-dusk': 'the white van',
    'black-pickup-travel-distance': 'the black pickup with a metal roof rack',
    'white-suv-crossing-distance': 'the white SUV',
    'utility-truck-crossing-distance': 'the white truck with an orange ladder',
    'sunlit-minivan-travel-distance': 'the silver minivan with a roof rack',
    'red-sedan-travel-distance': 'the red Flywheel sedan marked T393',
    'relative-motion': 'the dark green car',
    'tabletop-motion': 'the white Panbio box',
    'test-kit-relative-motion': 'the red box with a black label',
    'instruction-card-relative-motion': 'the white instruction card',
    'violin-practice-relative-motion': 'the dark green chair',
    'city-cyclist-relative-motion': 'the cyclist with a backpack',
    'crossing-pedestrian-relative-motion': 'the pedestrian in a dark coat and patterned skirt',
    'red-car-relative-motion': 'the red car with a roof rack',
    'sidewalk-distance': 'the person in a black hoodie, blue jeans and red shoes',
    'cooking-distance': 'the omelette with brown flecks',
    'kitchen-grater-distance': 'the red grater',
    'kitchen-sink-distance': 'the silver sink with a drain strainer',
    'tram-and-minivan': 'the white minivan',
    'sunny-street-target-distance': 'the dark gray SUV with dual exhaust pipes',
    'pedestrian-crossing': 'the person in a dark green jacket and black pants',
    'bicycle-relation': 'the bicycle wheel with the light blue fender',
    'test-kit-at-the-table': 'the white box with the round yellow logo',
    'making-tea': 'the yellow Lipton tea packet',
    'downtown-pedestrian-relation': 'the person in a brown coat carrying a black bag',
    'convertible-at-junction': 'the silver convertible with a black soft top',
    'residential-street-suv': 'the white SUV with the X3 badge'
  };

  function displayQuestion(sample) {
    const { question, family, domain, fps, num_frames } = sample;
    const key = sample.video.split('/').pop().replace(/\.mp4$/, '');
    const target = targets[key];

    if (family === 'L1_spatial_state') {
      if (key === 'kitchen-distance') {
        return 'What is the shortest distance between the white paper bag with a red label and the gas stove?';
      }
      if (target && domain === 'Driving') return `How far is the center of ${target} from the camera?`;
      if (target) return `What is the median distance from the camera to the visible surface of ${target}?`;
    }

    const times = [...question.matchAll(/(\d+\.\d+)\s?s\b/g)].map(match => match[1] + ' s');
    if (times.length === 2) {
      const interval = `between ${times[0]} and ${times[1]}`;
      if (key === 'motion-worktable-turn') return `Through what angle did the camera wearer turn ${interval}?`;
      if (family === 'L1_motion_state' && target) return `What was the average speed of ${target} ${interval}?`;
      if (family === 'L2_ego_distance' && domain === 'Egocentric') {
        return `What was the camera wearer’s straight-line displacement ${interval}?`;
      }
      if (family === 'L2_ego_distance' || (family === 'L2_object_distance' && target)) {
        return `How far did ${target || 'our vehicle'} travel along its route ${interval}?`;
      }
    }

    if (family === 'L2_relative_motion' && target) return `How does ${target} move relative to you during this clip?`;
    if (family === 'L3_future_direction') {
      const interval = question.match(/over the next [\d.]+ seconds/);
      if (interval) return `What will our vehicle do ${interval[0]}?`;
    }

    const frames = [...question.matchAll(/\bframe (\d+)\b/gi)].map(match => Number(match[1]));
    if (target && frames.length === 2) {
      const [seen, future] = frames;
      const subject = target.startsWith('the person') ? 'they' : 'it';
      const lead = `Look at ${target} in frame ${seen}.`;
      const seconds = (future - num_frames) / fps;
      const forecast = family === 'L3_future_distance'
        ? `How far will ${subject} be from the camera`
        : `Where will ${subject} be relative to your line of sight`;
      return `${lead} ${forecast} ${seconds} seconds after the clip ends?`;
    }

    return question.split(/\s+A\.\s+/)[0].split('?')[0] + '?';
  }

  // Link only times and frames inside the observation. Future frames stay hidden.
  function showPrompt() {
    const prompt = find('#sample-question');
    const text = displayQuestion(current);
    prompt.replaceChildren();
    let start = 0;
    for (const match of text.matchAll(/\bframe (\d+)\b|\b(\d+\.\d+)\s?s\b/gi)) {
      const frame = match[1] ? Number(match[1]) : 1 + Math.round(Number(match[2]) * current.fps);
      if (current.is_still || frame > current.num_frames) continue;
      const cue = document.createElement('button');
      cue.type = 'button';
      cue.textContent = match[0];
      cue.title = 'Jump to frame ' + frame;
      cue.addEventListener('click', () => {
        setFrame(frame);
        if (media.getBoundingClientRect().top < header.offsetHeight) {
          stage.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
        }
      });
      const token = document.createElement('span');
      token.append(cue);
      prompt.append(text.slice(start, match.index), token);
      start = match.index + match[0].length;
      if (/[.?,]/.test(text[start])) token.append(text[start++]);
    }
    prompt.append(text.slice(start));
  }

  function setQuestion() {
    find('#sample-task').textContent = current.title;
    showPrompt();
    const value = document.createElement('strong');
    const answer = current.reference.replace(/^[A-E]\.\s+/, '').replace(' degree', '°');
    value.textContent = answer[0].toUpperCase() + answer.slice(1);
    value.classList.toggle('ex-numeric', !current.choices.length);
    value.classList.toggle('ex-sentence', answer.length > 25);
    const future = [...current.question.matchAll(/\bframe (\d+)\b/gi)].find(match => Number(match[1]) > current.num_frames);
    const label = future ? 'Ground truth · Frame ' + future[1] : 'Ground truth';
    reference.replaceChildren(label, value);
    const study = window.SPATIALMIND_DEMOS?.samples.find(s => s.id === current.id);
    if (study) {
      const link = document.createElement('a');
      link.className = 'text-link';
      link.href = '#lab';
      link.dataset.openStudy = study.id;
      link.textContent = study.media.future ? 'See the full clip and calculation ↓' : 'Explore the calculation ↓';
      reference.append(link);
    }
  }

  function select(index, { autoplay = true, reveal = true } = {}) {
    current = matches[index];
    find('#sample-position').textContent = pad(index + 1) + ' / ' + pad(matches.length);
    find('#sample-prev').disabled = find('#sample-next').disabled = matches.length < 2;
    setQuestion();
    setMedia(autoplay);
    for (const thumb of gallery.children) thumb.setAttribute('aria-pressed', thumb === gallery.children[index]);
    const thumb = gallery.children[index];
    const offset = thumb.offsetLeft + (thumb.offsetWidth - gallery.clientWidth) / 2;
    gallery.scrollTo({ left: offset, behavior: reveal && !reduced.matches ? 'smooth' : 'instant' });
    if (reveal) {
      const bounds = stage.getBoundingClientRect();
      if (bounds.top < -60 || bounds.bottom > innerHeight + 20) {
        stage.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'nearest' });
      }
    }
  }

  // A fading edge indicates additional thumbnails, including on touch screens
  // and systems with hidden scroll bars.
  function galleryEdges() {
    gallery.classList.toggle('more-left', gallery.scrollLeft > 2);
    gallery.classList.toggle('more-right', gallery.scrollLeft + gallery.clientWidth < gallery.scrollWidth - 2);
  }
  gallery.addEventListener('scroll', galleryEdges, {passive:true});
  new ResizeObserver(galleryEdges).observe(gallery);

  function thumbnail(item, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = item.title + ' · ' + item.task;
    button.setAttribute('aria-label', button.title + ' · ' + item.domain);
    const poster = document.createElement('img');
    poster.src = item.poster;
    poster.alt = '';
    poster.loading = 'lazy';
    const number = document.createElement('span');
    number.textContent = pad(index + 1);
    button.append(poster, number);
    button.addEventListener('click', () => select(index));
    return button;
  }

  function applyFilters(preferred = current, autoplay = true) {
    const pool = samples.filter(s => s.level === level && (!family || s.family === family));
    for (const option of scenePicker.options) {
      option.disabled = !!option.value && !pool.some(s => s.domain === option.value);
      if (option.selected && option.disabled) scenePicker.value = '';
    }
    for (const button of levels) {
      button.setAttribute('aria-pressed', button.dataset.level === level && !family);
    }
    for (const button of root.querySelectorAll('[data-task]')) {
      button.setAttribute('aria-pressed', button.dataset.task === family);
    }
    matches = pool.filter(s => !scenePicker.value || s.domain === scenePicker.value);
    const selected = tasks.filter(t => family ? t.id === family : t.level === level);
    const taskLabel = family ? selected[0].label : '';
    const domain = scenePicker.value || 'total';
    const train = selected.reduce((sum, task) => sum + task[domain][0], 0);
    const test = selected.reduce((sum, task) => sum + task[domain][1], 0);
    totals.textContent = train.toLocaleString('en-US') + ' training pairs · ' + test + ' test questions';
    const heading = document.createElement('strong');
    heading.textContent = taskLabel || 'All ' + level + ' tasks';
    const type = matches.every(item => item.is_still) ? 'still image'
      : matches.every(item => !item.is_still) ? 'video' : 'example';
    count.replaceChildren(heading, matches.length + ' ' + type + (matches.length === 1 ? '' : 's'));
    gallery.replaceChildren(...matches.map(thumbnail));
    select(Math.max(0, matches.indexOf(preferred)), { autoplay, reveal: false });
    galleryEdges();
  }

  // Reveal the selected example on explicit task changes. Leave the reader's
  // position alone on initial load, scene filtering and links from the cover.
  function chooseTask(nextLevel, nextFamily, event) {
    level = nextLevel;
    family = nextFamily;
    applyFilters();
    const end = stage.getBoundingClientRect().bottom;
    const start = filters.getBoundingClientRect().top - header.offsetHeight - 16;
    if (end <= innerHeight - 12 || start <= 0) return;
    if (event.detail === 0) scenePicker.focus({preventScroll:true});
    window.scrollBy({top: start, behavior: reduced.matches ? 'instant' : 'smooth'});
  }

  // Level headings select all tasks in that level. The complete taxonomy stays visible.
  for (const heading of levels) {
    const id = heading.dataset.level;
    const group = document.createElement('div');
    group.className = 'ex-group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', id + ' tasks');
    const all = document.createElement('span');
    all.className = 'ex-view-all';
    all.textContent = 'View all';
    heading.setAttribute('aria-label', 'View all ' + id + ' tasks in ' + heading.lastChild.textContent);
    heading.append(all);
    heading.replaceWith(group);
    group.append(heading);
    heading.addEventListener('click', event => chooseTask(id, '', event));
    for (const task of tasks.filter(task => task.level === id)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.task = task.id;
      button.textContent = task.label;
      button.addEventListener('click', event => chooseTask(id, task.id, event));
      group.append(button);
    }
  }

  scenePicker.addEventListener('change', () => applyFilters());
  find('#sample-prev').addEventListener('click', () => select((matches.indexOf(current) + matches.length - 1) % matches.length));
  find('#sample-next').addEventListener('click', () => select((matches.indexOf(current) + 1) % matches.length));

  window.exploreSample = (basename, autoplay = true) => {
    const item = samples.find(s => s.video === 'assets/videos/' + basename + '.mp4');
    if (!item) return;
    level = item.level;
    family = item.family;
    scenePicker.value = '';
    applyFilters(item, autoplay);
  };
  window.exploreSample(window.SPATIALMIND_DEMOS ? 'kitchen-grater-distance' : 'bicycle-relation', false);
})();
