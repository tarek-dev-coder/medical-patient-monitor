<h1 align="center">🏥 Medical Patient Monitor</h1>

<p align="center">
  <em>Knowledge-driven vital-sign monitoring with NEWS2 early-warning scores</em>
</p>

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
  <a href="https://tarek-dev-coder.github.io/medical-patient-monitor/"><img src="https://img.shields.io/badge/Live%20Demo-2EA44F?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Demo"></a>
  <a href="https://www.w3.org/RDF/"><img src="https://img.shields.io/badge/RDF-2F4B7C?style=for-the-badge" alt="RDF"></a>
  <a href="https://www.w3.org/2004/02/owl/"><img src="https://img.shields.io/badge/OWL-6B4FA1?style=for-the-badge" alt="OWL"></a>
  <a href="https://pages.github.com"><img src="https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="GitHub Pages"></a>
</p>

<p align="center">
  <img src="readme-scores.png" alt="Scores for six demo patients">
</p>

## ✨ Overview

**Medical Patient Monitor** brings together an **OWL ontology**, **RDF/Turtle patient records**, and the **Royal College of Physicians NEWS2 early-warning chart** in one polished web app.

Patient data is modeled as a knowledge base, validated against the ontology, scored for clinical risk, and presented in a clean dashboard with full patient management, search, backup, and restore tools.

## 🚀 Features

- 🩺 **Complete vital-sign tracking** — respiratory rate, SpO₂ and scale, systolic blood pressure, heart rate, consciousness, temperature, and oxygen use.
- 📊 **Accurate NEWS2 scoring** — full RCP chart including SpO₂ scale 2, recommended action, abnormal-parameter breakdown, and severity colours.
- 🧠 **RDF/OWL knowledge base** — patient facts live in `patients.ttl` and are validated against `ontology.ttl`.
- ✅ **Consistent validation everywhere** — shared rules across the CLI, RDF build, web form, import, and seed data.
- 🗂️ **Patient management** — add, edit, delete, search, and reset demo patients directly in the page.
- 💾 **Persistent browser storage** — changes are saved automatically in IndexedDB.
- 🔄 **Backup and restore** — export and import patient data as JSON.
- ⚡ **CLI workflow** — add patients from the terminal and rebuild `patients.json` automatically.
- 🎨 **Polished dashboard** — responsive dark interface with accessible controls, severity styling, and print support.

## 🧰 Tech Stack

- 🐍 **Python + rdflib** — ontology validation, NEWS2 engine, and build pipeline
- 🌐 **RDF / OWL / Turtle** — knowledge representation and semantic validation
- 🧮 **JavaScript ES modules** — shared scoring and validation logic
- 🎨 **HTML5 + CSS3** — responsive monitoring dashboard
- 🗃️ **IndexedDB** — browser-side patient storage
- 🚀 **GitHub Pages** — live hosting

## 🌐 Live Demo

👉 **https://tarek-dev-coder.github.io/medical-patient-monitor/**

## 🏃 Run Locally

```bash
pip install -r requirements.txt
python3 build.py
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## ⌨️ Add a Patient from the CLI

```bash
python3 add_patient.py "Nadia" --age 29 --temp 36.6 --hr 72 --rr 16 --sbp 118 --spo2 97
```

`add_patient.py` updates `patients.ttl` and rebuilds `patients.json` automatically.

- `--oxygen` marks supplemental oxygen use
- `--spo2-scale 2` uses the 88–92% target range
- `--consciousness` accepts Alert, Confusion, Voice, Pain, or Unresponsive
- `python3 build.py --check` verifies that `patients.json` is up to date

## 🏗️ How It Works

<p align="center">
  <img src="architecture.png" alt="Architecture">
</p>

1. 📥 `build.py` reads `ontology.ttl` and `patients.ttl`.
2. 🧠 It validates every patient record against the OWL ontology and clinical rules.
3. 🧮 It computes the NEWS2 score, action, and abnormal parameters.
4. 📦 It writes the processed data to `patients.json`.
5. 🖥️ The web app loads the data, renders the dashboard, and stores edits in IndexedDB.

## 📁 Project Structure

- 🧬 `ontology.ttl` — OWL vocabulary and clinical concepts
- 🧾 `patients.ttl` — RDF/Turtle patient records
- ⚙️ `build.py` — ontology validation, NEWS2 scoring, and JSON build
- ⌨️ `add_patient.py` — validated patient creation from the terminal
- 💻 `index.html`, `styles.css` — dashboard structure and styling
- 🧠 `scoring.js`, `app.js` — shared NEWS2 logic and browser application
- 📦 `patients.json` — processed patient data for the web app
- 🖼️ `banner.png`, `readme-scores.png`, `architecture.png` — README visuals
- 📋 `requirements.txt` — Python dependencies
- 📄 `README.md`, `LICENSE`, `.nojekyll` — documentation, license, and hosting config

## 📄 License

MIT — see [LICENSE](LICENSE).

<h2 align="center">👤 Author</h2>

<p align="center"><strong>Tarek Alliani</strong></p>

<p align="center">
  <a href="https://github.com/tarek-dev-coder"><img src="https://img.shields.io/badge/Author-Tarek%20Alliani-2F4B7C?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="Author-Tarek Alliani"></a>
  <a href="https://github.com/tarek-dev-coder"><img src="https://img.shields.io/badge/GitHub-tarek--dev--coder-181717?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="GitHub-tarek-dev-coder"></a>
  <a href="mailto:tarek.alliani@univ-annaba.dz"><img src="https://img.shields.io/badge/Email-Contact-0078D4?style=for-the-badge&logo=gmail&logoColor=F7DF1E" alt="Email-Contact"></a>
</p>
