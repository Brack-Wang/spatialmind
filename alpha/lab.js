'use strict';
(() => {
  const root = document.getElementById('lab'), data = window.SPATIALMIND_DEMOS;
  if (!root || !data) return;
  const $ = selector => root.querySelector(selector);
  const samples = data.samples;
  const video = $('#lab-video'), box = $('#lab-box'), pane = $('#lab-pane');
  const picker = $('#lab-sample'), seek = $('#lab-seek'), canvas = $('canvas');
  const ctx = canvas.getContext('2d');
  const base = 'spatialmind-demo/';
  const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const record = (title, value) => '<details><summary>' + title + '</summary><pre>' +
    esc(typeof value === 'string' ? value : JSON.stringify(value,null,2)) + '</pre></details>';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let sample, mode, frame, tick, plot;
  const rounded = n => Number(n.toFixed(3));
  const named = key => sample.computation.steps.find(item => item.step === key)?.numbers;
  const questions = {
    L1_motion_state: () => sample.question.split('?')[0] + '?',
    L1_spatial_state: () => 'How far is the person in red shoes from the camera?',
    L2_ego_distance: () => sample.question.split('?')[0] + '?',
    L2_object_distance: () => 'How far did the cyclist travel between 1.0 and 3.4 seconds?',
    L2_relative_motion: () => 'How does the ' + (sample.training_target ? 'silver pickup' : 'dark green car') + ' move relative to the camera?',
    L3_future_distance: () => sample.training_target ? 'How far away will the pedestrian be at frame 40?' : 'How far away will the red grater be in six seconds?',
    L3_future_relation: () => 'Where will the pedestrian in the dark green jacket appear at frame 61?'
  };
  function answer(value) {
    const label = sample.options?.[value] || value;
    if (!sample.options) return label + ' ' + sample.reference.unit;
    return label.replace(/^it moves further away from you$/, 'Moving away').replace(/^come to a stop$/, 'Stop')
      .replace(/^./, c => c.toUpperCase());
  }

  // Each row uses original source frames. Displayed frame numbers start at 1.
  // Preserve the metric aspect ratio of physical paths. Other charts use frame on x.
  function geometry() {
    const n = named('read'), c = named('compute');
    let title, rows, note, time = false, unit = 'm';
    if (n.per_frame_columns) {
      rows = n.per_frame.map(r => [r[0], r[0], r[5]]);
      title = 'Distance to camera'; time = true;
      note = 'The distance increases from ' + rows[0][2] + ' to ' + rows.at(-1)[2] + ' m. The bearing changes by only ' + c.lateral_deg.toFixed(2) + '°.';
    } else if (n.per_frame) {
      rows = n.per_frame.map(r => [r.frame, ...(r.center_world_xyz_m || r.pose_translation_xyz_m).slice(0,2)]);
      title = 'World path · x, y';
      note = 'Divide the distance along the path by elapsed time. ' + c.arithmetic + '.';
    } else if (n.smoothed_ground_track_over_the_named_window_xy_m) {
      rows = n.smoothed_ground_track_over_the_named_window_xy_m.map((r,i) => [n.kernel_at_the_first_named_frame.centre_frame+i,...r]);
      title = 'Smoothed camera path · x, y';
      note = 'The camera moved ' + Math.abs(c.delta_xy_m[0]) + ' m along x and ' + Math.abs(c.delta_xy_m[1]) + ' m along y. The answer is the straight-line distance between the endpoints.';
    } else if (n.per_sample_frame) {
      rows = n.per_sample_frame.map(r => [r.frame,...r.center_world_xyz_as_stored.slice(0,2)]);
      title = 'Cyclist’s path · x, y';
      note = 'Add the lengths of the ' + c.n_legs + ' ground-plane segments between consecutive positions.';
    } else if (n.X_world_clip_xyz_m) {
      rows = n.per_frame_table.map(r => [r.source_frame,r.source_frame,r.frozen_point_range_m]);
      rows.push([sample.source_target,sample.source_target,c.step_3_norm_m]);
      title = 'Distance to the grater'; time = true;
      note = 'A point on the grater stays fixed in the room. As the camera moves, its distance to that point changes from ' + n.range_at_the_anchor_frame_m.toFixed(3) + ' m at frame 36 to ' + c.answer_m + ' m at frame 66.';
    } else if (n.per_frame_table?.rows) {
      rows = n.per_frame_table.rows.map(r => [r[0],r[0],r[10]]);
      title = 'Distance to pedestrian'; time = true;
      note = 'At frame 40, the distance from the optical center to the pedestrian is ' + c.sqrt.toFixed(3) + ' m. The training answer rounds it to one decimal place.';
    } else if (n.raw_operands) {
      rows = [...n.what_the_solver_can_watch_inside_the_served_prefix,...n.the_held_out_truth_frames_41_to_60_sampled]
        .map(r => [r.frame_index,r.frame_index,100*r.x_screen]);
      title = 'Horizontal position'; time = true; unit = '%';
      note = 'At frame 61 the pedestrian projects to ' + rows.at(-1)[2].toFixed(1) + '% of the image width from the left edge, inside the leftmost 40%.';
    } else {
      const [x,,z] = sample.computation.recipe.data.C;
      rows = [[sample.source_start,0,0],[sample.source_start,x,z]];
      title = 'Camera to target · x, z';
      note = 'The plot shows the horizontal and forward axes. The full distance uses all three coordinates. ' + c.arithmetic + '.';
    }
    return {title, rows, note, time, unit};
  }

  function renderPlot() {
    const {rows,title,note,time,unit} = geometry();
    const xs = rows.map(r=>r[1]), ys = rows.map(r=>r[2]);
    const left = Math.min(...xs), bottom = Math.min(...ys);
    const w = Math.max(...xs)-left, h = Math.max(...ys)-bottom;
    const scale = Math.min(414/(w || .001),110/(h || .001));
    const positions = rows.map(([,x,y]) => [250+(x-left-w/2)*(time?410/w:scale),76-(y-bottom-h/2)*(time?106/h:scale)]);
    const future = i => rows[i][0] > sample.source_cutoff;
    let svg = '<path d="M44 23H456 M44 76H456 M44 129H456" stroke="#d5e5ef" stroke-dasharray="4 4"/>';
    if (time) {
      const label = (x,y,v,align='end') => '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" font-size="12" fill="#516879">'+v+'</text>';
      const number = y=> y.toFixed(unit==='%' || y>10 ? 1 : 2);
      svg += label(38,27,number(bottom+h))+label(38,133,number(bottom));
      svg += label(44,147,'Frame '+(left-sample.source_start+1),'start')+label(456,147,'Frame '+(left+w-sample.source_start+1));
      if (sample.media.full) {
        const x = 45+(sample.source_cutoff-left)*410/w;
        svg += '<path d="M'+x+' 13V133" stroke="#b1c9d9" stroke-dasharray="4 3"/>';
        if (x > 130 && x < 370) svg += label(x,147,'Frame '+sample.observed_frames,'middle');
      }
    }
    positions.forEach(([x,y],i) => {
      const color = future(i) ? '#b65720' : '#0072ae';
      if (i && rows[i][0]-rows[i-1][0] <= 3) {
        svg += '<path d="M'+positions[i-1]+' L'+x+','+y+'" fill="none" stroke="'+color+'" stroke-width="2.5"/>';
      }
      svg += '<circle cx="'+x+'" cy="'+y+'" r="3.4" fill="'+color+'"/>';
    });
    pane.innerHTML = '<p>'+esc(note)+'</p><div class="lab-plot-head"><strong>'+esc(title)+'</strong><output></output></div>' +
      '<svg class="lab-plot" viewBox="0 0 500 152" aria-hidden="true">'+svg+'<circle id="lab-dot" r="8" fill="#092b42" stroke="white" stroke-width="3"/></svg>' +
      '<input id="lab-point" type="range" min="0" max="'+(rows.length-1)+'" aria-label="Inspect a recorded point">' +
      '<p class="lab-meta">Select a point to view its frame.'+(rows.some((_,i)=>future(i))?' Orange marks the recorded future.':'')+'</p>' +
      record('Calculation and measurements',named('compute')) + record('Camera and source coordinates',named('read')) +
      record('Original expression and inputs',sample.computation.recipe);
    plot = {rows,time,unit};
    const choose = i => { jump(rows[i][0] - sample.source_start + 1); mark(i); };
    $('#lab-point').oninput = e => choose(+e.target.value);
    $('.lab-plot').onclick = e => {
      const b = $('.lab-plot').getBoundingClientRect();
      const dist = ([x,y]) => Math.hypot((e.clientX-b.left)*500/b.width-x,(e.clientY-b.top)*152/b.height-y);
      choose(positions.reduce((best,p,i)=>dist(p)<dist(positions[best])?i:best,0));
    };
    follow();
  }

  function mark(i) {
    const [f,x,y] = plot.rows[i], dot = $('#lab-dot'), point = $('.lab-plot').querySelectorAll('circle')[i];
    dot.setAttribute('cx',point.getAttribute('cx'));
    dot.setAttribute('cy',point.getAttribute('cy'));
    $('#lab-point').value = i;
    const text = 'Frame '+(f-sample.source_start+1)+' · '+(plot.time ? rounded(y) : '('+rounded(x)+', '+rounded(y)+')')+' '+plot.unit;
    $('#lab-point').setAttribute('aria-valuetext',text);
    $('#lab-pane output').textContent = text;
  }
  function follow() {
    if (!plot) return;
    const i = plot.rows.findIndex(r=>r[0]===frame+sample.source_start-1);
    if (i >= 0) return mark(sample.target_frame===1 ? 1 : i);
    $('#lab-dot').setAttribute('cx','-20');
    $('#lab-point').value = Math.max(0,plot.rows.findLastIndex(r=>r[0]<frame+sample.source_start-1));
    $('#lab-point').removeAttribute('aria-valuetext');
    $('#lab-pane output').textContent = 'Frame '+frame+' · No measurement';
  }

  function renderPane() {
    plot = null;
    root.querySelectorAll('[data-study]').forEach(b => {
      b.hidden = b.dataset.study === 'model' && !sample.prediction.raw_output;
      b.setAttribute('aria-pressed',b.dataset.study===mode);
    });
    if (mode === 'reference') return renderPlot();
    const model = mode === 'model';
    const target = sample.training_target || data.training.find(t => t.Task.startsWith(sample.domain+'/'+sample.level));
    const text = model ? sample.prediction.raw_output : target.chain_text;
    const stages = [...text.matchAll(/<(GROUND|CURRENT|DYNAMICS|FUTURE|ANSWER)>\s*([\s\S]*?)\s*<\/\1>/g)];
    const caption = model ? 'Archived SpatialMind output · Qwen3.5-9B · Step 4,400' :
      sample.training_target ? 'Training supervision for this example' : 'Separate '+sample.level+' training example';
    const intro = model ? (sample.observed_frames === 1
      ? 'The question refers to a single observed image.'
      : 'The model received the question and eight observed RGB frames.') :
      sample.training_target ? 'This paper example comes from the training split.' : target.Question.split('?')[0]+'?';
    pane.innerHTML = '<strong>'+caption+'</strong><p>'+esc(intro)+'</p><div class="lab-stages"></div><pre></pre>' +
      (model?'':'<p class="lab-meta">Training ID · '+esc(target.ID)+'</p>') +
      record(model?'Full model response':'Full training chain',text) +
      (model?sample.comparisons.map(c=>record(esc(c.model),c.raw_output)).join(''):'');
    for (const [,name,body] of stages) {
      const b = document.createElement('button');
      b.type='button'; b.textContent = name[0]+name.slice(1).toLowerCase();
      b.onclick = () => {
        pane.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===b));
        pane.querySelector('pre').textContent = body;
      };
      $('.lab-stages').append(b);
    }
    if (stages.length) $('.lab-stages button').click();
    else pane.querySelector('pre').textContent = text;
  }

  function paint(f) {
    frame = Math.max(1,Math.min(f,sample.target_frame));
    seek.value = frame;
    $('#lab-frame').textContent = frame+' / '+sample.target_frame;
    $('#lab-phase').textContent = frame > sample.observed_frames ? 'Recorded future' : 'Observation';
    $('#lab-future').textContent = frame > sample.observed_frames ? 'Replay observation' : 'Play future';
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const o = sample.overlay, i = o?.source_frame_indices.indexOf(frame+sample.source_start-1);
    for (const e of Object.values(o?.entities || {})) {
      if (!box.checked || !e.box_valid?.[i]) continue;
      const [x,y,x2,y2] = e.boxes_xyxy_norm[i];
      ctx.lineWidth=4; ctx.strokeStyle='#ffde59';
      ctx.strokeRect(x*canvas.width,y*canvas.height,(x2-x)*canvas.width,(y2-y)*canvas.height);
    }
    follow();
  }
  function jump(f) {
    playback.hold();
    video.preload='auto';
    video.currentTime = (f-1)/sample.fps + .001;
    paint(f);
  }
  function refresh() {
    const f = Math.min(sample.target_frame,1+Math.floor(video.currentTime*sample.fps+1e-6));
    if (f !== frame) paint(f);
  }
  function animate() {
    refresh();
    if (!video.paused) tick = requestAnimationFrame(animate);
  }
  function play() {
    video.play().catch(() => { if (video.paused) $('#lab-play').textContent='Play'; });
  }
  video.onplay = () => { $('#lab-play').textContent='Pause'; cancelAnimationFrame(tick); animate(); };
  video.onpause = () => { $('#lab-play').textContent='Play'; cancelAnimationFrame(tick); };
  video.onseeked = refresh;
  video.onended = refresh;
  video.onclick = $('#lab-play').onclick = () => {
    if (sample.target_frame===1) return;
    if (!video.paused) return video.pause();
    if (frame === sample.target_frame || (!video.readyState && frame === sample.observed_frames)) jump(1);
    play();
  };
  $('#lab-future').onclick = () => { jump(frame > sample.observed_frames ? 1 : sample.observed_frames+1); play(); };
  box.onchange = () => paint(frame);
  seek.oninput = () => jump(+seek.value);
  root.querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>{mode=b.dataset.study;renderPane();});

  const playback = window.observeVideo(video, play);

  // Read the original text to preserve the precision and notation of measurements.
  // The page also bundles the records for local files and offline viewing.
  function sourceRow(label, value, path) {
    const row = document.createElement('details');
    const summary = document.createElement('summary');
    const preview = document.createElement('pre');
    const download = document.createElement('a');
    summary.textContent = label;
    preview.tabIndex = 0;
    preview.setAttribute('aria-label', label + ' JSON');
    download.href = path;
    download.download = '';
    download.textContent = 'Download JSON';
    download.setAttribute('aria-label', 'Download ' + label + ' JSON');
    row.append(summary, preview, download);
    row.addEventListener('toggle', async () => {
      if (!row.open) return;
      if (!preview.hasChildNodes()) {
        if (location.protocol !== 'file:') {
          preview.setAttribute('aria-busy', 'true');
          preview.textContent = 'Loading…';
          try {
            const response = await fetch(path);
            if (!response.ok) throw new Error('Source unavailable');
            const text = await response.text();
            JSON.parse(text);
            preview.textContent = text;
          } catch {
            preview.textContent = JSON.stringify(value, null, 2);
          } finally {
            preview.removeAttribute('aria-busy');
          }
        } else {
          preview.textContent = JSON.stringify(value, null, 2);
        }
      }
      if (!row.open || !row.isConnected) return;
      if (preview.getBoundingClientRect().top > innerHeight - 120) {
        row.scrollIntoView({block:'nearest', behavior:reduced.matches ? 'instant' : 'smooth'});
      }
    });
    return row;
  }

  function renderSources(s, folder) {
    const {id, question, options, family, domain} = s;
    $('#lab-files').replaceChildren(
      sourceRow('Reference calculation', s.computation, folder + 'computation.json'),
      sourceRow('Question record', {id, question, options, family, domain}, folder + 'question.json'),
      s.training_target
        ? sourceRow('Training PSC', s.training_target, folder + 'psc_target.json')
        : sourceRow('Archived prediction', s.prediction, folder + 'psc_prediction.json'),
      sourceRow('Six training chains', {
        kind:'training_supervision', not_benchmark_predictions:true, examples:data.training
      }, base + 'training-psc.json')
    );
  }

  function choose(s) {
    sample = s;
    picker.value = s.id;
    picker.title = s.title;
    mode = 'reference';
    plot = null;
    const media = s.media.full || s.media.observed, folder = base+'samples/'+s.id+'/';
    $('#lab-count').textContent = (samples.indexOf(s)+1)+' / '+samples.length;
    $('#lab-question').textContent = questions[s.family]();
    $('#lab-kind').textContent = s.training_target ? 'Training target' : 'Model prediction';
    $('#lab-pred').textContent = answer(s.training_target?.Answer ?? s.prediction.answer);
    $('#lab-actual').textContent = answer(s.reference.value);
    $('#lab-original').textContent = s.question;
    $('#paper-pickup').hidden = s.id !== 'L2RM-2bfe6449d7c7e1';
    $('#paper-pedestrian').hidden = s.id !== 'L3FD-c78065b331bfa5';
    $('#lab-source').textContent = (s.domain==='waymo'?'Waymo Open Dataset':'Ego-Exo4D')+' · '+s.id+' · '+(s.observed_frames===1?'Single image':s.observed_frames+' observed frames · '+s.fps+' fps');
    $('#lab-notes').open = false;
    renderSources(s, folder);
    video.pause();
    cancelAnimationFrame(tick);
    video.preload='none';
    video.poster = folder+'frames/first.jpg';
    video.src = base+media.path;
    video.setAttribute('aria-label',s.title);
    canvas.width=media.width; canvas.height=media.height;
    $('.lab-screen').style.aspectRatio=media.width+'/'+media.height;
    $('.lab-controls').hidden = s.target_frame===1;
    $('#lab-future').hidden = !s.media.full;
    seek.max=s.target_frame;
    box.parentElement.hidden=!Object.keys(s.overlay?.entities||{}).length;
    box.nextElementSibling.textContent = s.domain==='waymo'?'Waymo projected boxes':'SAM3 pseudo-label boxes';
    paint(1);
    renderPane();
    playback.select(s.target_frame > 1);
  }
  // Short labels fit the phone picker. Keep the original titles on the videos.
  const sceneNames = {
    'L1MS-E-3551a0b62da65d': 'Car speed',
    'L1SS-d87ee47f7910be': 'Red shoes',
    'l2ed_uniandes_bouldering_034_30_002_036': 'Wall climb',
    'l2ed_iiith_soccer_060_4_008_030': 'Soccer drill',
    'L2OD-45f2faf3783349': 'Cyclist’s path',
    'L2RM-6f5b3ac41030c9': 'Green car',
    'L3_future_distance__indiana_cooking_23_3__s66__e35__h30': 'Kitchen grater',
    'L3FR-4ef859b32bddb6': 'Crosswalk',
    'L2RM-2bfe6449d7c7e1': 'Silver pickup',
    'L3FD-c78065b331bfa5': 'Pedestrian'
  };
  const benchmark = document.createElement('optgroup');
  const paper = document.createElement('optgroup');
  benchmark.label = 'Benchmark examples';
  paper.label = 'Training examples from the paper';
  for (const s of samples) {
    const group = s.training_target ? paper : benchmark;
    group.append(new Option(s.level+' · '+(sceneNames[s.id] || s.title),s.id));
  }
  picker.append(benchmark, paper);
  picker.onchange = () => choose(samples.find(s=>s.id===picker.value));
  const step = k => choose(samples[(samples.indexOf(sample)+k+samples.length)%samples.length]);
  $('#lab-prev').onclick = () => step(-1);
  $('#lab-next').onclick = () => step(1);
  window.openStudy = id => {
    const s = samples.find(s=>s.id===id);
    if (!s) return false;
    root.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    choose(s);
    return true;
  };
  choose(samples.find(s=>s.id.includes('indiana_cooking')) || samples[0]);
})();
