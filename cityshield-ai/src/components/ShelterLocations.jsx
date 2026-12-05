import { useState } from "react";

const shelters = [
{
id: 1,
name: "Central Relief Center",
location: "North District",
capacity: 500,
occupied: 320,
status: "OPEN"
},
{
id: 2,
name: "Community Safe Zone",
location: "East District",
capacity: 300,
occupied: 180,
status: "OPEN"
},
{
id: 3,
name: "Emergency Shelter Alpha",
location: "West District",
capacity: 200,
occupied: 200,
status: "FULL"
},
{
id: 4,
name: "City Relief Hub",
location: "South District",
capacity: 400,
occupied: 150,
status: "OPEN"
}
];

export default function ShelterLocations() {
const [selected, setSelected] = useState(null);

return (
<section className="shelter-section">
<span className="shelter-label">EMERGENCY MANAGEMENT</span>
<h2>Emergency Shelter Network</h2>
<p>Explore simulated emergency shelter locations and capacity.</p>

  <div className="shelter-grid">
    {shelters.map((shelter) => {
      const available = shelter.capacity - shelter.occupied;
      const percentage = (shelter.occupied / shelter.capacity) * 100;

      return (
        <div
          className={`shelter-card ${selected === shelter.id ? "selected" : ""}`}
          key={shelter.id}
          onClick={() => setSelected(
            selected === shelter.id ? null : shelter.id
          )}
        >
          <div className="shelter-card-top">
            <span>📍 {shelter.location}</span>
            <span className={`shelter-status ${shelter.status.toLowerCase()}`}>
              {shelter.status}
            </span>
          </div>

          <h3>{shelter.name}</h3>

          <div className="shelter-capacity">
            <span>Occupancy</span>
            <strong>{shelter.occupied}/{shelter.capacity}</strong>
          </div>

          <div className="shelter-progress">
            <div style={{ width: `${percentage}%` }} />
          </div>

          {selected === shelter.id && (
            <div className="shelter-details">
              <p>Available Spaces: <strong>{available}</strong></p>
              <p>Total Capacity: <strong>{shelter.capacity}</strong></p>
              <p>Occupancy: <strong>{percentage.toFixed(0)}%</strong></p>
            </div>
          )}

          <button className="shelter-view-btn">
            {selected === shelter.id ? "Hide Details" : "View Details"}
          </button>
        </div>
      );
    })}
  </div>

  <small>Demo data only — these are not verified real-world shelters.</small>
</section>

);
}