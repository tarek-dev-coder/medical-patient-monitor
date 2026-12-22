<h1 align="center">Medical Patient Monitor</h1>

<p align="center">
  <img src="banner.png" alt="Medical Patient Monitor">
</p>

<p align="center">
  <a href="https://www.python.org"><img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=F7DF1E" alt="Python"></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://img.shields.io/badge/JavaScript-323330?style=for-the-badge&logo=javascript&logoColor=F7DF1E" alt="JavaScript"></a>
  <a href="https://html.spec.whatwg.org"><img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=F7DF1E" alt="HTML5"></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/CSS"><img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=F7DF1E" alt="CSS3"></a>
</p>

<p align="center">
  <a href="https://pages.github.com"><img src="https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="GitHub Pages"></a>
  <a href="https://www.w3.org/RDF/"><img src="https://img.shields.io/badge/RDF-2F4B7C?style=for-the-badge" alt="RDF"></a>
  <a href="https://www.w3.org/2004/02/owl/"><img src="https://img.shields.io/badge/OWL-6B4FA1?style=for-the-badge" alt="OWL"></a>
</p>

<p align="center">
  <img src="readme-scores.png" alt="Scores for six demo patients">
</p>

## Overview

A static patient monitor that computes NEWS2 early-warning scores from vital signs. Data is stored as RDF/Turtle, validated against an OWL ontology, and exported to JSON for the browser.

## Features

- Records respiratory rate, SpO2 and scale, systolic blood pressure, heart rate, consciousness, temperature, and oxygen use
- Computes NEWS2 scores using the Royal College of Physicians chart, including SpO2 scale 2
- Shows the total score, recommended action, abnormal parameters, and severity colours
- Add, edit, delete, search, and reset patients in the page
- Stores changes in IndexedDB with export and import backup
- Validates all fields consistently in the CLI, RDF build, web form, import, and seed data

## Run locally

```bash
pip install -r requirements.txt
python3 build.py
python3 -m http.server 8000
```

Open <http://localhost:8000>.

To add a patient from the terminal:

```bash
python3 add_patient.py "Nadia" --age 29 --temp 36.6 --hr 72 --rr 16 --sbp 118 --spo2 97
```

`add_patient.py` updates `patients.ttl` and rebuilds `patients.json`. Use `--oxygen` for supplemental oxygen and `--spo2-scale 2` for the 88–92% target range. Run `python3 build.py --check` to verify that `patients.json` is up to date.

## How it works

<p align="center">
  <img src="architecture.png" alt="Architecture">
</p>

`build.py` reads `ontology.ttl` and `patients.ttl`, validates the data, computes NEWS2, and writes `patients.json`. The browser loads `patients.json` once as a seed, then stores edits in IndexedDB.

## Files

- `index.html`, `app.js`, `scoring.js`, `styles.css` — web page, storage, and shared NEWS2 scoring
- `patients.json` — browser seed data
- `ontology.ttl`, `patients.ttl`, `build.py`, `add_patient.py`, `requirements.txt` — RDF data, validation, build, and CLI
- `banner.png`, `readme-scores.png`, `architecture.png` — README images
- `README.md`, `LICENSE`, `.nojekyll` — documentation, license, and GitHub Pages config

## License

MIT — see [LICENSE](LICENSE).

<h2 align="center">Author</h2>

<p align="center"><strong>Tarek Alliani</strong></p>

<p align="center">
  <a href="https://github.com/tarek-dev-coder"><img src="https://img.shields.io/badge/Author-Tarek%20Alliani-2F4B7C?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="Author-Tarek Alliani"></a>
  <a href="https://github.com/tarek-dev-coder"><img src="https://img.shields.io/badge/GitHub-tarek--dev--coder-181717?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="GitHub-tarek-dev-coder"></a>
  <a href="mailto:tarek.alliani@univ-annaba.dz"><img src="https://img.shields.io/badge/Email-Contact-0078D4?style=for-the-badge&logo=gmail&logoColor=F7DF1E" alt="Email-Contact"></a>
</p>
