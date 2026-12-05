def analyze_disaster(data):

    scenario = data.get("scenario", "flood").lower()
    intensity = data.get("intensity", 0)
    affected = data.get("affected_buildings", 0)
    average_risk = data.get("average_risk", 0)

    scenarios = {
        "flood": {
            "name": "Flood",
            "factor": 1.0,
            "recommendations": [
                "Review simulated flood-vulnerable buildings.",
                "Check sample shelter availability.",
                "Monitor simulated water-risk levels."
            ]
        },

        "storm": {
            "name": "Storm",
            "factor": 1.15,
            "recommendations": [
                "Review buildings marked as storm-vulnerable.",
                "Inspect simulated infrastructure risks.",
                "Review sample shelter readiness."
            ]
        },

        "heatwave": {
            "name": "Heatwave",
            "factor": 0.9,
            "recommendations": [
                "Review simulated heat-vulnerable areas.",
                "Check sample cooling-center availability.",
                "Review water-access planning."
            ]
        },

        "rainfall": {
            "name": "Heavy Rainfall",
            "factor": 1.05,
            "recommendations": [
                "Review simulated rainfall-risk areas.",
                "Monitor sample drainage-risk indicators.",
                "Check sample shelter availability."
            ]
        }
    }

    selected = scenarios.get(scenario, scenarios["flood"])

    adjusted_risk = min(
        100,
        average_risk * selected["factor"]
    )

    if adjusted_risk >= 70:
        level = "HIGH"
    elif adjusted_risk >= 40:
        level = "MEDIUM"
    else:
        level = "LOW"

    return {
        "scenario": selected["name"],
        "level": level,
        "summary": f"{selected['name']} simulation analysis completed.",
        "intensity": intensity,
        "affected_buildings": affected,
        "average_risk": round(adjusted_risk, 2),
        "recommendations": selected["recommendations"],
        "demo_mode": True
    }