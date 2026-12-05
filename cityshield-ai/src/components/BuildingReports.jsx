import { calculateScenarioRisk } from "../utils/riskEngine";
import { useState } from "react";

export default function BuildingReports({ buildings, intensity, scenario }) {
const [filter, setFilter] = useState("ALL");
const [search, setSearch] = useState("");

const reports = buildings.map((building, index) => {
const risk = calculateScenarioRisk(building, intensity, scenario);

return {
  id: building.id ?? index + 1,
  vulnerability: building.vulnerability,
  risk,
  status: risk >= 70 ? "HIGH" : risk >= 40 ? "MEDIUM" : "LOW"
};

});

const filteredReports = reports.filter((building) => {
const matchesFilter =
filter === "ALL" || building.status === filter;

const matchesSearch = String(building.id)
  .toLowerCase()
  .includes(search.toLowerCase());

return matchesFilter && matchesSearch;

});

return (
<section className="building-reports">
<div className="report-heading">
<span>BUILDING MONITORING</span>
<h2>Building-wise Risk Reports</h2>
<p>Simulated risk assessment of monitored buildings.</p>
</div>

  <div className="report-controls">
    <input
      placeholder="Search Building ID..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />

    <select
      value={filter}
      onChange={(e) => setFilter(e.target.value)}
    >
      <option value="ALL">All Risks</option>
      <option value="LOW">Low Risk</option>
      <option value="MEDIUM">Medium Risk</option>
      <option value="HIGH">High Risk</option>
    </select>
  </div>

  <div className="report-table-wrapper">
    <table className="report-table">
      <thead>
        <tr>
          <th>Building ID</th>
          <th>Vulnerability</th>
          <th>Risk Score</th>
          <th>Status</th>
        </tr>
      </thead>

      <tbody>
        {filteredReports.map((building) => (
          <tr key={building.id}>
            <td>BLD-{String(building.id).padStart(3, "0")}</td>
            <td>{building.vulnerability}%</td>
            <td>{building.risk.toFixed(1)}</td>
            <td>
              <span className={`risk-badge ${building.status.toLowerCase()}`}>
                {building.status}
              </span>
            </td>
          </tr>
        ))}

        {filteredReports.length === 0 && (
          <tr>
            <td colSpan="4">No buildings found.</td>
          </tr>
        )}
      </tbody>
    </table>
  </div>

  <p className="report-note">
    All scores are simulated demo values.
  </p>
</section>

);
}