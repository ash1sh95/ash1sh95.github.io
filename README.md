# Ashish Arun · Data & AI Enablement

[Portfolio](https://ash1sh95.github.io/) · [Project gallery](https://ash1sh95.github.io/work.html) · [Interactive study](https://ash1sh95.github.io/evaluation.html)

Static multi-page Vite portfolio. The live site uses native HTML, CSS and JavaScript. The ASCII portrait samples a local photo in Canvas. No model endpoint or GitHub token is needed by visitors.

## Local development

Use Node 22.13+ and run `npm ci`, then `npm run dev`. Use `npm run build` and `npm run preview` to check the deployable files. GitHub Pages deploys `dist/` on pushes to main.

## Evidence and reproducibility

- `study.json`: paired results copied from the [EvalMutant study](https://github.com/ash1sh95/evalmutant/blob/main/docs/study.md). It uses a pinned revision of the Databricks Agent Kit with a deterministic mock model and synthetic data.
- `replay.json`: three separate illustrative edits. Follow the commands in [research/replay.py](research/replay.py) to regenerate this file.
- The policy lab is a browser simulation, not a backend or a live company service.
- Project images are conceptual illustrations, not screenshots of production hardware.
