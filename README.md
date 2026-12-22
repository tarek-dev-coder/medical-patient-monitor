<h1 align="center">🏥 Medical Patient Monitor</h1>

<p align="center">
  <em>Record patient vital signs and calculate NEWS2 scores</em>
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

## ✨ About

Medical Patient Monitor is a web app for recording patient vital signs and calculating NEWS2 scores.

Patient data is stored in RDF/Turtle files, checked with an OWL ontology, and shown in a simple dashboard.

## 🚀 Features

- 🩺 **Vital signs** — record breathing rate, oxygen level and scale, blood pressure, heart rate, consciousness, temperature, and oxygen use.
- 📊 **NEWS2 scores** — use the RCP chart, including SpO₂ scale 2, and show the total, action, and which readings added points.
- 🧠 **RDF/OWL data** — patient data is in `patients.ttl` and checked against `ontology.ttl`.
- ✅ **Validation** — the same rules are used in the CLI, build, form, import, and seed data.
- 🗂️ **Patient actions** — add, edit, delete, search, and reset patients.
- 💾 **Saved data** — changes are saved in IndexedDB in the browser.
- 🔄 **Backup** — export and import patient data as JSON.
- ⚡ **Terminal tool** — add patients from the command line and rebuild `patients.json`.
- 🎨 **Simple design** — dark theme, accessible controls, score colours, and print styles.

## 🧰 Tech Stack

- 🐍 Python + rdflib
- 🌐 RDF / OWL / Turtle
- 🧮 JavaScript modules
- 🎨 HTML + CSS
- 🗃️ IndexedDB
- 🚀 GitHub Pages

## 🌐 Live Demo

<p align="center">
  <a href="https://tarek-dev-coder.github.io/medical-patient-monitor/"><img src="https://img.shields.io/badge/Live%20Demo-2EA44F?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Demo"></a>
</p>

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

`add_patient.py` updates `patients.ttl` and rebuilds `patients.json`.

- `--oxygen` means the patient is on oxygen
- `--spo2-scale 2` uses the 88–92% range
- `--consciousness` accepts Alert, Confusion, Voice, Pain, or Unresponsive
- `python3 build.py --check` checks that `patients.json` is up to date

## 🏗️ How It Works

<p align="center">
  <img src="architecture.png" alt="Architecture">
</p>

1. 📥 `build.py` reads `ontology.ttl` and `patients.ttl`.
2. 🧠 It checks the patient data against the ontology and rules.
3. 🧮 It calculates the NEWS2 score, action, and abnormal readings.
4. 📦 It writes the data to `patients.json`.
5. 🖥️ The web app loads the data and saves changes in IndexedDB.

## 📁 Files

- 🧬 `ontology.ttl` — OWL vocabulary and clinical terms
- 🧾 `patients.ttl` — RDF/Turtle patient data
- ⚙️ `build.py` — checks the data, calculates NEWS2, and writes JSON
- ⌨️ `add_patient.py` — add a patient from the terminal
- 💻 `index.html`, `styles.css` — page layout and styles
- 🧠 `scoring.js`, `app.js` — NEWS2 logic and web app code
- 📦 `patients.json` — patient data for the web app
- 🖼️ `banner.png`, `readme-scores.png`, `architecture.png` — README images
- 📋 `requirements.txt` — Python packages
- 📄 `README.md`, `LICENSE`, `.nojekyll` — docs, license, and hosting file

## 📄 License

MIT — see [LICENSE](LICENSE).

<h2 align="center">👤 Author</h2>

<p align="center">
  <a href="https://github.com/tarek-dev-coder"><img src="https://img.shields.io/badge/Author-Tarek%20Alliani-2F4B7C?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="Author-Tarek Alliani"></a>
  <a href="https://github.com/tarek-dev-coder"><img src="https://img.shields.io/badge/GitHub-tarek--dev--coder-181717?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="GitHub-tarek-dev-coder"></a>
  <a href="mailto:tarek.alliani@univ-annaba.dz"><img src="https://img.shields.io/badge/Email-Contact-0078D4?style=for-the-badge&logo=gmail&logoColor=F7DF1E" alt="Email-Contact"></a>
</p>
