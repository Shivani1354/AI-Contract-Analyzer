import re

def split_clauses(text):
    """
    Splits contract text based on numbered sections and filters out titles/headers.
    """
    # 1. Clean meta-data
    text = re.sub(r'Generated with https?://\S+', '', text)
    text = re.sub(r'\d{1,2}/\d{1,2}/\d{2,4}, \d{1,2}:\d{2} [AP]M', '', text)

    # 2. Find where the first clause starts (e.g., "1. ")
    first_clause_match = re.search(r'\d+\.\s+[A-Z]', text)

    if first_clause_match:
        # Ignore everything before the first "1. " (the title/header)
        text = text[first_clause_match.start():]

    # 3. Split by section markers
    pattern = r'(?=\d+\.\s+[A-Z])'
    clauses = re.split(pattern, text)

    final_clauses = []
    for c in clauses:
        clean_c = c.strip()
        # Keep meaningful clauses only
        if len(clean_c) > 20:
            final_clauses.append(clean_c)

    return final_clauses
