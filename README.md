<div align="center">

<h1><img src="asset/favicon.svg" width="42" alt="" align="absmiddle"> SpatialMind</h1>

**From Sight to Foresight: Predictive Spatial Reasoning in Vision-Language Models**

**Accepted by ICLR 2027 🎉**

<p>
  <a href="https://arxiv.org/abs/2610.04139"><img src="https://img.shields.io/badge/arXiv-2610.04139-B31B1B?style=flat&amp;logo=arxiv&amp;logoColor=white" alt="arXiv 2610.04139"></a>
  <a href="https://brack-wang.github.io/spatialmind/"><img src="https://img.shields.io/badge/Project-Website-007BC0?style=flat" alt="Project website"></a>
  <a href="https://huggingface.co/papers/2610.04139"><img src="https://img.shields.io/badge/Hugging%20Face-Paper-F9C642?style=flat&amp;logo=huggingface&amp;logoColor=FFD21E" alt="Hugging Face Papers"></a>
</p>

[Feiran Wang](https://brack-wang.github.io/)<sup>1,†</sup>,
[Xiaoqi Wang](https://scholar.google.com/citations?user=i__pLDEAAAAJ&hl=en)<sup>2,3,‡</sup>,
[Ziwei Li](https://sites.google.com/view/ziwei-li/home?pli=1&authuser=0)<sup>2,3</sup>,
[Wenbin He](https://hewenbin.github.io/)<sup>2,3</sup>,
[Yan Yan](https://tomyan555.github.io/)<sup>1</sup>,
[Liu Ren](https://www.liu-ren.com/)<sup>2,3</sup>

<sup>1</sup> University of Illinois Chicago &nbsp; · &nbsp; <sup>2</sup> Bosch Research North America &nbsp; · &nbsp; <sup>3</sup> Bosch Center for Artificial Intelligence

<sup>†</sup> This work was done during an internship at Bosch. &nbsp;&nbsp; <sup>‡</sup> Project lead.

[Video](https://brack-wang.github.io/spatialmind/#film) &nbsp; · &nbsp; [Prediction demos](https://brack-wang.github.io/spatialmind/#demos) &nbsp; · &nbsp; [Benchmark explorer](https://brack-wang.github.io/spatialmind/#benchmark) &nbsp; · &nbsp; [Results](#results) &nbsp; · &nbsp; [Citation](#citation)

</div>

**SpatialMind** is a vision-language model that measures distances, tracks motion and predicts where objects will be after a video ends. We introduce **SpatialMind-30K** for training and **SpatialMind-2K** for evaluating these abilities in driving and first-person videos.

[![SpatialMind follows a white sedan through an intersection and predicts its distance four seconds beyond the last observed frame.](asset/teaser.png)](https://brack-wang.github.io/spatialmind/#teaser)

*In the paper’s example, the model sees frames 1–34 and predicts that the white sedan will be 17.0 m away four seconds later. The measured distance at frame 54 is 17.8 m.*

## Release status

The [interactive website](https://brack-wang.github.io/spatialmind/) includes **61 benchmark examples** and [10 worked examples](https://brack-wang.github.io/spatialmind/#lab) with reference calculations. Training and evaluation code, model weights and the full datasets are not yet available in this repository.

## Quick start

Watch a prediction and then check it against the original footage. In the [kitchen](https://brack-wang.github.io/spatialmind/#demos), the model estimates the distance to a red grater six seconds ahead. At the [crosswalk](https://brack-wang.github.io/spatialmind/?set=2#demos), it predicts where a pedestrian will appear four seconds later.

To load the kitchen example from the [public sample catalog](https://brack-wang.github.io/spatialmind/assets/samples.json), run this snippet with Python 3. It uses only the standard library.

```python
import json
from urllib.request import urlopen

site = "https://brack-wang.github.io/spatialmind/"
with urlopen(site + "assets/samples.json", timeout=30) as response:
    samples = json.load(response)["samples"]

example = next(s for s in samples if s["video"].endswith("kitchen-grater-distance.mp4"))
print(example["question"])
print(site + example["video"])  # Only the 36 observed frames
print(example["reference"])     # 0.741 m at frame 66
```

## Dataset and benchmark

**SpatialMind-30K** contains 30,677 training question–answer pairs. **SpatialMind-2K** contains 2,000 evaluation questions from 357 clips across eight tasks. The 713 future prediction questions use measurements from frames withheld from the model.

| Level | Tasks | Questions |
| :--- | :--- | ---: |
| L1 · Current state | Motion state, spatial state | 572 |
| L2 · Observed dynamics | Ego-motion distance, target-motion distance, relative motion | 715 |
| L3 · Future prediction | Ego direction, target distance, target relation | 713 |

[Explore all eight tasks](https://brack-wang.github.io/spatialmind/#benchmark) · [View the data pipeline](asset/data-engine.png)

## Method

A **metric depth adapter** uses multiple views to correct scale and refine depth estimates. The model combines depth and camera motion with visual features at matching timestamps. A **progressive state chain** identifies the target, estimates its current state and tracks how it moves before predicting its future state.

[![SpatialMind architecture showing depth adaptation, geometry and motion fusion, and progressive state chain supervision.](asset/model.png)](https://brack-wang.github.io/spatialmind/#model)

[Follow a training example](https://brack-wang.github.io/spatialmind/#chain) · [Inspect a prediction and its reference calculation](https://brack-wang.github.io/spatialmind/#lab)

## Results

On SpatialMind-2K, SpatialMind improves the overall score by **6.95 points** over Qwen3-VL-8B fine-tuned on the same data. The last three columns show the future prediction tasks.

| Model | Overall | Direction | Distance | Relation |
| :--- | ---: | ---: | ---: | ---: |
| Qwen3-VL-8B | 20.20 | 24.50 | 21.00 | 34.70 |
| Qwen3-VL-8B + SFT | 45.70 | 57.34 | 40.64 | 57.89 |
| **SpatialMind** | **52.65** | **65.13** | **42.89** | **64.48** |

Direction and relation use accuracy. Distance uses mean relative accuracy. All scores are percentages.

The [paper results](https://arxiv.org/html/2610.04139v1#S5) use Qwen3-VL-8B as the SpatialMind backbone. The interactive demos replay predictions from a separate SpatialMind checkpoint based on Qwen3.5-9B at training step 4,400.

[Compare all 21 models and view zero-shot transfer results](https://brack-wang.github.io/spatialmind/#results)

## Citation

```bibtex
@misc{wang2026spatialmind,
  title         = {From Sight to Foresight: Predictive Spatial Reasoning in Vision-Language Models},
  author        = {Feiran Wang and Xiaoqi Wang and Ziwei Li and Wenbin He and Yan Yan and Liu Ren},
  year          = {2026},
  eprint        = {2610.04139},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2610.04139}
}
```
