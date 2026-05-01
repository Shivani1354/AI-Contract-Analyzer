import requests
import os
import logging
import time
from dotenv import load_dotenv
from utils import split_clauses
from cuad_mapper import map_label_to_risk, get_risk_summary, ALL_CUAD_LABELS

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
load_dotenv()

CHAT_COMPLETIONS_API_URL = "https://router.huggingface.co/v1/chat/completions"
LLM_MODEL = "meta-llama/Meta-Llama-3-8B-Instruct"

API_TOKEN = os.getenv("HF_API_TOKEN")
headers = {"Authorization": f"Bearer {API_TOKEN}", "Content-Type": "application/json"}

def call_llm_with_retry(payload, retries=3, delay=3):
    for i in range(retries + 1):
        try:
            response = requests.post(CHAT_COMPLETIONS_API_URL, headers=headers, json=payload, timeout=60)
            response.raise_for_status()
            return response.json()
        except Exception:
            if i == retries: raise
            time.sleep(delay)

def detect_risk_from_text(clause):
    clause_lower = clause.lower()
    if any(k in clause_lower for k in ["without notice", "prior notice", "at any time"]):
        if "terminate" in clause_lower:
            return "HIGH", "Unilateral termination without notice.", ["terminate", "notice"]
    if "indemnify" in clause_lower and "mutual" not in clause_lower:
        return "HIGH", "Broad or one-sided indemnification.", ["indemnify"]
    if any(k in clause_lower for k in ["not be liable", "shall not be liable", "no liability"]):
        return "HIGH", "Total exclusion or high liability risk.", ["liability"]
    if "arbitration" in clause_lower and any(k in clause_lower for k in ["waive", "rights", "jury"]):
        return "MEDIUM", "Mandatory Arbitration & Court Waiver.", ["arbitration"]
    if "governing law" in clause_lower or "laws of" in clause_lower:
        return "MEDIUM", "Governing Law & Jurisdiction.", ["governing law"]

    try:
        labels_str = ", ".join(ALL_CUAD_LABELS)
        payload = {
            "model": LLM_MODEL,
            "messages": [{"role": "system", "content": f"Categorize this legal clause into one of: {labels_str}. Reply with only the label name."},
                         {"role": "user", "content": clause}],
            "max_tokens": 20, "temperature": 0.0
        }
        data = call_llm_with_retry(payload)
        ans = data["choices"][0]["message"]["content"].strip().strip("'\"")
        match = next((l for l in ALL_CUAD_LABELS if l.lower() in ans.lower()), None)
        if not match: return "LOW", "Standard Clause", []
        risk = map_label_to_risk(match)
        return risk, get_risk_summary(match), [match.split(" ")[-1].lower()] if risk != "LOW" else []
    except Exception: return "LOW", "Standard Clause", []

def generate_reason(clause, risk_summary):
    try:
        payload = {
            "model": LLM_MODEL,
            "messages": [{"role": "system", "content": f"Explain in one short sentence why this {risk_summary} clause is risky for the person signing it."},
                         {"role": "user", "content": clause}],
            "max_tokens": 80, "temperature": 0.7
        }
        data = call_llm_with_retry(payload)
        return data["choices"][0]["message"]["content"].strip()
    except Exception: return "This clause creates a legal imbalance that could expose the signer to costs."

def generate_rewrite(clause, risk_summary):
    try:
        payload = {
            "model": LLM_MODEL,
            "messages": [{"role": "system", "content": f"Rewrite this {risk_summary} clause to be fair and balanced. Provide only the 1-2 sentence rewrite."},
                         {"role": "user", "content": clause}],
            "max_tokens": 150, "temperature": 0.7
        }
        data = call_llm_with_retry(payload)
        return data["choices"][0]["message"]["content"].strip().strip("'\"")
    except Exception: return "Both parties shall negotiate this provision to ensure mutual protection."

def analyze_contract(text):
    if not text or len(text.strip()) < 10: return []
    clauses = split_clauses(text)
    output = []
    for clause in clauses:
        risk_level, risk_summary, highlights = detect_risk_from_text(clause)
        if risk_level != "LOW":
            time.sleep(1.0)
            reason = generate_reason(clause, risk_summary)
            rewrite = generate_rewrite(clause, risk_summary)
            output.append({"clause": clause, "risk_level": risk_level, "risk_summary": risk_summary, "highlight": highlights, "reason": reason, "safer_rewrite": rewrite})
    return output if output else [{"clause": "Full Document", "risk_level": "LOW", "risk_summary": "All Clear", "highlight": [], "reason": "No major risks detected.", "safer_rewrite": ""}]
