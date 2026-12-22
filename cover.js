/* Two short excerpts from the original benchmark clips. The complete
   observations and their reference answers are linked in the credit. */
(() => {
  'use strict';
  const get = selector => document.querySelector(selector);
  if (document.documentElement.dataset.cover === 'motion') {
    get('#cover').remove();
    get('#demos').hidden = true;
    get('#nav a[href="#demos"]').href = '#overview';
    return;
  }
  get('.opening').remove();
  const cover = get('#cover');
  const dissolve = cover.hasAttribute('data-dissolve');
  const clips = [...cover.querySelectorAll('video')];
  const buttons = [...cover.querySelectorAll('[data-reel]')];
  const play = get('#cover-play');
  const expand = get('#cover-expand');
  const seek = get('#cover-seek');
  const credit = get('.cover-credit');
  const output = get('#cover-time');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const length = Number(seek.max);
  const seconds = t => '0:' + String(Math.floor(t)).padStart(2,'0');
  let active = 0, raf, visible = false;
  let stopped = reduced.matches || !!navigator.connection?.saveData;
  const full = () => document.fullscreenElement === cover || cover.classList.contains('expanded');

  function load(i, preload = false) {
    const video = clips[i];
    if (preload) video.preload = 'auto';
    if (video.hasAttribute('src')) return;
    video.muted = true;
    video.poster = video.dataset.poster;
    video.src = video.dataset.src;
  }
  function display() {
    const elapsed = Math.min(length, clips[active].currentTime);
    seek.value = elapsed;
    const progress = (100*elapsed/length).toFixed(2) + '%';
    seek.style.setProperty('--fill',progress);
    buttons[active].style.setProperty('--fill',progress);
    const label = seconds(elapsed) + ' / ' + seconds(length);
    if (output.textContent !== label) output.textContent = label;
    const spoken = elapsed.toFixed(1) + ' of ' + length + ' seconds';
    if (seek.getAttribute('aria-valuetext') !== spoken) seek.setAttribute('aria-valuetext',spoken);
  }
  function update() {
    const elapsed = clips[active].currentTime;
    if (elapsed >= length) { select(1 - active); return; }
    if (elapsed > length - 2 && !navigator.connection?.saveData && clips[1 - active].preload !== 'auto') {
      load(1 - active, true);
    }
    display();
    raf = requestAnimationFrame(update);
  }
  function sync() {
    cancelAnimationFrame(raf);
    play.setAttribute('aria-label',(stopped ? 'Play' : 'Pause') + ' featured video');
    play.querySelector('use').setAttribute('href', stopped ? '#play' : '#pause');
    const video = clips[active];
    if (stopped || document.hidden || !visible || get('#viewer').open) {
      video.pause();
      return;
    }
    if (video.currentTime >= length) video.currentTime = 0;
    video.play().catch(error => {
      if (clips[active]===video && error.name!=='AbortError') {
        stopped=true;
        sync();
      }
    });
    raf=requestAnimationFrame(update);
  }
  // Keep the previous image on screen through buffering and rewinding.
  function revealFrame() {
    const video = clips[active];
    if (video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    cover.dataset.dissolve = video.id;
  }
  function select(i) {
    const previous = active;
    clips[active].pause();
    active=i;
    load(active, dissolve && previous !== active && !navigator.connection?.saveData);
    if (clips[i].currentTime !== 0) clips[i].currentTime=0;
    clips.forEach((clip,n) => {
      // Keep the last frame behind the arriving clip during the dissolve.
      clip.classList.toggle('outgoing', !dissolve && !reduced.matches && n === previous && previous !== i);
      clip.classList.toggle('now',n===i);
      clip.setAttribute('aria-hidden', n!==i);
      buttons[n].setAttribute('aria-pressed',n===i);
      buttons[n].style.setProperty('--fill','0%');
    });
    if (dissolve) {
      if (reduced.matches || navigator.connection?.saveData) cover.dataset.dissolve = clips[i].id;
      else revealFrame();
    }
    credit.textContent = (i ? 'Ego-Exo4D' : 'Waymo Open Dataset') + '  ·  SpatialMind-2K';
    credit.dataset.sample = i ? 'basketball' : 'city-driving';
    credit.setAttribute('aria-label', credit.textContent + ', view the full observation and answer');
    display();
    sync();
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
  play.addEventListener('click',()=>{stopped=!stopped; sync()});
  seek.addEventListener('input',()=>{
    stopped=true;
    sync();
    clips[active].preload = 'auto';
    clips[active].currentTime=Math.min(length,seek.valueAsNumber);
    display();
  });
  clips.forEach((video,i) => {
    if (dissolve) {
      video.addEventListener('loadeddata',revealFrame);
      video.addEventListener('seeked',revealFrame);
      video.addEventListener('playing',revealFrame);
    }
    video.addEventListener('transitionend', event => {
      if (i === active && event.propertyName === 'opacity') clips[1 - i].classList.remove('outgoing');
    });
    video.addEventListener('ended',()=>{if (i===active && !stopped) select(1-i)});
    video.addEventListener('seeked',()=>{if (i===active && stopped) display()});
  });
  function fullscreenState() {
    expand.setAttribute('aria-label',full() ? 'Exit fullscreen' : 'Enter fullscreen');
  }
  function leaveFull() {
    if (document.fullscreenElement === cover) document.exitFullscreen();
    cover.classList.remove('expanded');
    fullscreenState();
  }
  expand.addEventListener('click',async () => {
    if (full()) return leaveFull();
    try {
      await cover.requestFullscreen();
    } catch {
      cover.classList.add('expanded');
      fullscreenState();
    }
  });
  credit.addEventListener('click',leaveFull);
  cover.addEventListener('keydown',event=>{
    if(event.key==='Escape' && cover.classList.contains('expanded')) leaveFull();
  });
  document.addEventListener('fullscreenchange',fullscreenState);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',e=>{if(e.matches) {stopped=true;sync()}});
  new MutationObserver(sync).observe(get('#viewer'),{attributes:true,attributeFilter:['open']});
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].intersectionRatio>=.22;
    sync();
  }, {threshold:.22}).observe(cover);
  select(0);
})();
