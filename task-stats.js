'use strict';

// Paper, Table 5. Keep the score columns in the order used in Table 1.
// Each domain gives [training QA pairs, benchmark questions].
window.SPATIALMIND_TASKS = [
  ['L1_motion_state',      'MRA', [2889, 143], [2125, 143]],
  ['L1_spatial_state',     'MRA', [1968, 143], [2312, 143]],
  ['L2_ego_distance',      'MRA', [3758, 143], [7073, 143]],
  ['L2_object_distance',   'MRA', [   0,   0], [1682, 143]],
  ['L2_relative_motion',   'ACC', [ 308, 143], [1734, 143]],
  ['L3_future_direction',  'ACC', [   0,   0], [1007, 143]],
  ['L3_future_distance',   'MRA', [1334, 143], [1393, 142]],
  ['L3_future_relation',   'ACC', [1199, 143], [1895, 142]]
].map(([id, metric, Egocentric, Driving]) => {
  const task = window.SPATIALMIND_SAMPLES.tasks.find(item => item.id === id);
  const total = [Egocentric[0] + Driving[0], Egocentric[1] + Driving[1]];
  return { ...task, metric, Egocentric, Driving, total };
});
