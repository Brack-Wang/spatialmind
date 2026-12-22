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
  const credit = get('.cover-credit');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const length = 8; // Seconds per featured scene.
  let active = 0, raf, visible = false;
  let stopped = reduced.matches || !!navigator.connection?.saveData;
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
    buttons[active].style.setProperty('--fill', (100 * elapsed / length).toFixed(2) + '%');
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
    buttons[active].title = stopped ? 'Play this scene' : 'Pause this scene';
    buttons[active].setAttribute('aria-description', buttons[active].title);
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
      if (n !== i) {
        buttons[n].removeAttribute('title');
        buttons[n].removeAttribute('aria-description');
      }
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
  // The active scene doubles as a keyboard-accessible pause/resume button.
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    if (i !== active) return select(i);
    stopped = !stopped;
    sync();
  }));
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
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',e=>{if(e.matches) {stopped=true;sync()}});
  new MutationObserver(sync).observe(get('#viewer'),{attributes:true,attributeFilter:['open']});
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].intersectionRatio>=.22;
    sync();
  }, {threshold:.22}).observe(cover);
  select(0);
})();
