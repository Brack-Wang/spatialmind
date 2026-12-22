(() => {
  'use strict';
  // All six homepage edits share a 26-second source timeline. Shorten the
  // preview equally for each, keeping the original observations in the explorer.
  for (const video of document.querySelectorAll('.scene-grid video[src^="assets/demo/"]')) {
    video.defaultPlaybackRate = video.playbackRate = 1.6;
  }
})();

// Appendix H, Figure 11. The rectangles below follow the annotation artwork
// in the paper. All quantities are supervision, never online predictions.
(() => {
  'use strict';
  const view = document.getElementById('chain-view');
  const steps = [...document.querySelectorAll('.progression button')];
  const maps = [...view.querySelectorAll('[data-map]')];
  const source = view.querySelector('.source-frame');
  const split = view.querySelector('#split');
  const box = view.querySelector('.person');
  const frames = {
    10: {stamp: 'Frame 10 · Target', rect: [403.9,153.1,464.7,267.3], note: 'The person with the dark backpack enters from the right.'},
    20: {stamp: 'Frame 20 · Input ends', rect: [379,154.3,440.7,244.8]},
    40: {stamp: 'Frame 40 · +4 s', rect: [325.3,170.3,362.1,229.8], note: 'The held-out frame shows the same person four seconds later.'}
  };
  function updateSplit() {
    view.style.setProperty('--cut', split.value + '%');
    split.setAttribute('aria-valuetext', split.value + '% RGB');
  }
  function step(index) {
    const number = steps[index].dataset.frame;
    const {stamp, rect, note} = frames[number];
    steps.forEach((item,i) => item.setAttribute('aria-pressed', i === index));
    if (view.dataset.frame !== number) {
      source.src = 'assets/study/target-' + number + '.png';
      source.alt = 'The person with the dark backpack at frame ' + number;
      view.dataset.frame = number;
    }
    view.querySelector('#stamp').textContent = stamp;
    const [x1,y1,x2,y2]=rect;
    Object.assign(box.style,{
      left: x1/465*100+'%', top: y1/310*100+'%',
      width:(x2-x1)/465*100+'%', height:(y2-y1)/310*100+'%'
    });
    const compare = number === '20';
    view.querySelector('.layer').hidden = !compare;
    view.querySelector('.map-actions').hidden = !compare;
    const depth = !view.querySelector('#depth-map').hidden;
    view.querySelector('#chain-note').textContent = note ||
      'Drag across the image to compare RGB and ' + (depth?'metric depth':'semantic labels') + ' at the last observed frame.';
  }
  maps.forEach((button,i) => button.addEventListener('click',()=>{
    maps.forEach((item,j)=>item.setAttribute('aria-pressed',j===i));
    view.querySelector('#depth-map').hidden = i !== 0;
    view.querySelector('.key').hidden = i !== 0;
    view.querySelector('#class-map').hidden = i === 0;
    view.querySelector('.key-text').hidden = i === 0;
    if (split.valueAsNumber>90) { split.value=48; updateSplit(); }
    step(steps.findIndex(btn=>btn.getAttribute('aria-pressed')==='true'));
  }));
  const compact = matchMedia('(max-width:760px), (orientation:landscape) and (max-height:611px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const worked = view.closest('.worked');
  steps.forEach((item,i) => {
    const description = document.getElementById(item.getAttribute('aria-controls'));
    description.dataset.value = item.querySelector('b').textContent;
    item.addEventListener('click', () => {
      step(i);
      if (!compact.matches) return;
      const head = document.getElementById('masthead').offsetHeight;
      const top = worked.getBoundingClientRect().top;
      const bottom = description.getBoundingClientRect().bottom;
      if (top < head || bottom > innerHeight - 12) {
        worked.scrollIntoView({block:'start', behavior:reduced.matches ? 'instant' : 'smooth'});
      }
    });
  });
  split.addEventListener('input',updateSplit);
  updateSplit();
  if (!window.observeSection) {
    step(1);
    return;
  }

  // Keep the selected step and the reader's pause state across viewport changes.
  worked.classList.add('chain-demo');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'chain-playback';
  toggle.innerHTML = '<svg class="ico small" aria-hidden="true"><use/></svg><span></span>';
  view.querySelector('.wipe').prepend(toggle);
  const caption = view.querySelector('#chain-note');
  let active = false, paused = false, timer;
  function schedule() {
    clearTimeout(timer);
    if (paused || !active) return;
    timer = setTimeout(() => {
      const index = steps.findIndex(item => item.getAttribute('aria-pressed') === 'true');
      step((index + 1) % steps.length);
      schedule();
    }, 1100);
  }
  function setPaused(value) {
    paused = value;
    const label = paused ? 'Play' : 'Pause';
    toggle.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
    toggle.querySelector('span').textContent = label;
    toggle.setAttribute('aria-label', label + ' training steps');
    caption.setAttribute('aria-live', paused || reduced.matches ? 'polite' : 'off');
    schedule();
  }
  toggle.addEventListener('click', () => setPaused(!paused));
  // Pause before a pointer or keyboard interaction can lose its target.
  function interrupt(event) {
    if (!paused && event.target.closest('.progression button, [data-map], #split')) setPaused(true);
  }
  for (const type of ['pointerdown', 'focusin', 'input', 'click']) {
    worked.addEventListener(type, interrupt, true);
  }
  setPaused(false);
  step(reduced.matches ? 1 : 0);
  window.observeSection(worked, visible => {
    active = visible;
    schedule();
  });
})();

// Figure 1 uses five sampled input frames and one actual future frame.
// Only the clock advances through the withheld interval, at 5 frames per second.
(() => {
  'use strict';
  const section = document.querySelector('#example');
  if (!section) return;
  const strip = section.querySelector('.forecast-demo');
  const observed = [...strip.querySelectorAll('.forecast-input img')];
  const stamp = strip.querySelector('.frame-number');
  const clock = strip.querySelector('.forecast-clock');
  const reveal = strip.querySelector('#show-future');
  const run = section.querySelector('#run-example');
  const caption = section.querySelector('.forecast-conclusion p');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = document.getElementById('viewer');
  const inputs = [1, 8, 16, 24, 34];
  const finalInput = 17, forecastStart = 20, duration = forecastStart + 20;
  const ticks = Array.from({length:20}, () => clock.appendChild(document.createElement('i')));
  let playing = !reduced.matches && !navigator.connection?.saveData;
  let time = playing ? 0 : finalInput;
  let visible = false, timer;

  function render() {
    const done = time === duration;
    const phase = done ? 'measured' : time < finalInput ? 'observe' : 'predict';
    const index = inputs.filter(frame => frame <= 2 * time + 1).length - 1;
    if (observed[index].hidden || !section.dataset.phase) {
      observed.forEach((img, i) => { img.hidden = index !== i; });
      stamp.textContent = 'Frame ' + inputs[index];
    }
    if (section.dataset.phase !== phase) {
      section.dataset.phase = phase;
      reveal.setAttribute('aria-pressed', String(done));
      reveal.setAttribute('aria-label', done ? 'Hide frame 54' : 'Reveal frame 54, withheld from the model');
      reveal.querySelector('img').hidden = !done;
      reveal.querySelector('span').hidden = done;
      caption.textContent = {
        observe:'Watch the white sedan enter the intersection from the left.',
        predict:'Each tick marks one of the 20 frames hidden from SpatialMind.',
        measured:'SpatialMind underestimated the distance by 0.8 m.'
      }[phase];
    }
    ticks.forEach((tick,i) => {
      tick.classList.toggle('past', time > forecastStart + i);
      tick.classList.toggle('head', time === forecastStart + i);
    });
    const label = playing ? 'Pause' : done ? 'Replay' : 'Play';
    if (run.querySelector('span').textContent !== label) {
      run.querySelector('span').textContent = label;
      run.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (!visible || !playing || document.hidden || viewer.open) return;
    timer = setTimeout(() => {
      if (++time === duration) playing = false;
      render();
      schedule();
    }, 200);
  }
  run.addEventListener('click', () => {
    if (time === duration) time = 0;
    playing = !playing;
    render();
    schedule();
  });
  reveal.addEventListener('click', () => {
    time = time === duration ? finalInput : duration;
    playing = false;
    render();
    schedule();
  });
  reduced.addEventListener('change', event => {
    if (event.matches && playing) {
      playing = false;
      time = finalInput;
      render();
      schedule();
    }
  });
  document.addEventListener('visibilitychange', schedule);
  new MutationObserver(schedule).observe(viewer, {attributeFilter:['open']});
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].intersectionRatio >= .5;
    if (visible) strip.querySelectorAll('img[loading="lazy"]').forEach(img => img.loading = 'eager');
    schedule();
  }, {threshold:.5}).observe(strip);
  render();
})();
