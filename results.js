'use strict';

(() => {
  // SpatialMind, Table 1. Overall and eight task scores are as reported.
  const rows = [
    ['GPT-5.6 Luna', 22.60, 20.28, 14.34, 12.59, 25.87, 44.76, 27.27, 14.04, 25.61],
    ['Claude Sonnet 5', 27.80, 16.43, 23.08, 9.79, 26.57, 49.30, 30.07, 23.51, 44.21],
    ['Gemini 3.8 Flash', 30.19, 21.62, 18.66, 19.39, 49.65, 52.85, 20.28, 41.34, 22.91],
    ['GPT-6-Astra (medium)', 39.00, 38.46, 13.99, 19.58, 51.75, 73.78, 39.86, 29.12, 52.28],
    ['Qwen2.5-VL-3B', 14.40, 5.95, 5.25, 10.85, 2.80, 32.20, 28.70, 17.85, 13.00],
    ['Qwen3.5-9B', 10.30, 10.85, 9.45, 5.60, 13.30, 9.45, 4.20, 20.35, 8.05],
    ['LLaVA-NeXT-7B', 14.40, 5.25, 6.65, 5.95, 7.00, 30.10, 31.50, 15.05, 18.60],
    ['Qwen2.5-VL-7B', 17.60, 3.85, 17.15, 2.45, 30.80, 33.60, 25.90, 10.15, 27.70],
    ['Cosmos3-8B', 18.95, 5.60, 2.40, 9.80, 32.90, 35.30, 32.20, 3.90, 43.20],
    ['Qwen3-VL-8B', 20.20, 3.15, 13.30, 7.35, 23.10, 38.50, 24.50, 21.00, 34.70],
    ['SR-3D-8B', 9.60, 2.45, 6.30, 12.60, 2.10, 24.85, 14.70, 8.75, 3.50],
    ['SpatialRGPT-8B', 9.70, 6.65, 5.25, 5.25, 2.80, 17.85, 34.30, 3.85, 10.20],
    ['SpatialBot-3B', 11.80, 2.80, 7.70, 1.05, 34.30, 23.45, 28.70, 2.80, 13.00],
    ['VLM-3R-7B', 14.00, 7.90, 1.05, 4.20, 7.70, 31.50, 29.40, 2.45, 32.65],
    ['SpaceR-7B', 14.70, 5.60, 14.70, 5.25, 14.70, 33.25, 21.70, 3.50, 22.45],
    ['ViLaSR-7B', 14.80, 7.70, 9.10, 7.00, 7.00, 32.20, 16.80, 6.00, 30.15],
    ['SR-ReaL-8B', 14.90, 5.95, 11.55, 11.90, 8.40, 31.50, 32.20, 7.05, 16.15],
    ['4D-RGPT-8B', 15.40, 3.50, 11.90, 12.95, 7.00, 33.95, 27.30, 12.25, 16.15],
    ['SpatialReasoner-7B', 15.80, 7.20, 7.70, 5.60, 12.60, 33.25, 30.10, 8.40, 27.00],
    ['Qwen3-VL-8B + SFT', 45.70, 36.02, 57.34, 23.77, 37.06, 56.99, 57.34, 40.64, 57.89],
    ['SpatialMind', 52.65, 38.32, 65.46, 30.15, 52.34, 68.42, 65.13, 42.89, 64.48]
  ];
  window.SPATIALMIND_RESULTS = rows;
  const tasks = window.SPATIALMIND_TASKS;
  const baseline = rows.find(row => row[0] === 'Qwen3-VL-8B + SFT');
  const ours = rows.find(row => row[0] === 'SpatialMind');
  const body = document.querySelector('#tasks tbody');
  const chart = document.getElementById('chart');
  const score = document.getElementById('score');
  const views = document.querySelectorAll('[data-view]');

  tasks.forEach(({level, label, metric}, i) => {
    score.add(new Option(label + ' · ' + metric));
    const before = baseline[2 + i], after = ours[2 + i];
    const tr = body.insertRow();
    tr.insertCell().innerHTML = '<span>' + level + '</span>' + label;
    for (const text of [metric, before.toFixed(2), after.toFixed(2), '+' + (after - before).toFixed(2)]) {
      tr.insertCell().textContent = text;
    }
  });

  // Use the same table values for the comparison and the task breakdown.
  const futureBars = document.getElementById('future-bars');
  tasks.forEach(({level, label, metric, total}, i) => {
    if (level !== 'L3') return;
    const group = document.createElement('div');
    const heading = document.createElement('h4');
    const gain = document.createElement('strong');
    heading.textContent = label;
    gain.textContent = '+' + (ours[i + 2] - baseline[i + 2]).toFixed(2) + ' pts';
    group.append(heading, gain);
    for (const model of [baseline, ours]) {
      const value = model[i + 2].toFixed(2);
      const row = document.createElement('div');
      row.className = 'pair ' + (model === ours ? 'ours' : 'baseline');
      row.innerHTML = '<div class="bar-track"><i></i></div><b></b>';
      row.style.setProperty('--value', value + '%');
      row.lastChild.textContent = value;
      row.setAttribute('aria-label', model[0] + ', ' + metric + ' ' + value + '%');
      group.append(row);
    }
    const caption = document.createElement('span');
    caption.textContent = total[1] + ' questions · ' + metric + ' (%)';
    group.append(caption);
    futureBars.append(group);
  });

  // Start the bars when the chart enters the viewport, also after a tab
  // change. Ranking changes insert new bars and restart their animation.
  for (const bars of [futureBars, chart]) {
    const reveal = active => bars.classList.toggle('in-view', active);
    if (window.observeSection) window.observeSection(bars, reveal, {threshold:.15});
    else new IntersectionObserver(([entry]) => reveal(entry.isIntersecting)).observe(bars);
  }

  function rank() {
    const column = score.selectedIndex + 1;
    const sorted = [...rows].sort((a, b) => b[column] - a[column]);
    chart.replaceChildren(...sorted.map((row, index) => {
      const bar = document.createElement('div');
      bar.className = 'bar' + (row === ours ? ' ours' : row === baseline ? ' baseline' : '');
      bar.innerHTML = '<span></span><div class="bar-track"><i></i></div><b></b>';
      bar.firstChild.textContent = row[0];
      bar.style.setProperty('--value', row[column] + '%');
      bar.style.setProperty('--delay', Math.min(index, 8) * 55 + 'ms');
      bar.lastChild.textContent = row[column].toFixed(2);
      return bar;
    }));
  }
  score.addEventListener('change', rank);
  for (const view of views) {
    view.addEventListener('click', () => {
      for (const choice of views) {
        choice.setAttribute('aria-pressed', choice === view);
        document.getElementById(choice.dataset.view).hidden = choice !== view;
      }
    });
  }
  rank();
})();
