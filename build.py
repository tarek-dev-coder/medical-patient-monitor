#!/usr/bin/env python3
"""Build patients.json for the static site.

Reads patients.ttl (patient data) and ontology.ttl (clinical vocabulary),
checks that the data only uses terms declared in the ontology, validates
patient fields, and computes NEWS2 for each patient from the Royal College
of Physicians chart.

NEWS2 is a deterioration/early-warning score, not a diagnosis. It supports
clinical review; it does not replace assessment by a clinician, and local
escalation policy applies.

Usage: python3 build.py [--check]
"""
import argparse
from json import dumps
from math import isfinite
from pathlib import Path

from rdflib import Graph, Literal, Namespace, RDF, RDFS
from rdflib.namespace import OWL

ROOT = Path(__file__).resolve().parent
ONTOLOGY_FILE = ROOT / "ontology.ttl"
PATIENTS_FILE = ROOT / "patients.ttl"
OUTPUT_FILE = ROOT / "patients.json"

NS = Namespace("http://example.org/medical#")

LIMITS = {
    "age": (0, 130),
    "temperature": (30.0, 45.0),
    "heartRate": (20, 300),
    "respiratoryRate": (1, 100),
    "systolicBloodPressure": (50, 300),
    "spo2": (50, 100),
}
CONSCIOUSNESS_VALUES = ("Alert", "Confusion", "Voice", "Pain", "Unresponsive")


def load_graph(path):
    return Graph().parse(path, format="turtle")


def local_name(term):
    return str(term).rsplit("#", 1)[-1].rsplit("/", 1)[-1]


def name_of(graph, patient):
    label = graph.value(patient, RDFS.label)
    if label is None or not str(label).strip():
        raise ValueError(f"Patient '{local_name(patient)}' is missing rdfs:label.")
    name = str(label).strip()
    if len(name) > 80:
        raise ValueError(f"Patient name for '{local_name(patient)}' must be at most 80 characters.")
    return name


def check_model(ontology, data):
    """Reject data that uses undeclared properties, classes, or wrong value kinds."""
    datatype_properties = set(ontology.subjects(RDF.type, OWL.DatatypeProperty))
    object_properties = set(ontology.subjects(RDF.type, OWL.ObjectProperty))
    declared_properties = datatype_properties | object_properties
    declared_classes = set(ontology.subjects(RDF.type, OWL.Class))

    used_properties = {predicate for _, predicate, _ in data}
    used_properties -= {RDF.type, RDFS.label}
    unknown = sorted(local_name(p) for p in used_properties - declared_properties)
    if unknown:
        raise ValueError("Data uses properties missing from ontology.ttl: " + ", ".join(unknown))

    used_types = set(data.objects(None, RDF.type))
    unknown_types = sorted(local_name(t) for t in used_types - declared_classes)
    if unknown_types:
        raise ValueError("Data uses types missing from ontology.ttl: " + ", ".join(unknown_types))

    for _, predicate, obj in data:
        if predicate in datatype_properties and not isinstance(obj, Literal):
            raise ValueError(f"Property '{local_name(predicate)}' expects a literal value.")
        if predicate in object_properties and isinstance(obj, Literal):
            raise ValueError(f"Property '{local_name(predicate)}' expects a resource value.")


def _number(graph, patient, property_name):
    value = graph.value(patient, NS[property_name])
    if value is None:
        raise ValueError(f"'{name_of(graph, patient)}' is missing {property_name}.")
    try:
        number = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"'{property_name}' for '{name_of(graph, patient)}' is not a number.") from None
    if not isfinite(number):
        raise ValueError(f"'{property_name}' for '{name_of(graph, patient)}' is not a finite number.")
    return number


def _checked_number(graph, patient, property_name, limits):
    value = _number(graph, patient, property_name)
    low, high = limits
    if not low <= value <= high:
        raise ValueError(
            f"'{property_name}' for '{name_of(graph, patient)}' must be between {low} and {high}."
        )
    return value


def _integer(graph, patient, property_name, low=None, high=None):
    value = _number(graph, patient, property_name)
    if not value.is_integer():
        raise ValueError(f"'{property_name}' for '{name_of(graph, patient)}' must be a whole number.")
    value = int(value)
    if (low is not None and value < low) or (high is not None and value > high):
        raise ValueError(
            f"'{property_name}' for '{name_of(graph, patient)}' must be between {low} and {high}."
        )
    return value


def _boolean(graph, patient, property_name):
    value = graph.value(patient, NS[property_name])
    if value is None:
        raise ValueError(f"'{name_of(graph, patient)}' is missing {property_name}.")
    text = str(value).strip().lower()
    if text in ("true", "1", "yes"):
        return True
    if text in ("false", "0", "no"):
        return False
    raise ValueError(f"'{property_name}' for '{name_of(graph, patient)}' must be true or false.")


def _consciousness(graph, patient):
    value = graph.value(patient, NS.hasConsciousness)
    if value is None:
        raise ValueError(f"'{name_of(graph, patient)}' is missing hasConsciousness.")
    text = str(value).strip()
    for allowed in CONSCIOUSNESS_VALUES:
        if text.casefold() == allowed.casefold():
            return allowed
    raise ValueError(
        f"'hasConsciousness' for '{name_of(graph, patient)}' must be one of: "
        + ", ".join(CONSCIOUSNESS_VALUES)
        + "."
    )


# --- NEWS2 chart (Royal College of Physicians, NEWS2) -----------------------
# Six physiological parameters score 0-3 each; oxygen scores 0 or 2.
# Total range 0-20.

