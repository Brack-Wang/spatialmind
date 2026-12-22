'use strict';

// The observation and the recorded continuation use separate video elements.
// Seeking or buffering an observation can never reveal a later frame.
window.createRecordedPlayer = function(viewer) {
  const root = document.querySelector('.demo');
  const find = s => root.querySelector(s);
  const all = s => Array.from(root.querySelectorAll(s));
  const sets = all('.scene-grid'), steps = all('.phase'), dots = all('.pager button');
  const motion = find('#motion'), seek = find('#demo-seek'), slides = find('.slides');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const studies = new Map(window.SPATIALMIND_DEMOS.samples.map(s => [s.id, s]));
  const observationTime = 5.5;
  const futureRate = 1.5;
  // Display reference brackets only on annotated stills. Never draw a track
  // through the occlusion or give a future position away before comparison.
  function targetCorners(panel, box, phase, alignment) {
    const source = studies.get(panel.dataset.case);
    const {width, height} = source.media.observed;
    const [left, top, right, bottom] = box.map((n,i) => n * (i%2 ? height : width));
    const d = Math.min(18, (right - left) / 3);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class','target-corners '+phase);
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox', '0 0 '+width+' '+height);
    svg.setAttribute('preserveAspectRatio',alignment+' slice');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', [
      'M'+(left+d)+' '+top+'h-'+d+'v'+d, 'M'+(right-d)+' '+top+'h'+d+'v'+d,
      'M'+(right-d)+' '+bottom+'h'+d+'v-'+d, 'M'+(left+d)+' '+bottom+'h-'+d+'v-'+d
    ].join(' '));
    svg.append(path);
    panel.querySelector('.screen').append(svg);
  }

  const rows = sets.map(el => {
    const observed = [...el.querySelectorAll('.observed')];
    const recording = el.querySelector('.recorded');
    const future = el.querySelector('.future-case');
    const study = studies.get(future.dataset.case);
    const still = el.querySelector('.still-case');
    if (still) {
      const source = studies.get(still.dataset.case);
      targetCorners(still, source.overlay.entities.e0.boxes_xyxy_norm[0], 'single', 'xMaxYMid');
    }
    if (future.classList.contains('crossing-case')) {
      const target = study.overlay.entities.e0;
      const read = study.computation.steps.find(step => step.step === 'read').numbers;
      const last = read.the_held_out_truth_frames_41_to_60_sampled.at(-1);
      const {width, height} = target.label_space;
      targetCorners(future, target.boxes_xyxy_norm.at(-1), 'cutoff', 'xMinYMid');
      targetCorners(future, last.box2d.map((n,i) => n / (i%2 ? height : width)), 'final', 'xMinYMid');
    }
    for (const clip of observed) {
      const sample = studies.get(clip.closest('article').dataset.case);
      clip.defaultPlaybackRate = clip.playbackRate = sample.media.observed.duration / observationTime;
    }
    recording.defaultPlaybackRate = recording.playbackRate = futureRate;
    return {el, observed, input:future.querySelector('.observed'), recording, study, clock:el.querySelector('.recording-time'),
      // Each chapter gets an equal share of the scrubber, regardless of duration.
      durations:[observationTime, 2.5, study.horizon_seconds / futureRate, 3.6]};
  });
  const clips = all('video');
  clips.forEach(clip => { clip.muted = true; });
  // A shared demo link may open the crosswalk set directly.
  let current = new URLSearchParams(location.search).get('set') === '2' ? 1 : 0;
  let phase = 0, elapsed = 0, raf, previous, switching = false;
  sets.forEach((el,i) => {
    el.hidden = el.inert = i !== current;
    dots[i].setAttribute('aria-current', i === current);
  });
  let visible = false, paused = reduced.matches || !!navigator.connection?.saveData;
  const row = () => rows[current];
  const duration = () => row().durations[phase];
  const active = () => phase === 0 ? row().observed : phase === 2 ? [row().recording] : [];
  const running = () => visible && !paused && !document.hidden && !viewer.open;
  const hints = [
    ['Watch the red grater on the left of the kitchen counter.', 'The model predicts 0.772 m. The next six seconds were hidden from it.',
      'Kitchen · Frames 37–66 at 1.5× speed.', 'The grater was 3.1 cm closer than SpatialMind predicted.'],
    ['Follow the person in a green jacket crossing in front of the yellow car.', 'SpatialMind predicts the pedestrian will be ahead and to the left.',
      'Crosswalk · Frames 42–61 at 1.5× speed.', 'The pedestrian reappears on the left after the pickup passes.']
  ];

  function draw() {
    const part = elapsed / duration();
    seek.value = Math.round(250 * (phase + part));
    seek.style.setProperty('--progress', seek.valueAsNumber / 10 + '%');
    seek.setAttribute('aria-valuetext', steps[phase].textContent + ' · ' + Math.round(100*part) + '%');
    const {clock, study} = row();
    if (phase >= 2) {
      const t = phase === 3 ? study.horizon_seconds : Math.min(study.horizon_seconds, (Math.floor(elapsed*futureRate*study.fps)+1)/study.fps);
      const text = '+' + t.toFixed(1) + ' s';
      if (clock.textContent !== text) clock.textContent = text;
    }
  }

  function position() {
    const {el, observed, input, recording, clock, study} = row();
    root.dataset.phase = el.dataset.phase = steps[phase].dataset.step;
    steps.forEach((b,i) => b.setAttribute('aria-pressed',i === phase));
    find('#demo-insight').textContent = hints[current][phase];
    find('#demo-inspect').dataset.openStudy = study.id;
    const reveal = phase >= 2;
    input.hidden = reveal;
    recording.hidden = clock.hidden = !reveal;
    const move = (clip, seconds) => {
      // On a paused first visit, seeking alone does not start a preload=none resource.
      clip.preload = 'auto';
      if (!clip.readyState || Math.abs(clip.currentTime-seconds) > .012) clip.currentTime=seconds;
    };
    for (const clip of observed) {
      const sample = studies.get(clip.closest('article').dataset.case);
      const length = sample.observed_frames / sample.fps;
      move(clip, phase === 0 ? elapsed*clip.playbackRate : length - .04);
    }
    if (reveal || recording.readyState) {
      move(recording, phase === 3 ? study.horizon_seconds - .04 : phase === 2 ? elapsed * futureRate : 0);
    }
    if (phase === 1) recording.preload='auto';
    if (phase === 3 && !navigator.connection?.saveData) {
      for (const clip of rows[1-current].observed) clip.preload = 'auto';
    }
    draw();
  }

  function advance(now) {
    if (!running()) return;
    const playing = active();
    // A media clock keeps both reveal and comparison tied to decoded footage.
    if (playing.length) {
      const first = playing[0];
      elapsed = first.ended ? duration() : Math.min(duration(), first.currentTime / first.playbackRate);
      for (const v of playing.slice(1)) {
        if (!v.seeking && v.readyState >= 2 && Math.abs(v.currentTime / v.playbackRate - elapsed) > .14) {
          v.currentTime = Math.min(v.duration - .02, elapsed * v.playbackRate);
        }
      }
    } else {
      elapsed += Math.min(.15, (now - previous) / 1000);
    }
    previous = now;
    if (elapsed >= duration()) {
      if (phase === 3) switchSet(1);
      else jump(phase+1,0);
      return;
    }
    draw();
    raf = requestAnimationFrame(advance);
  }

  function sync() {
    cancelAnimationFrame(raf);
    motion.title = paused ? 'Play examples' : 'Pause examples';
    motion.setAttribute('aria-label', motion.title);
    motion.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
    const playing = running() ? active() : [];
    for (const clip of clips) {
      if (!playing.includes(clip)) { clip.pause(); continue; }
      clip.play().catch(e => {
        if (e.name !== 'AbortError' && running() && active().includes(clip)) {
          paused = true;
          sync();
        }
      });
    }
    if (running()) {
      previous = performance.now();
      raf = requestAnimationFrame(advance);
    }
  }

  function jump(index, fraction) {
    phase = index;
    elapsed = fraction * duration();
    position();
    sync();
  }

  function switchSet(direction) {
    if (switching) return;
    const outgoing = row().el;
    current = (current + direction + rows.length) % rows.length;
    const incoming = row().el;
    dots.forEach((btn,i) => btn.setAttribute('aria-current',i===current));
    if (outgoing.contains(document.activeElement)) slides.focus({preventScroll:true});
    outgoing.inert = true;
    outgoing.classList.add('departing');
    incoming.hidden = incoming.inert = false;
    incoming.classList.add('arriving');
    jump(0,0);
    const finish = () => {
      outgoing.hidden = true;
      incoming.classList.remove('arriving');
      outgoing.classList.remove('departing');
      switching = false;
    };
    if (reduced.matches || !incoming.animate) return finish();
    switching = true;
    const options = {duration:620,easing:'cubic-bezier(.55,0,.18,1)'};
    const offset = x => ({transform:'translateX(' + 103*x + '%)'});
    outgoing.animate([offset(0),offset(-direction)],options);
    incoming.animate([offset(direction),offset(0)],options).finished.then(finish,finish);
  }

  const toggle = () => {
    paused = !paused;
    if (!paused && elapsed >= duration()) jump(0,0);
    else sync();
  };
  motion.addEventListener('click',toggle);
  steps.forEach((b,i) => b.addEventListener('click', () => {
    jump(i,0);
  }));
  seek.addEventListener('input', () => {
    const stage = seek.valueAsNumber / 250, index = Math.min(3,Math.floor(stage));
    paused = true;
    jump(index, stage - index);
  });
  dots.forEach((btn,i) => btn.addEventListener('click', () => { if (current!==i) switchSet(i-current); }));
  find('#next-set').addEventListener('click',()=>switchSet(1));
  find('#prev-set').addEventListener('click',()=>switchSet(-1));
  root.addEventListener('keydown',event => {
    if (event.target===seek || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      switchSet(event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.target===slides && event.key===' ') {
      event.preventDefault();
      toggle();
    }
  });
  let point;
  slides.addEventListener('touchstart',e => {point=e.touches.length===1 ? e.touches[0] : null;},{passive:true});
  slides.addEventListener('touchend',e => {
    if (!point) return;
    const dx=e.changedTouches[0].clientX-point.clientX, dy=e.changedTouches[0].clientY-point.clientY;
    point=null;
    if (Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(dy)) switchSet(dx<0 ? 1 : -1);
  },{passive:true});
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .2;
    sync();
  },{threshold:[0,.2]}).observe(root);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',e => { if (e.matches) { paused=true; sync(); } });
  document.addEventListener('click',e => {
    const link=e.target.closest('[data-open-study]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || !window.openStudy) return;
    if (window.openStudy(link.dataset.openStudy)) {
      e.preventDefault();
      if (location.hash !== '#lab') history.pushState(null,'','#lab');
    }
  });
  // Do not preload either recording while the cover is playing.
  find('#demo-insight').textContent=hints[current][0];
  find('#demo-inspect').dataset.openStudy=row().study.id;
  sync();
  return sync;
};
