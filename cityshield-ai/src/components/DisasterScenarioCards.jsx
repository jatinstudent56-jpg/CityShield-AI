import { motion } from "framer-motion";
import {
Waves,
Wind,
Sun,
CloudRain
} from "lucide-react";

const scenarios = [
{
id: "flood",
name: "Flood",
description: "Simulate rising water levels",
icon: Waves,
color: "#00c8ff"
},
{
id: "storm",
name: "Storm",
description: "Simulate severe storm conditions",
icon: Wind,
color: "#a78bfa"
},
{
id: "heatwave",
name: "Heatwave",
description: "Simulate extreme heat conditions",
icon: Sun,
color: "#ff9f43"
},
{
id: "rainfall",
name: "Heavy Rainfall",
description: "Simulate intense rainfall",
icon: CloudRain,
color: "#38bdf8"
}
];

export default function DisasterScenarioCards({
scenario,
onScenarioChange
}) {
return (
<section className="scenario-section">
<div className="section-heading">
<span>SIMULATION CENTER</span>
<h2>Select Disaster Scenario</h2>
<p>Choose a scenario to explore the simulated city response.</p>
</div>

  <div className="scenario-grid">
    {scenarios.map((item, index) => {
      const Icon = item.icon;
      const active = scenario === item.id;

      return (
        <motion.button
          key={item.id}
          className={`scenario-card ${active ? "active" : ""}`}
          style={{ "--scenario-color": item.color }}
          onClick={() => onScenarioChange(item.id)}
          whileHover={{ y: -8, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Icon size={32} />
          <h3>{item.name}</h3>
          <p>{item.description}</p>

          <span className="scenario-status">
            {active ? "SELECTED" : "SELECT SCENARIO"}
          </span>
        </motion.button>
      );
    })}
  </div>
</section>

);
}