def _score_temperature(value):
    if value <= 35.0:
        return 3
    if value <= 36.0:
        return 1
    if value <= 38.0:
        return 0
    if value <= 39.0:
        return 1
    return 2


def _score_respiratory_rate(value):
    if value <= 8:
        return 3
    if value <= 11:
        return 1
    if value <= 20:
        return 0
    if value <= 24:
        return 2
    return 3


def _score_heart_rate(value):
    if value <= 40:
        return 3
    if value <= 50:
        return 1
    if value <= 90:
        return 0
    if value <= 110:
        return 1
    if value <= 130:
        return 2
    return 3


def _score_systolic_bp(value):
    if value <= 90:
        return 3
    if value <= 100:
        return 2
    if value <= 110:
        return 1
    if value <= 219:
        return 0
    return 3


def _score_spo2(value, scale, oxygen):
    if scale == 2:
        if value <= 83:
            return 3
        if value <= 85:
            return 2
        if value <= 87:
            return 1
        if value <= 92:
            return 0  # 88-92% target range, whether on air or oxygen
        if oxygen:
            if value <= 94:
                return 1
            if value <= 96:
                return 2
            return 3
        return 0
    if value <= 91:
        return 3
    if value <= 93:
        return 2
    if value <= 95:
        return 1
    return 0


def score_news2(vitals):
    items = []

    def add(parameter, score, detail):
        items.append({"parameter": parameter, "score": score, "detail": detail})

    add("Respiratory rate", _score_respiratory_rate(vitals["respiratoryRate"]),
        f'{vitals["respiratoryRate"]:.0f}/min')
    add("SpO2", _score_spo2(vitals["spo2"], vitals["spo2Scale"], vitals["oxygen"]),
        f'{vitals["spo2"]:.0f}% (scale {vitals["spo2Scale"]}'
        f'{", oxygen" if vitals["oxygen"] else ", air"})')
    add("Systolic BP", _score_systolic_bp(vitals["systolicBloodPressure"]),
        f'{vitals["systolicBloodPressure"]:.0f} mmHg')
    add("Heart rate", _score_heart_rate(vitals["heartRate"]),
        f'{vitals["heartRate"]:.0f}/min')
    add("Consciousness", 0 if vitals["consciousness"].strip().lower() == "alert" else 3,
        vitals["consciousness"])
    add("Temperature", _score_temperature(vitals["temperature"]),
        f'{vitals["temperature"]:.1f} °C')
    add("Oxygen", 2 if vitals["oxygen"] else 0,
        "oxygen" if vitals["oxygen"] else "air")

    total = sum(item["score"] for item in items)
    severe = any(item["score"] == 3 for item in items)
    if total >= 5 or severe:
        action = "Urgent clinical review"
    elif total > 0:
        action = "Low score — monitor"
    else:
        action = "Normal"
    return {
        "total": total,
        "action": action,
        "abnormal": [item for item in items if item["score"] > 0],
    }


def rows_from_data(data):
    rows = []
    seen_names = set()
    for patient in data.subjects(RDF.type, NS.Patient):
        name = name_of(data, patient)
        key = name.casefold()
        if key in seen_names:
            raise ValueError(f"Duplicate patient name: '{name}'.")
        seen_names.add(key)

        age = _integer(data, patient, "hasAge", *LIMITS["age"])
        vitals = {
            "temperature": _checked_number(data, patient, "hasTemperature", LIMITS["temperature"]),
            "heartRate": _checked_number(data, patient, "hasHeartRate", LIMITS["heartRate"]),
            "respiratoryRate": _checked_number(
                data, patient, "hasRespiratoryRate", LIMITS["respiratoryRate"]
            ),
            "systolicBloodPressure": _checked_number(
                data, patient, "hasSystolicBloodPressure", LIMITS["systolicBloodPressure"]
            ),
            "spo2": _checked_number(data, patient, "hasSpO2", LIMITS["spo2"]),
            "spo2Scale": _integer(data, patient, "hasSpo2Scale", 1, 2),
            "consciousness": _consciousness(data, patient),
            "oxygen": _boolean(data, patient, "isReceivingOxygen"),
        }
        score = score_news2(vitals)
        rows.append({
            "id": str(patient),
            "name": name,
            "age": age,
            "vitals": vitals,
            "news2": {
                "total": score["total"],
                "action": score["action"],
                "abnormal": score["abnormal"],
            },
        })
    return sorted(rows, key=lambda row: row["name"].casefold())


def build_rows():
    ontology = load_graph(ONTOLOGY_FILE)
    data = load_graph(PATIENTS_FILE)
    check_model(ontology, data)
    return rows_from_data(data)


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description="Build patients.json from the RDF files.")
    parser.add_argument(
        "--check",
        action="store_true",
        help="verify patients.json is up to date without writing it",
    )
    return parser.parse_args(argv)


def main(argv=None):
    args = parse_args(argv)
    rows = build_rows()
    content = dumps(rows, indent=2, ensure_ascii=False) + "\n"
    if args.check:
        if not OUTPUT_FILE.exists() or OUTPUT_FILE.read_text(encoding="utf-8") != content:
            raise SystemExit("patients.json is out of date; run python3 build.py")
        print(f"{OUTPUT_FILE.name}: up to date ({len(rows)} patients)")
        return
    temp_file = OUTPUT_FILE.with_name(OUTPUT_FILE.name + ".tmp")
    temp_file.write_text(content, encoding="utf-8")
    temp_file.replace(OUTPUT_FILE)
    print(f"{OUTPUT_FILE.name}: {len(rows)} patients")


if __name__ == "__main__":
    main()