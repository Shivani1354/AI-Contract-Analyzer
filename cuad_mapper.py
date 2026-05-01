# This dictionary maps the 41 CUAD labels to our internal risk categories.

CUAD_RISK_MAP = {
    # --- HIGH RISK ---
    "Termination for Convenience": "HIGH",
    "Indemnification": "HIGH",
    "Cap on Liability": "HIGH",
    "Liquidated Damages": "HIGH",
    "Warranty": "HIGH",
    "Unconscionable": "HIGH",

    # --- MEDIUM RISK ---
    "Non-Compete": "MEDIUM",
    "Exclusivity": "MEDIUM",
    "No-Solicit of Employees": "MEDIUM",
    "Competitive Restriction Exception": "MEDIUM",
    "Assignment": "MEDIUM",
    "Change of Control": "MEDIUM",
    "Anti-Assignment": "MEDIUM",
    "Covenant Not to Sue": "MEDIUM",
    "Intellectual Property": "MEDIUM",
    "Confidentiality": "MEDIUM",
    "Governing Law": "MEDIUM",
    "Choice of Law": "MEDIUM",
    "Venue": "MEDIUM",

    # --- LOW RISK ---
    "Document Name": "LOW",
    "Parties": "LOW",
    "Agreement Date": "LOW",
    "Effective Date": "LOW",
    "Expiration Date": "LOW",
    "Renewal Term": "LOW",
    "Notice Period to Terminate Renewal": "LOW",
    "Most Favored Nation": "LOW",
    "Non-Disparagement": "LOW",
    "Right of First Refusal/Offer/Negotiation": "LOW",
    "Waiver of Jury Trial": "LOW",
    "Notices": "LOW",
    "Remedies": "LOW",
    "Entire Agreement": "LOW",
    "Severability": "LOW",
    "Force Majeure": "LOW",
    "No Third Party Beneficiaries": "LOW",
    "Insurance": "LOW",
    "Continuing Obligations": "LOW",
    "Post-Termination Services": "LOW",
    "Audits": "LOW",
    "Affiliate": "LOW",
}

# List of all 41 CUAD labels for the classifier
ALL_CUAD_LABELS = list(CUAD_RISK_MAP.keys())

def map_label_to_risk(label):
    return CUAD_RISK_MAP.get(label, "LOW")

def get_risk_summary(label):
    return label.replace("_", " ").title()
