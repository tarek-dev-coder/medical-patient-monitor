import {
  LIMITS,
  normalizePatient,
  normalizeVitals,
  scoreNews2,
  validNumber,
} from './scoring.js';

document.title = 'Medical Patient Monitor';

const rows = document.querySelector('#patientRows');
const empty = document.querySelector('#empty');
const count = document.querySelector('#count');
const search = document.querySelector('#search');
const status = document.querySelector('#status');
const dialog = document.querySelector('#patientDialog');
const form = document.querySelector('#patientForm');
const dialogTitle = document.querySelector('#dialogTitle');
const formMessage = document.querySelector('#formMessage');
const importFile = document.querySelector('#importFile');

const DB_NAME = 'medical-patient-monitor';
const DB_VERSION = 1;
const STORE = 'patients';
const SEED_FLAG = 'pmon-seeded-v1';

let patients = [];
let query = '';
let editingId = null;
let statusTimer = null;

function showStatus(message) {
  if (!status) return;
  status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.textContent = ''; }, 4000);
}

function hasSeeded() {
  try {
    return localStorage.getItem(SEED_FLAG) === '1';
  } catch (error) {
    return false;
  }
}

function markSeeded() {
  try {
    localStorage.setItem(SEED_FLAG, '1');
  } catch (error) {
    // Storage can be unavailable in private or restricted contexts.
  }
}

function unmarkSeeded() {
  try {
    localStorage.removeItem(SEED_FLAG);
  } catch (error) {
    // Ignore storage restrictions; IndexedDB is still cleared.
  }
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Database is blocked by another tab.'));
  });
}

async function withStore(mode, work) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    let transaction;
    let request;
    try {
      transaction = db.transaction(STORE, mode);
      const store = transaction.objectStore(STORE);
      request = work(store);
    } catch (error) {
      db.close();
      reject(error);
      return;
    }
    let result;
    if (request) request.onsuccess = () => { result = request.result; };
    transaction.oncomplete = () => { db.close(); resolve(result); };
    transaction.onerror = () => { db.close(); reject(transaction.error); };
    transaction.onabort = () => { db.close(); reject(transaction.error); };
  });
}

const getAll = () => withStore('readonly', (store) => store.getAll());
const put = (patient) => withStore('readwrite', (store) => store.put(patient));
const remove = (id) => withStore('readwrite', (store) => store.delete(id));
const clearAll = () => withStore('readwrite', (store) => store.clear());

function putMany(items) {
  if (items.length === 0) return Promise.resolve();
  return openDatabase().then((db) => new Promise((resolve, reject) => {
    let transaction;
    try {
      transaction = db.transaction(STORE, 'readwrite');
      const store = transaction.objectStore(STORE);
      for (const item of items) store.put(item);
    } catch (error) {
      db.close();
      reject(error);
      return;
    }
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onerror = () => { db.close(); reject(transaction.error); };
    transaction.onabort = () => { db.close(); reject(transaction.error); };
  }));
}

