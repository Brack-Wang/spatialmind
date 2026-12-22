"use strict";
window.SPATIALMIND_SAMPLES = {
  "benchmark": "SpatialMind-2K",
  "levels": [
    {
      "id": "L1",
      "label": "Current-state understanding",
      "description": "Establish metric spatial states from the available observations. The two tasks measure spatial separation and motion state, including speed and turning angle."
    },
    {
      "id": "L2",
      "label": "Observed-dynamics understanding",
      "description": "Connect spatial states over an observed interval. These tasks quantify observer and target motion, and characterize how a target moves relative to the camera."
    },
    {
      "id": "L3",
      "label": "Future prediction",
      "description": "Use an observed video prefix to reason beyond its endpoint. The three tasks predict the observer's direction, a future target distance, or a target's future relation to the camera."
    }
  ],
  "tasks": [
    {
      "id": "L1_motion_state",
      "level": "L1",
      "label": "Motion state",
      "description": "Estimate speed or turning angle over the specified observed interval. These examples ask how fast the camera wearer or a target moves."
    },
    {
      "id": "L1_spatial_state",
      "level": "L1",
      "label": "Spatial state",
      "description": "Measure spatial separation in a single visual observation. Questions can refer to camera-to-target distance or distance between two objects."
    },
    {
      "id": "L2_ego_distance",
      "level": "L2",
      "label": "Ego-motion distance",
      "description": "Quantify the observer's motion over a specified interval, using the distance definition and temporal scope given in the question."
    },
    {
      "id": "L2_object_distance",
      "level": "L2",
      "label": "Target-motion distance",
      "description": "Estimate the distance traveled by a described target over the requested interval, tracking its motion through the scene."
    },
    {
      "id": "L2_relative_motion",
      "level": "L2",
      "label": "Relative motion",
      "description": "Classify how a target moves relative to the camera during the observed interval. This requires interpreting target motion together with changes in viewpoint."
    },
    {
      "id": "L3_future_direction",
      "level": "L3",
      "label": "Ego future direction",
      "description": "Predict the observer's upcoming motion, including going straight, turning, or stopping, from an observed video prefix. Use the future interval specified in the question."
    },
    {
      "id": "L3_future_distance",
      "level": "L3",
      "label": "Target future distance",
      "description": "Predict the metric distance between the camera and a described target at a future time. The clip ends before the queried future state."
    },
    {
      "id": "L3_future_relation",
      "level": "L3",
      "label": "Target future relation",
      "description": "Predict how a target will relate spatially to the camera at a future time, drawing on the geometry and motion visible in the observed prefix."
    }
  ],
  "samples": [
    {
      "id": "L1MS-EGO-bee658cafbee8f",
      "title": "On the basketball court",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L1",
      "family": "L1_motion_state",
      "task": "Motion state",
      "question": "What is the average speed of the camera wearer between 0.4s and 7.4s? Answer with a single number in meters per second.",
      "choices": [],
      "reference": "0.66 m/s",
      "video": "assets/videos/basketball.mp4",
      "poster": "assets/posters/basketball.jpg",
      "duration": 8.2,
      "fps": 5.0,
      "num_frames": 41,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": true
    },
    {
      "id": "L1MS-O-ad71c3853be0da",
      "title": "A bus in city traffic",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L1",
      "family": "L1_motion_state",
      "task": "Motion state",
      "question": "What is the average speed of the blue bus with '#sightseeingeverywhere' text on the front between 0.0 s and 3.4 s? Measure how fast it travels through the world, not how fast it appears to move in the image. Answer with a single number in m/s.",
      "choices": [],
      "reference": "7.521 m/s",
      "video": "assets/videos/city-bus.mp4",
      "poster": "assets/posters/city-bus.jpg",
      "duration": 19.8,
      "fps": 5.0,
      "num_frames": 99,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L1MS-EGO-10827015a342fa",
      "title": "Turning at a worktable",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L1",
      "family": "L1_motion_state",
      "task": "Motion state",
      "question": "By roughly how many degrees did the camera wearer's view turn between 0.6s and 3.0s? Answer with a single number in degrees.",
      "choices": [],
      "reference": "18.0 degree",
      "video": "assets/videos/motion-worktable-turn.mp4",
      "poster": "assets/posters/motion-worktable-turn.jpg",
      "duration": 3.8,
      "fps": 5.0,
      "num_frames": 19,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L1MS-E-9ecc81b9dee813",
      "title": "Along a rocky residential street",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L1",
      "family": "L1_motion_state",
      "task": "Motion state",
      "question": "What is the average speed of the camera vehicle between 4.2 s and 12.2 s? Answer with a single number in m/s.",
      "choices": [],
      "reference": "5.59 m/s",
      "video": "assets/videos/motion-rocky-street.mp4",
      "poster": "assets/posters/motion-rocky-street.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L1MS-E-3551a0b62da65d",
      "title": "Toward a hillside junction",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L1",
      "family": "L1_motion_state",
      "task": "Motion state",
      "question": "What is the average speed of the camera vehicle between 2.6 s and 14.6 s? Answer with a single number in m/s.",
      "choices": [],
      "reference": "5.38 m/s",
      "video": "assets/videos/motion-hillside-junction.mp4",
      "poster": "assets/posters/motion-hillside-junction.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L1SS-d87ee47f7910be",
      "title": "Measuring a street scene",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L1",
      "family": "L1_spatial_state",
      "task": "Spatial state",
      "question": "How far is a person wearing red shoes and carrying a black handbag from the camera? Measure to the centre of that object. Answer with a single number in meters.",
      "choices": [],
      "reference": "12.904 m",
      "video": "assets/videos/street-distance.mp4",
      "poster": "assets/posters/street-distance.jpg",
      "duration": 0.2,
      "fps": 5.0,
      "num_frames": 1,
      "is_still": true,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L1SS_OBJ_9e166922f2",
      "title": "Spatial relations at the stove",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L1",
      "family": "L1_spatial_state",
      "task": "Spatial state",
      "question": "How far is a white paper bag with red rectangular label with text and a blue stripe from a white stove with black gas burners with metal grates? Measure the shortest distance between them. Answer in meters.",
      "choices": [],
      "reference": "0.11 m",
      "video": "assets/videos/kitchen-distance.mp4",
      "poster": "assets/posters/kitchen-distance.jpg",
      "duration": 0.2,
      "fps": 5.0,
      "num_frames": 1,
      "is_still": true,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L1SS-5218a0b75dde26",
      "title": "Distance across a city intersection",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L1",
      "family": "L1_spatial_state",
      "task": "Spatial state",
      "question": "How far is a white box truck with side panel with large orange bottle graphics from the camera? Measure to the centre of that object. Answer with a single number in meters.",
      "choices": [],
      "reference": "37.004 m",
      "video": "assets/videos/intersection-distance.mp4",
      "poster": "assets/posters/intersection-distance.jpg",
      "duration": 0.2,
      "fps": 5.0,
      "num_frames": 1,
      "is_still": true,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L1SS_EGO_18521d6fe1",
      "title": "Sheet music above the piano",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L1",
      "family": "L1_spatial_state",
      "task": "Spatial state",
      "question": "How far is a black tablet with displaying sheet music with musical notes and staves from the camera? Give the median distance to its visible surface, not the distance to its nearest point. Answer in meters.",
      "choices": [],
      "reference": "0.795 m",
      "video": "assets/videos/piano-sheet-music-distance.mp4",
      "poster": "assets/posters/piano-sheet-music-distance.jpg",
      "duration": 0.2,
      "fps": 5.0,
      "num_frames": 1,
      "is_still": true,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L1SS_EGO_19ac8219f3",
      "title": "A duet rehearsal",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L1",
      "family": "L1_spatial_state",
      "task": "Spatial state",
      "question": "How far is a black tablet with displaying sheet music with musical notes and staves from the camera? Give the median distance to its visible surface, not the distance to its nearest point. Answer in meters.",
      "choices": [],
      "reference": "0.849 m",
      "video": "assets/videos/duet-rehearsal.mp4",
      "poster": "assets/posters/duet-rehearsal.jpg",
      "duration": 0.2,
      "fps": 5.0,
      "num_frames": 1,
      "is_still": true,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L1SS_EGO_fb9c584dce",
      "title": "A spray bottle on the repair bench",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L1",
      "family": "L1_spatial_state",
      "task": "Spatial state",
      "question": "How far is a white spray bottle with green nozzle and trigger from the camera? Give the median distance to its visible surface, not the distance to its nearest point. Answer in meters.",
      "choices": [],
      "reference": "0.972 m",
      "video": "assets/videos/repair-bench-spray-bottle.mp4",
      "poster": "assets/posters/repair-bench-spray-bottle.jpg",
      "duration": 0.2,
      "fps": 5.0,
      "num_frames": 1,
      "is_still": true,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L1SS_EGO_5beec338e0",
      "title": "A green packet on the tabletop",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L1",
      "family": "L1_spatial_state",
      "task": "Spatial state",
      "question": "How far is a green packet with text and logo printed on surface from the camera? Give the median distance to its visible surface, not the distance to its nearest point. Answer in meters.",
      "choices": [],
      "reference": "0.487 m",
      "video": "assets/videos/green-packet-tabletop.mp4",
      "poster": "assets/posters/green-packet-tabletop.jpg",
      "duration": 0.2,
      "fps": 5.0,
      "num_frames": 1,
      "is_still": true,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L1SS-58927edf80d020",
      "title": "A maroon sedan on a residential street",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L1",
      "family": "L1_spatial_state",
      "task": "Spatial state",
      "question": "How far is a maroon sedan with black trim along the lower side panels from the camera? Measure to the centre of that object. Answer with a single number in meters.",
      "choices": [],
      "reference": "19.642 m",
      "video": "assets/videos/maroon-sedan-residential-street.mp4",
      "poster": "assets/posters/maroon-sedan-residential-street.jpg",
      "duration": 0.2,
      "fps": 5.0,
      "num_frames": 1,
      "is_still": true,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L1SS-913bb9f4303f90",
      "title": "An SUV at the intersection",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L1",
      "family": "L1_spatial_state",
      "task": "Spatial state",
      "question": "How far is a silver suv with roof rack from the camera? Measure to the centre of that object. Answer with a single number in meters.",
      "choices": [],
      "reference": "19.511 m",
      "video": "assets/videos/silver-suv-at-intersection.mp4",
      "poster": "assets/posters/silver-suv-at-intersection.jpg",
      "duration": 0.2,
      "fps": 5.0,
      "num_frames": 1,
      "is_still": true,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2ED-03c9b89baba5b6",
      "title": "Through the city",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_ego_distance",
      "task": "Ego-motion distance",
      "question": "Between 1.8 s and 6.8 s, how far did the camera vehicle move? Measure the distance travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "22.7 m",
      "video": "assets/videos/city-driving.mp4",
      "poster": "assets/posters/city-driving.jpg",
      "duration": 19.8,
      "fps": 5.0,
      "num_frames": 99,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": true
    },
    {
      "id": "l2ed_uniandes_bouldering_034_30_002_036",
      "title": "Moving up the climbing wall",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L2",
      "family": "L2_ego_distance",
      "task": "Ego-motion distance",
      "question": "Between 0.4s and 7.2s, how far did the camera wearer end up from where they started? Answer with a single number in meters.",
      "choices": [],
      "reference": "0.7982 m",
      "video": "assets/videos/bouldering.mp4",
      "poster": "assets/posters/bouldering.jpg",
      "duration": 8.0,
      "fps": 5.0,
      "num_frames": 40,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "l2ed_sfu_cooking_012_1_032_096",
      "title": "From the table to the counter",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L2",
      "family": "L2_ego_distance",
      "task": "Ego-motion distance",
      "question": "Between 6.4s and 19.2s, how far did the camera wearer end up from where they started? Answer with a single number in meters.",
      "choices": [],
      "reference": "2.0026 m",
      "video": "assets/videos/kitchen-ego-motion.mp4",
      "poster": "assets/posters/kitchen-ego-motion.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "l2ed_cmu_bike18_6_030_052",
      "title": "At the bicycle workbench",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L2",
      "family": "L2_ego_distance",
      "task": "Ego-motion distance",
      "question": "Between 6.0s and 10.4s, how far did the camera wearer end up from where they started? Answer with a single number in meters.",
      "choices": [],
      "reference": "0.669 m",
      "video": "assets/videos/bicycle-workbench-displacement.mp4",
      "poster": "assets/posters/bicycle-workbench-displacement.jpg",
      "duration": 11.2,
      "fps": 5.0,
      "num_frames": 56,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "l2ed_iiith_soccer_060_4_008_030",
      "title": "Footwork on the soccer pitch",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L2",
      "family": "L2_ego_distance",
      "task": "Ego-motion distance",
      "question": "Between 1.6s and 6.0s, how far did the camera wearer end up from where they started? Answer with a single number in meters.",
      "choices": [],
      "reference": "0.645 m",
      "video": "assets/videos/soccer-pitch-displacement.mp4",
      "poster": "assets/posters/soccer-pitch-displacement.jpg",
      "duration": 6.8,
      "fps": 5.0,
      "num_frames": 34,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "l2ed_uniandes_cooking_008_10_052_076",
      "title": "Moving around the kitchen counter",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L2",
      "family": "L2_ego_distance",
      "task": "Ego-motion distance",
      "question": "Between 10.4s and 15.2s, how far did the camera wearer end up from where they started? Answer with a single number in meters.",
      "choices": [],
      "reference": "0.7283 m",
      "video": "assets/videos/kitchen-counter-displacement.mp4",
      "poster": "assets/posters/kitchen-counter-displacement.jpg",
      "duration": 16.0,
      "fps": 5.0,
      "num_frames": 80,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L2ED-7d9797e7a67035",
      "title": "Along a sunlit street",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_ego_distance",
      "task": "Ego-motion distance",
      "question": "Between 13.6 s and 18.6 s, how far did the camera vehicle move? Measure the distance travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "30.156 m",
      "video": "assets/videos/sunlit-street-travel-distance.mp4",
      "poster": "assets/posters/sunlit-street-travel-distance.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2ED-6c20049b854f5c",
      "title": "Down a neighborhood street",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_ego_distance",
      "task": "Ego-motion distance",
      "question": "Between 6.4 s and 11.4 s, how far did the camera vehicle move? Measure the distance travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "29.797 m",
      "video": "assets/videos/neighborhood-street-travel-distance.mp4",
      "poster": "assets/posters/neighborhood-street-travel-distance.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2ED-727f7472ba0ce7",
      "title": "Through a city block",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_ego_distance",
      "task": "Ego-motion distance",
      "question": "Between 4.2 s and 11.2 s, how far did the camera vehicle move? Measure the distance travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "32.081 m",
      "video": "assets/videos/city-block-travel-distance.mp4",
      "poster": "assets/posters/city-block-travel-distance.jpg",
      "duration": 19.8,
      "fps": 5.0,
      "num_frames": 99,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2OD-45f2faf3783349",
      "title": "Following a city cyclist",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_object_distance",
      "task": "Target-motion distance",
      "question": "Between 1.0 s and 3.4 s, how far did the cyclist wearing a backpack and a helmet move? Measure the total distance it travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "13.28 m",
      "video": "assets/videos/cyclist-motion.mp4",
      "poster": "assets/posters/cyclist-motion.jpg",
      "duration": 19.8,
      "fps": 5.0,
      "num_frames": 99,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2OD-6b6e5e9a187af1",
      "title": "Tracking motion through traffic",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_object_distance",
      "task": "Target-motion distance",
      "question": "Between 1.0 s and 7.2 s, how far did the dark green car move? Measure the total distance it travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "37.946 m",
      "video": "assets/videos/target-motion.mp4",
      "poster": "assets/posters/target-motion.jpg",
      "duration": 19.8,
      "fps": 5.0,
      "num_frames": 99,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2OD-6f824ff7dad67e",
      "title": "A blue bus crossing the street",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_object_distance",
      "task": "Target-motion distance",
      "question": "Between 0.4 s and 2.8 s, how far did the light blue bus with ucsf logo on the side move? Measure the total distance it travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "14.122 m",
      "video": "assets/videos/blue-bus-crossing.mp4",
      "poster": "assets/posters/blue-bus-crossing.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2OD-1750977cd30901",
      "title": "A white van crossing at dusk",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_object_distance",
      "task": "Target-motion distance",
      "question": "Between 10.2 s and 14.4 s, how far did the white van move? Measure the total distance it travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "26.8 m",
      "video": "assets/videos/white-van-distance-at-dusk.mp4",
      "poster": "assets/posters/white-van-distance-at-dusk.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2OD-59b8c780830dc1",
      "title": "A pickup at the city crossing",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_object_distance",
      "task": "Target-motion distance",
      "question": "Between 0.8 s and 3.8 s, how far did the black pickup truck with a metal roof rack move? Measure the total distance it travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "25.39 m",
      "video": "assets/videos/black-pickup-travel-distance.mp4",
      "poster": "assets/posters/black-pickup-travel-distance.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2OD-aede7a66496f91",
      "title": "An SUV crossing the intersection",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_object_distance",
      "task": "Target-motion distance",
      "question": "Between 4.2 s and 6.4 s, how far did the white suv move? Measure the total distance it travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "24.235 m",
      "video": "assets/videos/white-suv-crossing-distance.mp4",
      "poster": "assets/posters/white-suv-crossing-distance.jpg",
      "duration": 19.8,
      "fps": 5.0,
      "num_frames": 99,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2OD-371d54298525c9",
      "title": "A utility truck crossing the street",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_object_distance",
      "task": "Target-motion distance",
      "question": "Between 10.4 s and 12.4 s, how far did the white utility truck with orange ladder on roof move? Measure the total distance it travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "26.382 m",
      "video": "assets/videos/utility-truck-crossing-distance.mp4",
      "poster": "assets/posters/utility-truck-crossing-distance.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2OD-bfb1809e6f3be0",
      "title": "A minivan on a sunlit road",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_object_distance",
      "task": "Target-motion distance",
      "question": "Between 3.4 s and 5.4 s, how far did the silver minivan with roof rack move? Measure the total distance it travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "41.662 m",
      "video": "assets/videos/sunlit-minivan-travel-distance.mp4",
      "poster": "assets/posters/sunlit-minivan-travel-distance.jpg",
      "duration": 19.8,
      "fps": 5.0,
      "num_frames": 99,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2OD-90a6a61d2abd26",
      "title": "A red sedan in city traffic",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_object_distance",
      "task": "Target-motion distance",
      "question": "Between 4.6 s and 7.2 s, how far did the red sedan with 'flywheel' logo and 't393' on the rear move? Measure the total distance it travelled along its route, not the straight line between its start and end positions. Answer in meters.",
      "choices": [],
      "reference": "22.941 m",
      "video": "assets/videos/red-sedan-travel-distance.mp4",
      "poster": "assets/posters/red-sedan-travel-distance.jpg",
      "duration": 20.0,
      "fps": 5.0,
      "num_frames": 100,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2RM-6f5b3ac41030c9",
      "title": "Traffic in relative motion",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_relative_motion",
      "task": "Relative motion",
      "question": "Which of these best describes how the dark green car moves relative to you over this clip? Judge how its distance and direction from you change; the question is about its motion relative to you, not about whether the object itself is moving through the world.",
      "choices": [
        {
          "label": "A",
          "text": "it keeps roughly the same distance and direction from you"
        },
        {
          "label": "B",
          "text": "it comes closer to you"
        },
        {
          "label": "C",
          "text": "it moves further away from you"
        },
        {
          "label": "D",
          "text": "it moves across your view to the right"
        },
        {
          "label": "E",
          "text": "it moves across your view to the left"
        }
      ],
      "reference": "C. it moves further away from you",
      "video": "assets/videos/relative-motion.mp4",
      "poster": "assets/posters/relative-motion.jpg",
      "duration": 5.2,
      "fps": 5.0,
      "num_frames": 26,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2RM-ego-nus_covidtest_54_1-s28-42_81",
      "title": "A changing tabletop viewpoint",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L2",
      "family": "L2_relative_motion",
      "task": "Relative motion",
      "question": "Which best describes how the position of a white cardboard box with panbio logo and covid-19 label relative to you changes over this clip?",
      "choices": [
        {
          "label": "A",
          "text": "its direction from you swings to your right"
        },
        {
          "label": "B",
          "text": "the distance between you and it decreases"
        },
        {
          "label": "C",
          "text": "neither its distance nor its direction from you changes much"
        },
        {
          "label": "D",
          "text": "its direction from you swings to your left"
        },
        {
          "label": "E",
          "text": "the distance between you and it increases"
        }
      ],
      "reference": "E. the distance between you and it increases",
      "video": "assets/videos/tabletop-motion.mp4",
      "poster": "assets/posters/tabletop-motion.jpg",
      "duration": 8.0,
      "fps": 5.0,
      "num_frames": 40,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L2RM-ego-nus_covidtest_03_2-s31-20_70",
      "title": "Preparing a test kit at the table",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L2",
      "family": "L2_relative_motion",
      "task": "Relative motion",
      "question": "Which best describes how the position of a red cardboard box with black label on the side relative to you changes over this clip?",
      "choices": [
        {
          "label": "A",
          "text": "its direction from you swings to your left"
        },
        {
          "label": "B",
          "text": "the distance between you and it decreases"
        },
        {
          "label": "C",
          "text": "neither its distance nor its direction from you changes much"
        },
        {
          "label": "D",
          "text": "its direction from you swings to your right"
        },
        {
          "label": "E",
          "text": "the distance between you and it increases"
        }
      ],
      "reference": "B. the distance between you and it decreases",
      "video": "assets/videos/test-kit-relative-motion.mp4",
      "poster": "assets/posters/test-kit-relative-motion.jpg",
      "duration": 10.2,
      "fps": 5.0,
      "num_frames": 51,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L2RM-ego-nus_covidtest_63_1-s19-46_90",
      "title": "An instruction card on the tabletop",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L2",
      "family": "L2_relative_motion",
      "task": "Relative motion",
      "question": "Which best describes how the position of a white instruction card with diagram with numbered steps and illustrations of test components relative to you changes over this clip?",
      "choices": [
        {
          "label": "A",
          "text": "its direction from you swings to your left"
        },
        {
          "label": "B",
          "text": "the distance between you and it decreases"
        },
        {
          "label": "C",
          "text": "its direction from you swings to your right"
        },
        {
          "label": "D",
          "text": "neither its distance nor its direction from you changes much"
        },
        {
          "label": "E",
          "text": "the distance between you and it increases"
        }
      ],
      "reference": "D. neither its distance nor its direction from you changes much",
      "video": "assets/videos/instruction-card-relative-motion.mp4",
      "poster": "assets/posters/instruction-card-relative-motion.jpg",
      "duration": 9.0,
      "fps": 5.0,
      "num_frames": 45,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L2RM-ego-upenn_0407_Violin_3_6-s35-26_89",
      "title": "Beside the music stand",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L2",
      "family": "L2_relative_motion",
      "task": "Relative motion",
      "question": "Which best describes how the position of a dark green chair relative to you changes over this clip?",
      "choices": [
        {
          "label": "A",
          "text": "the distance between you and it increases"
        },
        {
          "label": "B",
          "text": "neither its distance nor its direction from you changes much"
        },
        {
          "label": "C",
          "text": "its direction from you swings to your left"
        },
        {
          "label": "D",
          "text": "the distance between you and it decreases"
        },
        {
          "label": "E",
          "text": "its direction from you swings to your right"
        }
      ],
      "reference": "B. neither its distance nor its direction from you changes much",
      "video": "assets/videos/violin-practice-relative-motion.mp4",
      "poster": "assets/posters/violin-practice-relative-motion.jpg",
      "duration": 12.8,
      "fps": 5.0,
      "num_frames": 64,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L2RM-8221c0f6a0172a",
      "title": "A cyclist on the city street",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_relative_motion",
      "task": "Relative motion",
      "question": "Which of these best describes how the cyclist wearing a backpack moves relative to you over this clip? Judge how its distance and direction from you change; the question is about its motion relative to you, not about whether the object itself is moving through the world.",
      "choices": [
        {
          "label": "A",
          "text": "it moves further away from you"
        },
        {
          "label": "B",
          "text": "it moves across your view to the left"
        },
        {
          "label": "C",
          "text": "it moves across your view to the right"
        },
        {
          "label": "D",
          "text": "it comes closer to you"
        },
        {
          "label": "E",
          "text": "it keeps roughly the same distance and direction from you"
        }
      ],
      "reference": "B. it moves across your view to the left",
      "video": "assets/videos/city-cyclist-relative-motion.mp4",
      "poster": "assets/posters/city-cyclist-relative-motion.jpg",
      "duration": 5.2,
      "fps": 5.0,
      "num_frames": 26,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2RM-64ac827a3b86d0",
      "title": "A pedestrian near the crossing",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_relative_motion",
      "task": "Relative motion",
      "question": "Which of these best describes how the person wearing a dark coat and a patterned skirt moves relative to you over this clip? Judge how its distance and direction from you change; the question is about its motion relative to you, not about whether the object itself is moving through the world.",
      "choices": [
        {
          "label": "A",
          "text": "it comes closer to you"
        },
        {
          "label": "B",
          "text": "it moves further away from you"
        },
        {
          "label": "C",
          "text": "it moves across your view to the right"
        },
        {
          "label": "D",
          "text": "it keeps roughly the same distance and direction from you"
        },
        {
          "label": "E",
          "text": "it moves across your view to the left"
        }
      ],
      "reference": "A. it comes closer to you",
      "video": "assets/videos/crossing-pedestrian-relative-motion.mp4",
      "poster": "assets/posters/crossing-pedestrian-relative-motion.jpg",
      "duration": 5.2,
      "fps": 5.0,
      "num_frames": 26,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L2RM-c49d74c405e192",
      "title": "Traffic beyond the crosswalk",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L2",
      "family": "L2_relative_motion",
      "task": "Relative motion",
      "question": "Which of these best describes how the red car with roof rack moves relative to you over this clip? Judge how its distance and direction from you change; the question is about its motion relative to you, not about whether the object itself is moving through the world.",
      "choices": [
        {
          "label": "A",
          "text": "it moves across your view to the right"
        },
        {
          "label": "B",
          "text": "it comes closer to you"
        },
        {
          "label": "C",
          "text": "it moves across your view to the left"
        },
        {
          "label": "D",
          "text": "it moves further away from you"
        },
        {
          "label": "E",
          "text": "it keeps roughly the same distance and direction from you"
        }
      ],
      "reference": "D. it moves further away from you",
      "video": "assets/videos/red-car-relative-motion.mp4",
      "poster": "assets/posters/red-car-relative-motion.jpg",
      "duration": 5.2,
      "fps": 5.0,
      "num_frames": 26,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-002afef0d56edc",
      "title": "Approaching the intersection",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_direction",
      "task": "Ego future direction",
      "question": "Watching only this clip, what will the camera vehicle do over the next 9.4 seconds?\nA. go straight   B. turn right   C. turn left   D. come to a stop",
      "choices": [
        {
          "label": "A",
          "text": "go straight"
        },
        {
          "label": "B",
          "text": "turn right"
        },
        {
          "label": "C",
          "text": "turn left"
        },
        {
          "label": "D",
          "text": "come to a stop"
        }
      ],
      "reference": "D. come to a stop",
      "video": "assets/videos/approaching-intersection.mp4",
      "poster": "assets/posters/approaching-intersection.jpg",
      "duration": 6.2,
      "fps": 5.0,
      "num_frames": 31,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-0dd61d2fb5a185",
      "title": "Following the road ahead",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_direction",
      "task": "Ego future direction",
      "question": "Watching only this clip, what will the camera vehicle do over the next 8.4 seconds?\nA. turn right   B. come to a stop   C. go straight   D. turn left",
      "choices": [
        {
          "label": "A",
          "text": "turn right"
        },
        {
          "label": "B",
          "text": "come to a stop"
        },
        {
          "label": "C",
          "text": "go straight"
        },
        {
          "label": "D",
          "text": "turn left"
        }
      ],
      "reference": "A. turn right",
      "video": "assets/videos/sunny-intersection.mp4",
      "poster": "assets/posters/sunny-intersection.jpg",
      "duration": 6.2,
      "fps": 5.0,
      "num_frames": 31,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-04162c851a8201",
      "title": "Across a sunlit city intersection",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_direction",
      "task": "Ego future direction",
      "question": "Watching only this clip, what will the camera vehicle do over the next 7.8 seconds?\nA. turn left   B. go straight   C. turn right   D. come to a stop",
      "choices": [
        {
          "label": "A",
          "text": "turn left"
        },
        {
          "label": "B",
          "text": "go straight"
        },
        {
          "label": "C",
          "text": "turn right"
        },
        {
          "label": "D",
          "text": "come to a stop"
        }
      ],
      "reference": "B. go straight",
      "video": "assets/videos/sunlit-city-rails.mp4",
      "poster": "assets/posters/sunlit-city-rails.jpg",
      "duration": 6.2,
      "fps": 5.0,
      "num_frames": 31,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-4a604f7d916ae3",
      "title": "A sunlit bend beside cyclists",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_direction",
      "task": "Ego future direction",
      "question": "Watching only this clip, what will the camera vehicle do over the next 7.4 seconds?\nA. go straight   B. turn right   C. come to a stop   D. turn left",
      "choices": [
        {
          "label": "A",
          "text": "go straight"
        },
        {
          "label": "B",
          "text": "turn right"
        },
        {
          "label": "C",
          "text": "come to a stop"
        },
        {
          "label": "D",
          "text": "turn left"
        }
      ],
      "reference": "B. turn right",
      "video": "assets/videos/sunlit-bend-cyclists.mp4",
      "poster": "assets/posters/sunlit-bend-cyclists.jpg",
      "duration": 6.2,
      "fps": 5.0,
      "num_frames": 31,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-50193befd7908a",
      "title": "A tree-lined parking area",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_direction",
      "task": "Ego future direction",
      "question": "Watching only this clip, what will the camera vehicle do over the next 8.0 seconds?\nA. go straight   B. turn right   C. turn left   D. come to a stop",
      "choices": [
        {
          "label": "A",
          "text": "go straight"
        },
        {
          "label": "B",
          "text": "turn right"
        },
        {
          "label": "C",
          "text": "turn left"
        },
        {
          "label": "D",
          "text": "come to a stop"
        }
      ],
      "reference": "C. turn left",
      "video": "assets/videos/tree-lined-parking-area.mp4",
      "poster": "assets/posters/tree-lined-parking-area.jpg",
      "duration": 6.2,
      "fps": 5.0,
      "num_frames": 31,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-61e90dff267c56",
      "title": "A winding hillside road",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_direction",
      "task": "Ego future direction",
      "question": "Watching only this clip, what will the camera vehicle do over the next 10.0 seconds?\nA. come to a stop   B. turn left   C. go straight   D. turn right",
      "choices": [
        {
          "label": "A",
          "text": "come to a stop"
        },
        {
          "label": "B",
          "text": "turn left"
        },
        {
          "label": "C",
          "text": "go straight"
        },
        {
          "label": "D",
          "text": "turn right"
        }
      ],
      "reference": "B. turn left",
      "video": "assets/videos/winding-hillside-road.mp4",
      "poster": "assets/posters/winding-hillside-road.jpg",
      "duration": 6.2,
      "fps": 5.0,
      "num_frames": 31,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-6a90fdc05ac96d",
      "title": "Rainy city traffic",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_direction",
      "task": "Ego future direction",
      "question": "Watching only this clip, what will the camera vehicle do over the next 10.0 seconds?\nA. turn right   B. go straight   C. turn left   D. come to a stop",
      "choices": [
        {
          "label": "A",
          "text": "turn right"
        },
        {
          "label": "B",
          "text": "go straight"
        },
        {
          "label": "C",
          "text": "turn left"
        },
        {
          "label": "D",
          "text": "come to a stop"
        }
      ],
      "reference": "D. come to a stop",
      "video": "assets/videos/rainy-city-traffic.mp4",
      "poster": "assets/posters/rainy-city-traffic.jpg",
      "duration": 6.2,
      "fps": 5.0,
      "num_frames": 31,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-ce819b21a21231",
      "title": "Approaching a hillside bend",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_direction",
      "task": "Ego future direction",
      "question": "Watching only this clip, what will the camera vehicle do over the next 10.0 seconds?\nA. turn right   B. turn left   C. go straight   D. come to a stop",
      "choices": [
        {
          "label": "A",
          "text": "turn right"
        },
        {
          "label": "B",
          "text": "turn left"
        },
        {
          "label": "C",
          "text": "go straight"
        },
        {
          "label": "D",
          "text": "come to a stop"
        }
      ],
      "reference": "A. turn right",
      "video": "assets/videos/approaching-hillside-bend.mp4",
      "poster": "assets/posters/approaching-hillside-bend.jpg",
      "duration": 6.2,
      "fps": 5.0,
      "num_frames": 31,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-5dbf54148318d1",
      "title": "Looking ahead along the sidewalk",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_distance",
      "task": "Target future distance",
      "question": "You are shown only the first 34 of 54 frames of this clip. Consider the person wearing a black hoodie, blue jeans, and red shoes in frame 34. At frame 54, how far will it be from the camera, in meters?",
      "choices": [],
      "reference": "9.425 m",
      "video": "assets/videos/sidewalk-distance.mp4",
      "poster": "assets/posters/sidewalk-distance.jpg",
      "duration": 6.8,
      "fps": 5.0,
      "num_frames": 34,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3_future_distance__iiith_cooking_70_2__s8__e46__h40",
      "title": "Cooking at close range",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L3",
      "family": "L3_future_distance",
      "task": "Target future distance",
      "question": "You are shown only the first 47 of 87 frames of this clip.\nConsider the omelette with scattered brown bits resembling pieces of meat or sausage as it appears in frame 47.\nAt frame 87, how far will it be from the camera, in meters?",
      "choices": [],
      "reference": "0.456 m",
      "video": "assets/videos/cooking-distance.mp4",
      "poster": "assets/posters/cooking-distance.jpg",
      "duration": 9.4,
      "fps": 5.0,
      "num_frames": 47,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L3_future_distance__indiana_cooking_23_3__s66__e35__h30",
      "title": "Preparing vegetables at the counter",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L3",
      "family": "L3_future_distance",
      "task": "Target future distance",
      "question": "You are shown only the first 36 of 66 frames of this clip.\nConsider the red grater with orange grated material on the grating surface as it appears in frame 36.\nAt frame 66, how far will it be from the camera, in meters?",
      "choices": [],
      "reference": "0.741 m",
      "video": "assets/videos/kitchen-grater-distance.mp4",
      "poster": "assets/posters/kitchen-grater-distance.jpg",
      "duration": 7.2,
      "fps": 5.0,
      "num_frames": 36,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L3_future_distance__nus_cooking_10_5__s32__e42__h20",
      "title": "Working beside the kitchen sink",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L3",
      "family": "L3_future_distance",
      "task": "Target future distance",
      "question": "You are shown only the first 43 of 63 frames of this clip.\nConsider the silver sink with drain with a strainer as it appears in frame 43.\nAt frame 63, how far will it be from the camera, in meters?",
      "choices": [],
      "reference": "0.774 m",
      "video": "assets/videos/kitchen-sink-distance.mp4",
      "poster": "assets/posters/kitchen-sink-distance.jpg",
      "duration": 8.6,
      "fps": 5.0,
      "num_frames": 43,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L3FD-59d06b305f4a4a",
      "title": "A tram beside a white minivan",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_distance",
      "task": "Target future distance",
      "question": "You are shown only the first 34 of 54 frames of this clip. Consider the white minivan in frame 32. At frame 54, how far will it be from the camera, in meters?",
      "choices": [],
      "reference": "32.394 m",
      "video": "assets/videos/tram-and-minivan.mp4",
      "poster": "assets/posters/tram-and-minivan.jpg",
      "duration": 6.8,
      "fps": 5.0,
      "num_frames": 34,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FD-68bb2c508f78fc",
      "title": "Traffic along a sunny street",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_distance",
      "task": "Target future distance",
      "question": "You are shown only the first 34 of 54 frames of this clip. Consider the dark grey suv with dual exhaust pipes in frame 30. At frame 54, how far will it be from the camera, in meters?",
      "choices": [],
      "reference": "25.29 m",
      "video": "assets/videos/sunny-street-target-distance.mp4",
      "poster": "assets/posters/sunny-street-target-distance.jpg",
      "duration": 6.8,
      "fps": 5.0,
      "num_frames": 34,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FR-4ef859b32bddb6",
      "title": "Beyond the crosswalk",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_relation",
      "task": "Target future relation",
      "question": "You are shown only the first 41 of 61 frames of this clip.\nConsider a person wearing a dark green jacket and black pants at frame 41.\nWhere will it be at frame 61, relative to the direction you will be facing at that moment?\n\nA. out of view, to your left\nB. straight ahead\nC. front left\nD. out of view, to your right\nE. front right",
      "choices": [
        {
          "label": "A",
          "text": "out of view, to your left"
        },
        {
          "label": "B",
          "text": "straight ahead"
        },
        {
          "label": "C",
          "text": "front left"
        },
        {
          "label": "D",
          "text": "out of view, to your right"
        },
        {
          "label": "E",
          "text": "front right"
        }
      ],
      "reference": "C. front left",
      "video": "assets/videos/pedestrian-crossing.mp4",
      "poster": "assets/posters/pedestrian-crossing.jpg",
      "duration": 8.2,
      "fps": 5.0,
      "num_frames": 41,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FRE4-7656b82d343d19",
      "title": "A new perspective on the bicycle",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L3",
      "family": "L3_future_relation",
      "task": "Target future relation",
      "question": "You are shown only the first 26 of 34 frames of this clip. Consider a light blue bicycle wheel with black tire with silver spokes and a light blue fender at frame 26. Where will it be at frame 34, relative to the direction you will be facing at that moment?",
      "choices": [
        {
          "label": "A",
          "text": "out of view, to your right"
        },
        {
          "label": "B",
          "text": "out of view, to your left"
        },
        {
          "label": "C",
          "text": "front right"
        },
        {
          "label": "D",
          "text": "straight ahead"
        },
        {
          "label": "E",
          "text": "front left"
        }
      ],
      "reference": "E. front left",
      "video": "assets/videos/bicycle-relation.mp4",
      "poster": "assets/posters/bicycle-relation.jpg",
      "duration": 5.2,
      "fps": 5.0,
      "num_frames": 26,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L3FRE4-12a5ed83cacdce",
      "title": "Opening a test kit at the table",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L3",
      "family": "L3_future_relation",
      "task": "Target future relation",
      "question": "You are shown only the first 36 of 44 frames of this clip. Consider a white cardboard box with yellow circular logo with text at frame 36. Where will it be at frame 44, relative to the direction you will be facing at that moment?",
      "choices": [
        {
          "label": "A",
          "text": "out of view, to your left"
        },
        {
          "label": "B",
          "text": "front right"
        },
        {
          "label": "C",
          "text": "straight ahead"
        },
        {
          "label": "D",
          "text": "front left"
        },
        {
          "label": "E",
          "text": "out of view, to your right"
        }
      ],
      "reference": "C. straight ahead",
      "video": "assets/videos/test-kit-at-the-table.mp4",
      "poster": "assets/posters/test-kit-at-the-table.jpg",
      "duration": 7.2,
      "fps": 5.0,
      "num_frames": 36,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L3FRE4-b7de40231441a3",
      "title": "Making tea in the kitchen",
      "domain": "Egocentric",
      "source": "Ego-Exo4D",
      "level": "L3",
      "family": "L3_future_relation",
      "task": "Target future relation",
      "question": "You are shown only the first 41 of 49 frames of this clip. Consider a yellow tea bag packet with lipton logo at frame 41. Where will it be at frame 49, relative to the direction you will be facing at that moment?",
      "choices": [
        {
          "label": "A",
          "text": "straight ahead"
        },
        {
          "label": "B",
          "text": "front left"
        },
        {
          "label": "C",
          "text": "out of view, to your left"
        },
        {
          "label": "D",
          "text": "out of view, to your right"
        },
        {
          "label": "E",
          "text": "front right"
        }
      ],
      "reference": "A. straight ahead",
      "video": "assets/videos/making-tea.mp4",
      "poster": "assets/posters/making-tea.jpg",
      "duration": 8.2,
      "fps": 5.0,
      "num_frames": 41,
      "is_still": false,
      "width": 1408,
      "height": 1408,
      "featured": false
    },
    {
      "id": "L3FR-a3cf7d103c2d31",
      "title": "At a downtown crossing",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_relation",
      "task": "Target future relation",
      "question": "You are shown only the first 55 of 67 frames of this clip.\nConsider a person wearing a brown coat and carrying a black bag at frame 55.\nWhere will it be at frame 67, relative to the direction you will be facing at that moment?\n\nA. front right\nB. straight ahead\nC. front left\nD. out of view, to your right\nE. out of view, to your left",
      "choices": [
        {
          "label": "A",
          "text": "front right"
        },
        {
          "label": "B",
          "text": "straight ahead"
        },
        {
          "label": "C",
          "text": "front left"
        },
        {
          "label": "D",
          "text": "out of view, to your right"
        },
        {
          "label": "E",
          "text": "out of view, to your left"
        }
      ],
      "reference": "C. front left",
      "video": "assets/videos/downtown-pedestrian-relation.mp4",
      "poster": "assets/posters/downtown-pedestrian-relation.jpg",
      "duration": 11.0,
      "fps": 5.0,
      "num_frames": 55,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FR-2639d07f3824a0",
      "title": "A convertible crossing the junction",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_relation",
      "task": "Target future relation",
      "question": "You are shown only the first 74 of 86 frames of this clip.\nConsider a silver convertible with black soft top at frame 74.\nWhere will it be at frame 86, relative to the direction you will be facing at that moment?\n\nA. out of view, to your left\nB. straight ahead\nC. front right\nD. front left\nE. out of view, to your right",
      "choices": [
        {
          "label": "A",
          "text": "out of view, to your left"
        },
        {
          "label": "B",
          "text": "straight ahead"
        },
        {
          "label": "C",
          "text": "front right"
        },
        {
          "label": "D",
          "text": "front left"
        },
        {
          "label": "E",
          "text": "out of view, to your right"
        }
      ],
      "reference": "D. front left",
      "video": "assets/videos/convertible-at-junction.mp4",
      "poster": "assets/posters/convertible-at-junction.jpg",
      "duration": 14.8,
      "fps": 5.0,
      "num_frames": 74,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    },
    {
      "id": "L3FR-85eb2263502c2b",
      "title": "A residential street and a white SUV",
      "domain": "Driving",
      "source": "Waymo Open Dataset",
      "level": "L3",
      "family": "L3_future_relation",
      "task": "Target future relation",
      "question": "You are shown only the first 44 of 52 frames of this clip.\nConsider a white suv with x3 badge on the rear at frame 44.\nWhere will it be at frame 52, relative to the direction you will be facing at that moment?\n\nA. out of view, to your left\nB. front right\nC. front left\nD. out of view, to your right\nE. straight ahead",
      "choices": [
        {
          "label": "A",
          "text": "out of view, to your left"
        },
        {
          "label": "B",
          "text": "front right"
        },
        {
          "label": "C",
          "text": "front left"
        },
        {
          "label": "D",
          "text": "out of view, to your right"
        },
        {
          "label": "E",
          "text": "straight ahead"
        }
      ],
      "reference": "D. out of view, to your right",
      "video": "assets/videos/residential-street-suv.mp4",
      "poster": "assets/posters/residential-street-suv.jpg",
      "duration": 8.8,
      "fps": 5.0,
      "num_frames": 44,
      "is_still": false,
      "width": 1920,
      "height": 1280,
      "featured": false
    }
  ]
};
