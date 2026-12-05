import { calculateScenarioRisk } from "../utils/riskEngine";
import {
ResponsiveContainer,
BarChart,
Bar,
XAxis,
YAxis,
Tooltip,
CartesianGrid,
PieChart,
Pie,
Cell
} from "recharts";

const COLORS = ["#00e5ff", "#ffae42", "#ff5252"];

export default function RiskAnalytics({ buildings, intensity, scenario }) {
  const scenarioNames = {
  flood: "Flood",
  storm: "Storm",
  heatwave: "Heatwave",
  rainfall: "Heavy Rainfall"
};
const data = [
{
name: "Low Risk",
count: buildings.filter(
b => calculateScenarioRisk(b, intensity, scenario) < 40
).length
},
{
name: "Medium Risk",
count: buildings.filter(b => {
const risk = calculateScenarioRisk(b, intensity, scenario);
return risk >= 40 && risk < 70;
}).length
},
{
name: "High Risk",
count: buildings.filter(
b => calculateScenarioRisk(b, intensity, scenario) >= 70
).length
}
];

return (
<section className="analytics-section">
<div className="analytics-heading">
<span>LIVE MONITORING</span>
<h2>Risk Analytics Dashboard</h2>
<p>Building risk distribution based on simulated {scenarioNames[scenario]}.</p>
</div>

  <div className="analytics-grid">
    <div className="analytics-card">
      <h3>Risk Distribution</h3>

      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>

    <div className="analytics-card">
      <h3>Risk Overview</h3>

      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={95}
            label
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>

  <p className="analytics-note">
    Demo simulation only — values are not real-world predictions.
  </p>
</section>

);
}