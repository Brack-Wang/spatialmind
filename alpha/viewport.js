// Only run a section while the reader can see it. Use separate entry and
// exit thresholds so a small scroll near the edge doesn't restart a demo.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = document.querySelector('#viewer');
  const listeners = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const state = listeners.get(entry.target);
      state.visible = entry.intersectionRatio >= (state.visible ? .08 : state.threshold);
      state.sync();
    }
  }, { threshold:[.08, .15, .35], rootMargin:'-56px 0px 0px' });

  function syncAll() {
    for (const state of listeners.values()) state.sync();
  }
  document.addEventListener('visibilitychange', syncAll);
  reduced.addEventListener('change', syncAll);
  new MutationObserver(syncAll).observe(viewer, {attributes:true, attributeFilter:['open']});

  window.observeSection = (element, callback, { motion = true, threshold = .35 } = {}) => {
    const state = {
      visible:false, running:false, threshold,
      sync() {
        const active = state.visible && !document.hidden && !viewer.open && !(motion && reduced.matches);
        if (active === state.running) return;
        state.running = active;
        callback(active);
      }
    };
    listeners.set(element, state);
    observer.observe(element);
  };

  // A scroll pause can resume. A reader's pause or frame selection stays
  // put until they press play or select another clip.
  window.observeVideo = (video, play) => {
    let visible = false, wanted = false, timer;
    function update() {
      clearTimeout(timer);
      if (!visible || !wanted) {
        if (!video.paused && !video.webkitDisplayingFullscreen) video.pause();
      } else if (video.paused) {
        // Avoid loading each video passed during a long navigation jump.
        timer = setTimeout(play, 120);
      }
    }
    window.observeSection(video, active => {
      visible = active;
      update();
    }, {motion:false});

    video.addEventListener('play', () => {
      clearTimeout(timer);
      wanted = true;
    });
    video.addEventListener('pause', () => {
      if (visible && video.paused && !video.ended && video.readyState > 0) wanted = false;
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) { wanted = false; update(); }
    });
    return {
      select(playable, explicit = false) {
        wanted = playable && (explicit || (!reduced.matches && !navigator.connection?.saveData));
        update();
      },
      hold() {
        wanted = false;
        update();
      }
    };
  };
})();
