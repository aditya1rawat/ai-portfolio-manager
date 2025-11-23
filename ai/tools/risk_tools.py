def simple_risk_flagger(question: str) -> str:
    q = question.lower()
    tags = []

    if "war" in q or "tension" in q or "conflict" in q:
        tags.append("geopolitical-risk")
    if "recession" in q or "slowdown" in q:
        tags.append("macro-risk")
    if "earnings" in q or "guidance" in q:
        tags.append("earnings-event")

    if not tags:
        tags.append("general-risk")

    return ", ".join(tags)
