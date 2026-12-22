#!/usr/bin/env python3
"""Add a patient with NEWS2 vital signs to patients.ttl, then rebuild.

Example:
    python3 add_patient.py "Nadia" --age 29 --temp 36.6 --hr 72 --rr 16 \
        --sbp 118 --spo2 97 --consciousness Alert

Example (on oxygen, COPD target 88-92%, SpO2 scale 2):
    python3 add_patient.py "Rania" --age 71 --temp 36.2 --hr 88 --rr 20 \
        --sbp 140 --spo2 91 --spo2-scale 2 --oxygen --consciousness Alert
"""
import argparse
import sys
from uuid import uuid4

from rdflib import Graph, Literal, RDF, RDFS, XSD

import build
from build import CONSCIOUSNESS_VALUES, LIMITS, NS, PATIENTS_FILE


def parse_args():
    parser = argparse.ArgumentParser(description="Add a patient to patients.ttl.")
    parser.add_argument("name", help="Patient name")
    parser.add_argument("--age", required=True, type=int)
    parser.add_argument("--temp", required=True, type=float, help="Temperature in °C")
    parser.add_argument("--hr", required=True, type=int, help="Heart rate /min")
    parser.add_argument("--rr", required=True, type=int, help="Respiratory rate /min")
    parser.add_argument("--sbp", required=True, type=int, help="Systolic blood pressure mmHg")
    parser.add_argument("--spo2", required=True, type=int, help="SpO2 percent")
    parser.add_argument("--spo2-scale", type=int, default=1, choices=(1, 2),
                        help="SpO2 scale: 1 for 94-98%% target, 2 for 88-92%%")
    parser.add_argument("--consciousness", default="Alert",
                        help="Alert, Confusion, Voice, Pain or Unresponsive")
    parser.add_argument("--oxygen", action="store_true", help="Patient is on oxygen")
    return parser.parse_args()


def check(label, value, limits):
    low, high = limits
    if not low <= value <= high:
        sys.exit(f"{label} must be between {low} and {high}.")


def main():
    args = parse_args()

    check("Age", args.age, LIMITS["age"])
    check("Temperature", args.temp, LIMITS["temperature"])
    check("Heart rate", args.hr, LIMITS["heartRate"])
    check("Respiratory rate", args.rr, LIMITS["respiratoryRate"])
    check("Systolic blood pressure", args.sbp, LIMITS["systolicBloodPressure"])
    check("SpO2", args.spo2, LIMITS["spo2"])

    name = args.name.strip()
    if not name:
        sys.exit("Name must not be empty.")
    if len(name) > 80:
        sys.exit("Name must be at most 80 characters.")
    consciousness_raw = args.consciousness.strip()
    by_casefold = {value.casefold(): value for value in CONSCIOUSNESS_VALUES}
    consciousness = by_casefold.get(consciousness_raw.casefold())
    if not consciousness:
        sys.exit("Consciousness must be one of: " + ", ".join(CONSCIOUSNESS_VALUES) + ".")

    graph = Graph().parse(PATIENTS_FILE, format="turtle")
    existing = set()
    for patient in graph.subjects(RDF.type, NS.Patient):
        label = graph.value(patient, RDFS.label)
        if label is not None:
            existing.add(str(label).casefold())
    if name.casefold() in existing:
        sys.exit(f"A patient named '{name}' already exists.")

    patient = NS["patient_" + uuid4().hex]
    graph.add((patient, RDF.type, NS.Patient))
    graph.add((patient, RDFS.label, Literal(name)))
    graph.add((patient, NS.hasAge, Literal(args.age, datatype=XSD.integer)))
    graph.add((patient, NS.hasTemperature, Literal(args.temp, datatype=XSD.decimal)))
    graph.add((patient, NS.hasHeartRate, Literal(args.hr, datatype=XSD.integer)))
    graph.add((patient, NS.hasRespiratoryRate, Literal(args.rr, datatype=XSD.integer)))
    graph.add((patient, NS.hasSystolicBloodPressure, Literal(args.sbp, datatype=XSD.integer)))
    graph.add((patient, NS.hasSpO2, Literal(args.spo2, datatype=XSD.integer)))
    graph.add((patient, NS.hasSpo2Scale, Literal(args.spo2_scale, datatype=XSD.integer)))
    graph.add((patient, NS.hasConsciousness, Literal(consciousness)))
    graph.add((patient, NS.isReceivingOxygen, Literal(args.oxygen, datatype=XSD.boolean)))

    graph.bind("", NS)
    text = graph.serialize(format="turtle")
    temp_file = PATIENTS_FILE.with_name(PATIENTS_FILE.name + ".tmp")
    temp_file.write_text(text, encoding="utf-8")
    temp_file.replace(PATIENTS_FILE)
    print(f"Added {name} ({patient}).")
    build.main([])


if __name__ == "__main__":
    main()