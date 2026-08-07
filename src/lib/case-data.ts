import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

export function readPolicyFile(): string {
  return fs.readFileSync(path.join(DATA_DIR, "policy.md"), "utf-8");
}

export function readRequisitionFile(): Record<string, unknown> {
  const raw = fs.readFileSync(path.join(DATA_DIR, "requisition.json"), "utf-8");
  return JSON.parse(raw);
}

export function readClinicalDocumentFile(): Record<string, unknown> {
  const raw = fs.readFileSync(
    path.join(DATA_DIR, "clinical-document.json"),
    "utf-8"
  );
  return JSON.parse(raw);
}

export function listAvailableDocuments(): {
  id: string;
  name: string;
  type: string;
  file: string;
}[] {
  return [
    {
      id: "policy",
      name: "UHC Medical Policy 2026T0589AA — Whole Exome and Whole Genome Sequencing",
      type: "Payer Medical Policy",
      file: "policy.md",
    },
    {
      id: "requisition",
      name: "Test Requisition REQ-2026-0004821",
      type: "Lab Test Requisition (includes prior authorization denial)",
      file: "requisition.json",
    },
    {
      id: "clinical-document",
      name: "Clinical Genetics Consultation Note — DOC-55019",
      type: "Clinical Document (attached to requisition)",
      file: "clinical-document.json",
    },
  ];
}
