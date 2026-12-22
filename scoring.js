export const LIMITS = Object.freeze({
  temperature: Object.freeze([30, 45]),
  heartRate: Object.freeze([20, 300]),
  respiratoryRate: Object.freeze([1, 100]),
  systolicBloodPressure: Object.freeze([50, 300]),
  spo2: Object.freeze([50, 100]),
  age: Object.freeze([0, 130]),
});

export const CONSCIOUSNESS_VALUES = Object.freeze([
  'Alert', 'Confusion', 'Voice', 'Pain', 'Unresponsive',
]);

export function validNumber(value, name, min, max, integer = false) {
  if (value === null || value === undefined || typeof value === 'boolean'
    || (typeof value === 'string' && value.trim() === '')
    || (typeof value !== 'number' && typeof value !== 'string')) {
    throw new Error(`${name} must be a number.`);
  }
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    throw new Error(`${name} must be between ${min} and ${max}.`);
  }
  if (integer && !Number.isInteger(number)) {
    throw new Error(`${name} must be a whole number.`);
  }
  return number;
}

export function normalizeVitals(vitals, label = '') {
  if (!vitals || typeof vitals !== 'object' || Array.isArray(vitals)) {
    throw new Error(`${label}Each patient needs vitals.`);
  }
  const temperature = validNumber(vitals.temperature, `${label}temperature`, ...LIMITS.temperature);
  const heartRate = validNumber(vitals.heartRate, `${label}heartRate`, ...LIMITS.heartRate);
  const respiratoryRate = validNumber(
    vitals.respiratoryRate, `${label}respiratoryRate`, ...LIMITS.respiratoryRate,
  );
  const systolicBloodPressure = validNumber(
    vitals.systolicBloodPressure,
    `${label}systolicBloodPressure`,
    ...LIMITS.systolicBloodPressure,
  );
  const spo2 = validNumber(vitals.spo2, `${label}spo2`, ...LIMITS.spo2);
  const spo2Scale = Number(vitals.spo2Scale);
  if (![1, 2].includes(spo2Scale)) {
    throw new Error(`${label}SpO2 scale must be 1 or 2.`);
  }
  const consciousness = String(vitals.consciousness ?? '').trim();
  if (!CONSCIOUSNESS_VALUES.includes(consciousness)) {
    throw new Error(`${label}Choose a valid consciousness value.`);
  }
  if (typeof vitals.oxygen !== 'boolean') {
    throw new Error(`${label}Oxygen must be true or false.`);
  }
  return {
    temperature,
    heartRate,
    respiratoryRate,
    systolicBloodPressure,
    spo2,
    spo2Scale,
    consciousness,
    oxygen: vitals.oxygen,
  };
}

export function normalizePatient(item, index, makeId) {
  const label = `Patient ${index + 1}: `;
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    throw new Error(`${label}expected an object.`);
  }
  const name = String(item.name ?? '').trim();
  if (name.length < 1 || name.length > 80) {
    throw new Error(`${label}name must be between 1 and 80 characters.`);
  }
  const age = validNumber(item.age, `${label}age`, ...LIMITS.age, true);
  const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : makeId();
  return {
    id,
    name,
    age,
    vitals: normalizeVitals(item.vitals, label),
  };
}

export function scoreTemperature(value) {
  if (value <= 35.0) return 3;
  if (value <= 36.0) return 1;
  if (value <= 38.0) return 0;
  if (value <= 39.0) return 1;
  if (value <= 40.0) return 2;
  return 3;
}

export function scoreRespiratoryRate(value) {
  if (value <= 8) return 3;
  if (value <= 11) return 1;
  if (value <= 20) return 0;
  if (value <= 24) return 2;
  return 3;
}

export function scoreHeartRate(value) {
  if (value <= 40) return 3;
  if (value <= 50) return 1;
  if (value <= 90) return 0;
  if (value <= 110) return 1;
  if (value <= 130) return 2;
  return 3;
}

export function scoreSystolicBloodPressure(value) {
  if (value <= 90) return 3;
  if (value <= 100) return 2;
  if (value <= 110) return 1;
  if (value <= 219) return 0;
  return 3;
}

export function scoreSpo2(value, scale, oxygen) {
  if (scale === 2) {
    if (value <= 83) return 3;
    if (value <= 85) return 2;
    if (value <= 87) return 1;
    if (value <= 92) return 0;
    if (oxygen) {
      if (value <= 94) return 1;
      if (value <= 96) return 2;
      return 3;
    }
    return 0;
  }
  if (value <= 91) return 3;
  if (value <= 93) return 2;
  if (value <= 95) return 1;
  return 0;
}

export function scoreNews2(vitals) {
  const items = [];

  function add(parameter, score, detail) {
    items.push({ parameter, score, detail });
  }

  add('Respiratory rate', scoreRespiratoryRate(vitals.respiratoryRate),
    `${vitals.respiratoryRate.toFixed(0)}/min`);
  add('SpO2', scoreSpo2(vitals.spo2, vitals.spo2Scale, vitals.oxygen),
    `${vitals.spo2.toFixed(0)}% (scale ${vitals.spo2Scale}${
      vitals.oxygen ? ', oxygen' : ', air'
    })`);
  add('Systolic BP', scoreSystolicBloodPressure(vitals.systolicBloodPressure),
    `${vitals.systolicBloodPressure.toFixed(0)} mmHg`);
  add('Heart rate', scoreHeartRate(vitals.heartRate),
    `${vitals.heartRate.toFixed(0)}/min`);
  add('Consciousness',
    vitals.consciousness.trim().toLowerCase() === 'alert' ? 0 : 3,
    vitals.consciousness);
  add('Temperature', scoreTemperature(vitals.temperature),
    `${vitals.temperature.toFixed(1)} °C`);
  add('Oxygen', vitals.oxygen ? 2 : 0,
    vitals.oxygen ? 'oxygen' : 'air');

  const total = items.reduce((sum, item) => sum + item.score, 0);
  const severe = items.some((item) => item.score === 3);
  const action = total >= 5 || severe
    ? 'Urgent clinical review'
    : total > 0
      ? 'Low score — monitor'
      : 'Normal';

  return {
    total,
    action,
    abnormal: items.filter((item) => item.score > 0),
  };
}
