// Highlight all three questions once, then play the film silently in place.
(() => {
  'use strict';
  const section = document.querySelector('#film');
  const figure = section.querySelector('#teaser');
  const title = section.querySelector('#film-title');
  const screen = section.querySelector('.overview-screen');
  const poster = section.querySelector('.overview-poster');
  const guide = section.querySelector('.overview-guide');
  const levels = [...guide.querySelectorAll('[data-question]')];
  const playButton = section.querySelector('[data-play-film]');
  const backButton = section.querySelector('[data-back-to-figure]');
  const film = section.querySelector('video');
  const chapters = section.querySelector('.overview-chapters');
  const links = [...chapters.querySelectorAll('[data-second]')];
  const authorLink = document.querySelector('#authors a[href="#film"]');
  const sample = document.querySelector('#sample-video');
  film.querySelector('track').src = 'data:text/vtt;charset=utf-8,' +
    encodeURIComponent(document.querySelector('#film-captions').textContent.trim() + '\n');

  // The second question includes both a frame interval and two distances.
  const stepMs = [2400, 2700, 2400];
  let timer;
  let pinned = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reducedMotion.matches) showStep(1);
  function showStep(step) {
    figure.dataset.level = step;
    levels.forEach(button => button.setAttribute('aria-pressed', button.dataset.question === String(step)));
  }
  function pinStep(step) {
    clearTimeout(timer);
    pinned = true;
    showStep(step);
  }
  levels.forEach(button => button.addEventListener('click', () => pinStep(button.dataset.question)));
  // Start the reading time only once the figure and its explanation are in view.
  let screenVisible = false, textVisible = false;
  window.observeSection(screen, visible => {
    screenVisible = visible;
    syncGuide();
  });
  window.observeSection(guide.querySelector('.guide-lines'), visible => {
    textVisible = visible;
    syncGuide();
  });
  function syncGuide() {
    clearTimeout(timer);
    if (pinned || !film.hidden) return;
    if (!screenVisible || !textVisible) {
      if (reducedMotion.matches) showStep(levels.length);
      else if (!screenVisible) showStep(1);
      return;
    }
    function advance(step) {
      showStep(step);
      if (step === 2 && !navigator.connection?.saveData) film.preload = 'metadata';
      timer = setTimeout(() => {
        if (step < levels.length) advance(step + 1);
        else if (!navigator.connection?.saveData) openFilm(true);
      }, stepMs[step - 1]);
    }
    advance(1);
  }

  function setMode(watching) {
    title.children[0].setAttribute('aria-hidden', watching);
    title.children[1].setAttribute('aria-hidden', !watching);
    film.hidden = !watching;
    poster.hidden = watching;
    backButton.setAttribute('aria-hidden', !watching);
    playButton.setAttribute('aria-hidden', watching);
    guide.setAttribute('aria-hidden', watching);
    chapters.setAttribute('aria-hidden', !watching);
  }
  setMode(false);
  chapters.hidden = backButton.hidden = false;

  function showChapter() {
    const current = links.filter(link => +link.dataset.second <= film.currentTime + 0.01).pop();
    links.forEach(link => {
      if (link === current) link.setAttribute('aria-current', 'time');
      else link.removeAttribute('aria-current');
    });
  }
  function play() {
    // Leave native controls available if a browser blocks audio or playback.
    film.play().catch(() => {});
  }
  const playback = window.observeVideo(film, play);
  function openFilm(automatic = false) {
    clearTimeout(timer);
    if (film.hidden) {
      film.muted = automatic;
      setMode(true);
    }
    if (film.ended) film.currentTime = 0;
    showChapter();
    if (!automatic) film.focus({preventScroll:true});
    play();
  }
  function closeFilm() {
    const restoreFocus = figure.contains(document.activeElement);
    playback.hold();
    if (!pinned) pinStep(levels.length);
    setMode(false);
    if (restoreFocus) playButton.focus({preventScroll:true});
  }

  poster.addEventListener('click', () => openFilm());
  playButton.addEventListener('click', () => openFilm());
  authorLink.addEventListener('click', event => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) openFilm();
  });
  backButton.addEventListener('click', closeFilm);
  film.addEventListener('ended', closeFilm);
  film.addEventListener('timeupdate', showChapter);
  links.forEach(link => link.addEventListener('click', () => {
    film.currentTime = +link.dataset.second;
    showChapter();
    play();
  }));
  film.addEventListener('play', () => sample.pause());
  sample.addEventListener('play', () => film.pause());
})();
