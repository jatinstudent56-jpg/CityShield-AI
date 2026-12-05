const scenarioFactors = {
  flood: 1.0,
  storm: 1.15,
  heatwave: 0.9,
  rainfall: 1.05
};

export function calculateScenarioRisk(building, intensity, scenario) {
  const factor = scenarioFactors[scenario] || 1;

  return Math.min(
    100,
    building.vulnerability * intensity / 100 * factor
  );
}