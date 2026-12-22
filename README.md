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
  <a href="https://www.w3.org/OWL/"><img src="https://img.shields.io/badge/OWL-6B4FA1?style=for-the-badge" alt="OWL"></a>
  <a href="https://pages.github.com"><img src="https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="GitHub Pages"></a>
</p>

> [!TIP]
> 🚀 **Try it now:** [Open the live web app](https://tarek-dev-coder.github.io/medical-patient-monitor/) and manage patients right in your browser.

<p align="center">
  <a href="#-about">✨ About</a> &nbsp;•&nbsp;
  <a href="#-live-demo">🌐 Live Demo</a> &nbsp;•&nbsp;
  <a href="#-features">🚀 Features</a> &nbsp;•&nbsp;
  <a href="#-news2-score-levels">🧮 NEWS2 Scores</a> &nbsp;•&nbsp;
  <a href="#-rdf-and-owl-model">🧬 RDF and OWL</a> &nbsp;•&nbsp;
  <a href="#-quick-start">🏃 Quick Start</a> &nbsp;•&nbsp;
  <a href="#-add-a-patient-from-the-cli">💻 CLI</a> &nbsp;•&nbsp;
  <a href="#-how-it-works">🧭 How It Works</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="readme-scores.png">
    <source media="(prefers-color-scheme: light)" srcset="readme-scores-light.png">
    <img src="readme-scores-light.png" alt="Scores for six demo patients">
  </picture>
</p>

## ✨ About

**Medical Patient Monitor** is a web app for recording patient vital signs and calculating NEWS2 scores.

It keeps readings, NEWS2 scores, and the RDF/OWL knowledge base together in one simple page.

## 🌐 Live Demo

<p align="center">
  <a href="https://tarek-dev-coder.github.io/medical-patient-monitor/"><img src="live-demo.svg" alt="Open Live Demo" width="360"></a>
</p>

## 🚀 Features

| | Feature | What it does |
|:--:|:--|:--|
| 🩺 | **Vital signs** | Record breathing rate, oxygen level and scale, blood pressure, heart rate, consciousness, temperature, and oxygen use. |
| 📊 | **NEWS2 scores** | Uses the RCP chart, including SpO₂ scale 2, and shows the total, action, and which readings added points. |
| 🧠 | **RDF/OWL data** | Patient data lives in `patients.ttl` and is checked against `ontology.ttl`. |
| ✅ | **Validation** | The same rules are used in the CLI, build, form, import, and seed data. |
| 🗂️ | **Patient actions** | Add, edit, delete, search (press `/`), and reset patients. |
| 💾 | **Saved data** | Changes are saved in IndexedDB in the browser. |
| 🔒 | **Local data** | Demo data is synthetic, and browser edits stay on your device. |
| 🔄 | **Backup** | Export and import patient data as JSON. |
| ⚡ | **Terminal tool** | Add patients from the command line and rebuild `patients.json`. |
| 🎨 | **Simple design** | Dark theme, accessible controls, score colours, and print styles. |

## 🧮 NEWS2 Score Levels

| Score | Level | Action |
|:--:|:--|:--|
| **0** | 🟢 Normal | Normal |
| **1–4** with no reading scoring **3** | 🟡 Low | Low score — monitor |
| **5+** or any reading scoring **3** | 🔴 High | Urgent clinical review |

How the app picks the action:

```mermaid
flowchart TD
    A["🩺 7 readings"] --> B["🧮 Score each reading"]
    B --> C["➕ Add the scores"]
    C --> D{"Any reading scored 3<br/>or total is 5+"}
    D -- Yes --> E["🚨 Urgent clinical review"]
    D -- No --> F{"Total is above 0?"}
    F -- Yes --> G["👀 Low score — monitor"]
    F -- No --> H["🟢 Normal"]

    classDef normal fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef monitor fill:#fef9c3,stroke:#ca8a04,color:#422006
    classDef urgent fill:#fee2e2,stroke:#dc2626,color:#450a0a
    class H normal
    class G monitor
    class E urgent
```

NEWS2 uses the Royal College of Physicians chart.[^1]

<details>
<summary>📊 <strong>Show the NEWS2 scoring chart</strong></summary>

| Reading | 3 | 2 | 1 | 0 | 1 | 2 | 3 |
|:--|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| Breathing rate (/min) | ≤8 | | 9–11 | 12–20 | | 21–24 | ≥25 |
| SpO₂ scale 1 (%) | ≤91 | 92–93 | 94–95 | ≥96 | | | |
| SpO₂ scale 2 (%) | ≤83 | 84–85 | 86–87 | 88–92 or ≥93 on air | 93–94 on oxygen | 95–96 on oxygen | ≥97 on oxygen |
| Systolic BP (mmHg) | ≤90 | 91–100 | 101–110 | 111–219 | | | ≥220 |
| Heart rate (/min) | ≤40 | | 41–50 | 51–90 | 91–110 | 111–130 | ≥131 |
| Consciousness | Confusion, Voice, Pain, Unresponsive | | | Alert | | | |
| Temperature (°C) | ≤35.0 | | 35.1–36.0 | 36.1–38.0 | 38.1–39.0 | ≥39.1 | |
| Oxygen | | On oxygen | | Room air | | | |

</details>

## 🧬 RDF and OWL Model

The ontology describes people, patients, symptoms, diseases, tests, medical history, risk levels, and treatments.

```mermaid
classDiagram
    direction LR
    class Patient {
      +string name
      +int age
      +decimal temperature
      +int heartRate
      +int respiratoryRate
      +int systolicBloodPressure
      +int spo2
      +int spo2Scale
      +string consciousness
      +boolean oxygen
    }
    Person <|-- Patient
    Patient --> Symptom : hasSymptom
    Patient --> Disease : hasDisease
    Patient --> MedicalTest : hasTest
    Patient --> MedicalHistory : hasMedicalHistory
    Patient --> RiskLevel : hasRiskLevel
    Disease --> Treatment : hasTreatment
```

<details>
<summary>🧾 <strong>See an example patient record</strong></summary>

```turtle
:patient_amira a :Patient ;
    rdfs:label "Amira" ;
    :hasAge 24 ;
    :hasTemperature 36.8 ;
    :hasHeartRate 76 ;
    :hasRespiratoryRate 18 ;
    :hasSystolicBloodPressure 115 ;
    :hasSpO2 97 ;
    :hasSpo2Scale 1 ;
    :hasConsciousness "Alert" ;
    :isReceivingOxygen false .
```

</details>

## 🧰 Tech Stack

| Layer | Tools |
|:--|:--|
| 🧠 Data and rules | Python, rdflib, RDF, OWL, Turtle |
| 🎨 Web app | HTML, CSS, JavaScript modules |
| 🗃️ Browser storage | IndexedDB, JSON export and import |
| 🚀 Hosting | GitHub Pages |

## 🏃 Quick Start

```bash
# 1. Install Python packages
pip install -r requirements.txt

# 2. Build patients.json from the RDF files
python3 build.py

# 3. Start the local web server
python3 -m http.server 8000
```

Open <http://localhost:8000> in your browser.

Press <kbd>Ctrl</kbd> + <kbd>C</kbd> in the terminal to stop the server.

## 💻 Add a Patient from the CLI

```bash
python3 add_patient.py "Nadia" --age 29 --temp 36.6 --hr 72 --rr 16 --sbp 118 --spo2 97
```

`add_patient.py` updates `patients.ttl` and rebuilds `patients.json`.

<details>
<summary>⚙️ <strong>Show CLI options</strong></summary>

| Option | What it does |
|:--|:--|
| `--age`, `--temp`, `--hr`, `--rr`, `--sbp`, `--spo2` | Required readings: age, temperature, heart rate, breathing rate, systolic blood pressure, and oxygen level. |
| `--oxygen` | Marks that the patient is on oxygen. |
| `--spo2-scale 2` | Uses the 88–92% oxygen range. |
| `--consciousness` | Alert, Confusion, Voice, Pain, or Unresponsive. |

</details>

> [!NOTE]
> `python3 build.py --check` checks that `patients.json` is up to date.

## 🧭 How It Works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="architecture.png">
    <source media="(prefers-color-scheme: light)" srcset="architecture-light.png">
    <img src="architecture-light.png" alt="Architecture">
  </picture>
</p>

1. 📥 `build.py` reads `ontology.ttl` and `patients.ttl`.
2. 🧠 It checks the patient data against the ontology and rules.
3. 🧮 It calculates the NEWS2 score, action, and abnormal readings.
4. 📦 It writes the data to `patients.json`.
5. 🖥️ The web app loads the data and saves changes in IndexedDB.

In the browser:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant App as app.js
    participant Score as scoring.js
    participant DB as IndexedDB
    User->>App: Add or edit patient
    App->>Score: Check readings and calculate NEWS2
    Score-->>App: Score, action, abnormal readings
    App->>DB: Save patient
    App-->>User: Update dashboard
```

## 📁 Files

| File | What it is |
|:--|:--|
| 🧬 `ontology.ttl` | OWL vocabulary and clinical terms |
| 🧾 `patients.ttl` | RDF/Turtle patient data |
| ⚙️ `build.py` | Checks the data, calculates NEWS2, and writes JSON |
| ⌨️ `add_patient.py` | Add a patient from the terminal |
| 💻 `index.html`, `styles.css` | Page layout and styles |
| 🧠 `scoring.js`, `app.js` | NEWS2 logic and web app code |
| 📦 `patients.json` | Patient data for the web app |
| 🖼️ `banner.png`, `readme-scores.png`, `readme-scores-light.png`, `architecture.png`, `architecture-light.png`, `live-demo.svg` | README images |
| 📋 `requirements.txt` | Python packages |
| 📄 `README.md`, `LICENSE`, `.nojekyll` | Docs, license, and hosting file |

## 🤝 Contributing

Ideas and pull requests are welcome — open an issue or fork the repo on [GitHub](https://github.com/tarek-dev-coder/medical-patient-monitor).

## 📄 License

MIT — see [LICENSE](LICENSE).

<h2 align="center">👤 Author</h2>

<p align="center">
  <a href="https://github.com/tarek-dev-coder"><img src="https://img.shields.io/badge/Author-Tarek%20Alliani-2F4B7C?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="Author-Tarek Alliani"></a>
  <a href="https://github.com/tarek-dev-coder"><img src="https://img.shields.io/badge/GitHub-tarek--dev--coder-181717?style=for-the-badge&logo=github&logoColor=F7DF1E" alt="GitHub-tarek-dev-coder"></a>
  <a href="mailto:tarek.alliani@univ-annaba.dz"><img src="https://img.shields.io/badge/Email-Contact-0078D4?style=for-the-badge&logo=gmail&logoColor=F7DF1E" alt="Email-Contact"></a>
</p>

[^1]: Royal College of Physicians. [National Early Warning Score (NEWS) 2](https://www.rcp.ac.uk/resources/national-early-warning-score-news-2/).
