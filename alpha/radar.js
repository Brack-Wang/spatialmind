(() => {
  'use strict';
  const figure = document.querySelector('#radar');
  const rows = window.SPATIALMIND_RESULTS;
  const tasks = window.SPATIALMIND_TASKS;
  if (!figure || !rows?.length || tasks?.length !== 8) return;
  const byName = new Map(rows.map(row => [row[0], row]));
  const ours = byName.get('SpatialMind');
  const baseline = byName.get('Qwen3-VL-8B + SFT');
  const references = [
    ['Qwen3-VL-8B', '#2b997d'], ['Cosmos3-8B', '#e87a57'],
    ['4D-RGPT-8B', '#9c70c5'], ['SpatialReasoner-7B', '#75889a']
  ];
  const $ = id => figure.querySelector('#radar-' + id);
  const plot = $('plot'), task = $('task'), model = $('model');
  const axes = [
    [228,14,'Motion state'], [381,84,'Spatial','state'],
    [425,180,'Ego','distance'], [381,277,'Object','distance'],
    [228,346,'Relative motion'], [75,277,'Future','direction'],
    [31,180,'Future','distance'], [75,84,'Future','relation']
  ];

  // One radius is SpatialMind's score on this axis. A higher raw score
  // extends beyond the ring, including GPT-6-Astra on relative motion.
  const radius = 119;
  const point = (i, r) => {
    const a = i * Math.PI / 4;
    return [228 + Math.sin(a) * r, 180 - Math.cos(a) * r];
  };
  const distance = (row, i) => radius * row[i + 2] / ours[i + 2];
  function svg(parent, tag, attributes, text) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key,value] of Object.entries(attributes)) el.setAttribute(key, value);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }

  for (let n=1; n<=5; n++) {
    svg(plot,'circle',{class:'radar-grid',cx:228,cy:180,r:radius*n/5});
  }
  const axesGroup = svg(plot,'g',{class:'radar-axes'});
  const series = svg(plot,'g',{'pointer-events':'none',class:'radar-traces'});
  const values = svg(plot,'g',{'pointer-events':'none',class:'radar-values'});
  const labels = axes.map(([x,y,first,second],i) => {
    task.add(new Option(tasks[i].label, tasks[i].id));
    const axis = svg(axesGroup, 'g', {class:'axis'});
    const [x2,y2] = point(i,radius);
    svg(axis, 'line', {x1:228,y1:180,x2,y2});
    // The whole spoke and the label are clickable, including the numeric label.
    svg(axis,'line',{class:'radar-hit',x1:228,y1:180,x2:x,y2:y});
    svg(axis,'rect',{x:x-42,y:y-20,width:84,height:40,fill:'transparent'});
    svg(axis, 'text', {x,y:y+(second ? -3 : 5)}, first);
    if (second) svg(axis, 'text', {x,y:y+14}, second);
    axis.addEventListener('click', () => { task.selectedIndex = i; inspect(); });
    return axis;
  });
  rows.filter(row => row !== ours).sort((a,b) => b[1]-a[1]).forEach(([name]) => {
    model.add(new Option(name, name));
  });
  model.value = baseline[0];
  task.value = 'L3_future_direction';

  function draw(row, type, color) {
    const group = svg(series,'g',{class:'radar-series radar-'+type, 'data-model':row[0]});
    if (color) group.style.color = color;
    const points = axes.map((_,i) => point(i,distance(row,i)));
    svg(group,'polygon',{points:points.join(' ')});
    if (type==='reference') return;
    points.forEach(([x,y]) => {
      if (row === ours) svg(group,'circle',{cx:x,cy:y,r:3.4});
      else svg(group,'rect',{x:x-2.5,y:y-2.5,width:5,height:5});
    });
  }
  function inspect(announce = true) {
    const i = task.selectedIndex, item = tasks[i], other = byName.get(model.value);
    labels.forEach((label,j) => label.classList.toggle('active', j === i));
    $('metric').textContent = item.metric + ' (%)';
    $('value').textContent = ours[i+2].toFixed(2);
    $('base').textContent = other[i+2].toFixed(2);
    if (announce) figure.querySelector('.radar-sr').textContent =
      item.label + ', ' + item.metric + '. SpatialMind ' + $('value').textContent + '%, ' +
      other[0] + ' ' + $('base').textContent + '%.';
  }

  // Preserve the four additional traces in Figure 1b. When a reader selects
  // one for comparison, the fine-tuned baseline takes its place in the legend.
  const keys = references.map(() => {
    const key = document.createElement('button');
    key.type = 'button';
    key.addEventListener('click', () => {
      model.value = key.textContent;
      compare();
    });
    $('legend').append(key);
    return key;
  });
  function compare() {
    const other = byName.get(model.value);
    series.replaceChildren();
    values.replaceChildren();
    draw(ours, 'ours');
    references.forEach(([name,color],i) => {
      const reference = name === other[0] ? baseline : byName.get(name);
      draw(reference,'reference',color);
      keys[i].style.setProperty('--trace',color);
      keys[i].textContent = reference[0];
      keys[i].title = 'Compare with '+reference[0];
    });
    draw(other, 'other');
    axes.forEach((_,i) => {
      const isSide = i===2 || i===6;
      const extent = Math.max(radius, distance(other,i));
      const [x,y] = point(i, extent + (isSide ? 25 : i%2 ? 22 : 15));
      svg(values,'text',{x,y:y+4,class:'radar-ours'},ours[i+2].toFixed(2));
      // Figure 1b annotates our two main series. For other comparisons the
      // exact scores stay below the graph, clear of the four inner traces.
      if (other === baseline) {
        const [a,b] = point(i, distance(other,i) - (isSide ? 20 : 12));
        svg(values,'text',{x:a,y:b+4,class:'radar-other'},other[i+2].toFixed(2));
      }
    });
    $('desc').textContent = 'Each axis uses the SpatialMind score as its outer ring. The gold line shows '+
      other[0]+'. The other four models are '+keys.map(k=>k.textContent).join(', ')+
      '. Use the arrow keys or select a task below to compare the original scores.';
    inspect();
  }
  plot.setAttribute('tabindex', '0');
  plot.addEventListener('keydown', event => {
    const step = {ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];
    if (!step) return;
    event.preventDefault();
    task.selectedIndex = (task.selectedIndex + step + tasks.length) % tasks.length;
    inspect();
  });
  model.addEventListener('change', compare);
  task.addEventListener('change', () => inspect());
  compare();
  figure.querySelector('.radar-panel').hidden = false;

  // Tour each axis once, starting with the three prediction tasks. Keep
  // the comparison model fixed and yield as soon as the reader interacts.
  const start = task.selectedIndex;
  let timer, manual = false;
  function takeControl() {
    manual = true;
    clearInterval(timer);
  }
  for (const event of ['focusin', 'pointerdown', 'change', 'keydown', 'click']) {
    figure.addEventListener(event, takeControl, true);
  }
  window.observeSection(plot, active => {
    clearInterval(timer);
    plot.classList.toggle('in-view', active);
    if (!active || manual) return;
    task.selectedIndex = start;
    inspect(false);
    timer = setInterval(() => {
      task.selectedIndex = (task.selectedIndex + 1) % tasks.length;
      inspect(false);
      if (task.selectedIndex === start) clearInterval(timer);
    }, 2400);
  });
})();