function fallbackId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `patient-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function textCell(row, value) {
  const cell = document.createElement('td');
  cell.textContent = value || '—';
  row.append(cell);
  return cell;
}

function vitalsCell(vitals) {
  const cell = document.createElement('td');
  cell.className = 'vitals';
  const lines = [
    `${vitals.temperature.toFixed(1)} °C`,
    `${vitals.heartRate.toFixed(0)} /min`,
    `${vitals.respiratoryRate.toFixed(0)} /min`,
    `${vitals.systolicBloodPressure.toFixed(0)} mmHg`,
    `${vitals.spo2.toFixed(0)} % · scale ${vitals.spo2Scale} · ${vitals.oxygen ? 'oxygen' : 'air'}`,
    vitals.consciousness,
  ];
  for (const line of lines) {
    const lineCell = document.createElement('div');
    lineCell.textContent = line;
    cell.append(lineCell);
  }
  return cell;
}

function news2Cell(score) {
  const cell = document.createElement('td');
  cell.className = 'news2';
  const severity = score.action === 'Urgent clinical review'
    ? 'urgent'
    : score.action === 'Normal'
      ? 'normal'
      : 'monitor';
  const total = document.createElement('span');
  total.className = `score ${severity}`;
  total.textContent = String(score.total);
  const action = document.createElement('span');
  action.className = `action ${severity}`;
  action.textContent = score.action;
  cell.append(total, action);
  return cell;
}

function patientRow(patient) {
  const score = scoreNews2(patient.vitals);
  const row = document.createElement('tr');
  row.dataset.id = patient.id;

  const nameCell = document.createElement('td');
  const name = document.createElement('strong');
  name.textContent = patient.name;
  nameCell.append(name);
  row.append(nameCell);

  textCell(row, String(patient.age));
  row.append(vitalsCell(patient.vitals));
  row.append(news2Cell(score));

  const abnormal = document.createElement('td');
  if (score.abnormal.length === 0) {
    abnormal.textContent = '—';
    abnormal.className = 'empty-value';
  } else {
    for (const item of score.abnormal) {
      const badge = document.createElement('span');
      badge.className = item.score === 3 ? 'badge severe' : 'badge';
      badge.textContent = `${item.parameter} ${item.score}`;
      abnormal.append(badge);
    }
  }
  row.append(abnormal);

  const actions = document.createElement('td');
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'button small';
  edit.textContent = 'Edit';
  edit.dataset.action = 'edit';
  edit.dataset.id = patient.id;
  edit.setAttribute('aria-label', `Edit ${patient.name}`);
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'button small danger';
  del.textContent = 'Delete';
  del.dataset.action = 'delete';
  del.dataset.id = patient.id;
  del.setAttribute('aria-label', `Delete ${patient.name}`);
  actions.append(edit, del);
  row.append(actions);

  const labels = ['Patient', 'Age', 'Vitals', 'NEWS2', 'Abnormal parameters', 'Actions'];
  row.querySelectorAll('td').forEach((cell, index) => {
    cell.dataset.label = labels[index];
  });

  return row;
}

function render() {
  const filtered = patients.filter((patient) =>
    patient.name.toLowerCase().includes(query)
  );
  rows.replaceChildren(...filtered.map(patientRow));

  if (filtered.length === 0) {
    empty.hidden = false;
    empty.textContent = patients.length === 0
      ? 'No patients yet. Add one to get started.'
      : 'No patients match that search.';
  } else {
    empty.hidden = true;
  }

  const suffix = filtered.length === 1 ? 'patient' : 'patients';
  count.textContent = patients.length === filtered.length
    ? `${filtered.length} ${suffix}`
    : `${filtered.length} of ${patients.length} ${suffix}`;
}

async function seedFromJson() {
  try {
    const response = await fetch('patients.json', { headers: { Accept: 'application/json' } });
    if (!response.ok) return false;
    const data = await response.json();
    if (!Array.isArray(data)) return false;
    const patientsToSeed = data.map((row, index) => normalizePatient(row, index, fallbackId));
    await putMany(patientsToSeed);
    return true;
  } catch (error) {
    console.warn('Could not seed from patients.json', error);
    return false;
  }
}

async function loadPatients() {
  const stored = await getAll();
  if (stored.length > 0) return stored;
  if (hasSeeded()) return [];
  if (await seedFromJson()) markSeeded();
  return getAll();
}

async function refresh() {
  patients = await loadPatients();
  patients.sort((a, b) => a.name.localeCompare(b.name));
  render();
}

function openDialog() {
  form.reset();
  formMessage.textContent = '';
  editingId = null;
  dialogTitle.textContent = 'Add patient';
  dialog.showModal();
  form.elements.name.focus();
}

function openEditor(id) {
  const patient = patients.find((item) => item.id === id);
  if (!patient) return;
  editingId = id;
  form.reset();
  formMessage.textContent = '';
  form.elements.name.value = patient.name;
  form.elements.age.value = patient.age;
  form.elements.temperature.value = patient.vitals.temperature;
  form.elements.heartRate.value = patient.vitals.heartRate;
  form.elements.respiratoryRate.value = patient.vitals.respiratoryRate;
  form.elements.systolicBloodPressure.value = patient.vitals.systolicBloodPressure;
  form.elements.spo2.value = patient.vitals.spo2;
  form.elements.spo2Scale.value = String(patient.vitals.spo2Scale);
  form.elements.consciousness.value = patient.vitals.consciousness;
  form.elements.oxygen.checked = Boolean(patient.vitals.oxygen);
  dialogTitle.textContent = 'Edit patient';
  dialog.showModal();
  form.elements.name.focus();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formMessage.textContent = '';
  try {
    const vitals = normalizeVitals({
      temperature: form.elements.temperature.value,
      heartRate: form.elements.heartRate.value,
      respiratoryRate: form.elements.respiratoryRate.value,
      systolicBloodPressure: form.elements.systolicBloodPressure.value,
      spo2: form.elements.spo2.value,
      spo2Scale: form.elements.spo2Scale.value,
      consciousness: form.elements.consciousness.value,
      oxygen: form.elements.oxygen.checked,
    });

    const name = form.elements.name.value.trim();
    if (name.length < 1 || name.length > 80) {
      throw new Error('Name must be between 1 and 80 characters.');
    }
    const age = validNumber(form.elements.age.value, 'age', ...LIMITS.age, true);
    const wasEditing = Boolean(editingId);

    const patient = {
      id: editingId || fallbackId(),
      name,
      age,
      vitals,
    };
    await put(patient);
    form.reset();
    editingId = null;
    dialog.close();
    await refresh();
    showStatus(wasEditing ? `Updated ${name}.` : `Added ${name}.`);
  } catch (error) {
    formMessage.textContent = error.message;
  }
});

dialog.addEventListener('close', () => {
  editingId = null;
  formMessage.textContent = '';
});

rows.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'edit') openEditor(id);
  if (action === 'delete') {
    const patient = patients.find((item) => item.id === id);
    if (patient && window.confirm(`Delete ${patient.name}?`)) {
      try {
        await remove(id);
        await refresh();
        showStatus(`Deleted ${patient.name}.`);
      } catch (error) {
        window.alert(error.message);
      }
    }
  }
});

document.querySelector('#addPatient').addEventListener('click', openDialog);
document.querySelector('#cancelDialog').addEventListener('click', () => dialog.close());

search.addEventListener('input', () => {
  query = search.value.trim().toLowerCase();
  render();
});

document.addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
  if (dialog.open) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  event.preventDefault();
  search.focus();
});

document.querySelector('#exportPatients').addEventListener('click', () => {
  const payload = patients.map(({ id, name, age, vitals }) => ({ id, name, age, vitals }));
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'patients.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showStatus(`Exported ${payload.length} patients.`);
});

document.querySelector('#importPatients').addEventListener('click', () => importFile.click());

importFile.addEventListener('change', async () => {
  const file = importFile.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data)) throw new Error('Expected a JSON array of patients.');
    const patientsToImport = data.map((item, index) => normalizePatient(item, index, fallbackId));
    await putMany(patientsToImport);
    await refresh();
    showStatus(`Imported ${patientsToImport.length} patients.`);
  } catch (error) {
    window.alert(error.message);
  } finally {
    importFile.value = '';
  }
});

const resetButton = document.querySelector('#resetPatients');
if (resetButton) {
  resetButton.addEventListener('click', async () => {
    if (!window.confirm('Reset to the demo patients? This discards all local changes.')) return;
    try {
      await clearAll();
      unmarkSeeded();
      await refresh();
      showStatus(patients.length > 0 ? 'Demo patients restored.' : 'No demo patients loaded.');
    } catch (error) {
      window.alert(error.message);
    }
  });
}

refresh().catch((error) => {
  empty.hidden = false;
  empty.textContent = error.message;
});
