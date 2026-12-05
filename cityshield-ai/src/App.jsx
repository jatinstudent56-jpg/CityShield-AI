import { calculateScenarioRisk } from "./utils/riskEngine";
import BuildingReports from "./components/BuildingReports";
import ShelterLocations from "./components/ShelterLocations";
import RiskAnalytics from "./components/RiskAnalytics";
import { analyzeDisaster } from "./services/api";
import { useState, useRef } from "react";
import DisasterScenarioCards from "./components/DisasterScenarioCards";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float } from "@react-three/drei";
import { motion } from "framer-motion";
import {
  Shield,
  Activity,
  Waves,
  MapPin,
  ArrowUpRight,
  Zap,
  Radio,
  Play,
  AlertTriangle,
  Building2,
  Users,
} from "lucide-react";
import "./App.css";

const buildingsData = [];

for (let x = -5; x <= 5; x += 2) {
  for (let z = -4; z <= 4; z += 2) {
    if (Math.abs(x) < 1 && Math.abs(z) < 2) continue;

    const index = buildingsData.length;

    buildingsData.push({
      id: `B${String(index + 1).padStart(3, "0")}`,
      name: `Building ${index + 1}`,
      position: [x, 0, z],
      height: 1.5 + ((index * 7) % 4),
      vulnerability: 30 + ((index * 13) % 60),
    });
  }
}

function DisasterEffects({ scenario }) {
  const effectRef = useRef();
  const particleRef = useRef();

  useFrame((state, delta) => {
    if (effectRef.current) {
      effectRef.current.rotation.y += delta * 0.25;
    }

    if (particleRef.current) {
      particleRef.current.children.forEach((particle) => {

        if (scenario === "rainfall") {
          particle.position.y -= delta * 2;

          if (particle.position.y < 0) {
            particle.position.y = 4;
          }
        }

        else if (scenario === "heatwave") {
          particle.position.y += delta * 0.8;

          if (particle.position.y > 4) {
            particle.position.y = 0.2;
          }
        }

        else if (scenario === "flood") {
          particle.position.x += delta * 0.5;

          if (particle.position.x > 4) {
            particle.position.x = -4;
          }
        }
      });

      if (scenario === "storm") {
        particleRef.current.rotation.y += delta * 1.5;
      }
    }
  });

  const colors = {
    flood: "#00aaff",
    storm: "#a855f7",
    heatwave: "#ff8c42",
    rainfall: "#38bdf8"
  };

  const color = colors[scenario] || colors.flood;

  return (
    <>
      <group ref={effectRef} position={[0, 0.08, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3, 0.035, 8, 64]} />
          <meshBasicMaterial color={color} transparent opacity={0.65} />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4, 0.025, 8, 64]} />
          <meshBasicMaterial color={color} transparent opacity={0.35} />
        </mesh>
      </group>

      <group ref={particleRef}>
        {Array.from({ length: 24 }, (_, i) => (
          <mesh
            key={i}
            position={[
              (i % 6) - 3,
              0.2 + (i % 8) * 0.4,
              Math.floor(i / 6) - 2
            ]}
          >
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshBasicMaterial color={color} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Building({
  position,
  height,
  risk,
  selected,
  onSelect,
  name,
  scenario
}) {
  const scenarioColors = {
    flood: {
      high: "#008cff",
      medium: "#00c8ff",
      low: "#087fbc"
    },
    storm: {
      high: "#a855f7",
      medium: "#8b5cf6",
      low: "#6366f1"
    },
    heatwave: {
      high: "#ff3b30",
      medium: "#ff8c42",
      low: "#fbbf24"
    },
    rainfall: {
      high: "#0284c7",
      medium: "#38bdf8",
      low: "#67e8f9"
    }
  };

  const colors = scenarioColors[scenario] || scenarioColors.flood;

  const riskColor =
    risk >= 70 ? colors.high :
    risk >= 40 ? colors.medium :
    colors.low;

  return (
    <mesh
      position={[position[0], height / 2, position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(name);
      }}
    >
      <boxGeometry args={[0.85, height, 0.85]} />

      <meshStandardMaterial
        color={selected ? "#ffffff" : riskColor}
        emissive={selected ? "#00e5ff" : riskColor}
        emissiveIntensity={selected ? 1.2 : risk / 120}
        metalness={0.7}
        roughness={0.3}
      />
    </mesh>
  );
}


function CityScene({
  active,
  selected,
  onSelect,
  intensity,
  scenario,
}) {
  return (
    <>
      <ambientLight intensity={1.2} />
      {/* CINEMATIC CITY LIGHTING */}

<directionalLight
  position={[10, 15, 10]}
  intensity={2}
  castShadow
  color="#b9e8ff"
/>

<pointLight
  position={[-8, 6, -5]}
  intensity={1.5}
  color="#00c8ff"
  distance={25}
/>

<pointLight
  position={[8, 5, 8]}
  intensity={1.2}
  color="#6366ff"
  distance={20}
/>
{/* CINEMATIC FOG */}
<fog
  attach="fog"
  args={["#07111f", 18, 38]}
/>
      <directionalLight position={[5, 10, 5]} intensity={2} />

      <pointLight
        position={[0, 5, 0]}
        color="#00bfff"
        intensity={15}
      />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.1, 0]}
      >
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#071725" />
      </mesh>

      {buildingsData.map((building) => {
        const risk = active
          ? Math.min(
              100,
              Math.round(
                calculateScenarioRisk(building, intensity, scenario)
              )
            )
          : 0;

        return (
          <Building
            key={building.id}
            {...building}
            risk={risk}
            selected={selected === building.id}
            onSelect={() => onSelect(building.id)}
            scenario={scenario}
          />
        );
      })}


      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.08, 0]}
      >
        <planeGeometry args={[20, 20, 20, 20]} />

        <meshBasicMaterial
          color="#087fbc"
          wireframe
          transparent
          opacity={0.12}
        />
      </mesh>

      <OrbitControls
        enableZoom
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.7}
        zoomSpeed={0.8}
        minDistance={9}
        maxDistance={19}
        maxPolarAngle={Math.PI / 2.1}
      />

      {/* CITY GROUND */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.15, 0]}
        receiveShadow
      >
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial
          color="#081525"
          roughness={0.8}
          metalness={0.3}
        />
      </mesh>

      {/* CITY GRID */}
      <gridHelper
        args={[40, 40, "#087fbc", "#142b40"]}
        position={[0, -0.13, 0]}
      />
      {/* FLOATING CITY PARTICLES */}
<points position={[0, 3, 0]}>
  <sphereGeometry args={[12, 32, 32]} />
  <pointsMaterial
    color="#00c8ff"
    size={0.035}
    transparent
    opacity={0.5}
    sizeAttenuation
  />
</points>
    </>
  );
}

function App() {
  const [active, setActive] = useState(false);
  const [selected, setSelected] = useState(null);
  const [intensity, setIntensity] = useState(50);
  const [analysis, setAnalysis] = useState(null);
const [loadingAnalysis, setLoadingAnalysis] = useState(false);
const [analysisError, setAnalysisError] = useState("");
const [scenario, setScenario] = useState("flood");
 const affectedBuildings = active
  ? buildingsData.filter(
      (b) =>
        calculateScenarioRisk(b, intensity, scenario) >= 40
    ).length
  : 0;

const averageRisk = active
  ? Math.round(
      buildingsData.reduce(
        (sum, b) =>
          sum + calculateScenarioRisk(b, intensity, scenario),
        0
      ) / buildingsData.length
    )
  : 0;
  const scenarioNames = {
  flood: "Flood",
  storm: "Storm",
  heatwave: "Heatwave",
  rainfall: "Heavy Rainfall"
};
  const handleAnalyze = async () => {
  setLoadingAnalysis(true);
  setAnalysisError("");

  try {
    const result = await analyzeDisaster({
      scenario: scenario,
      intensity: intensity,
      affected_buildings: affectedBuildings,
      average_risk: averageRisk
    });

    setAnalysis(result);
  } catch (error) {
    setAnalysisError(error.message || "An error occurred during analysis.");
    console.error("Analysis Error:", error);
  } finally {
    setLoadingAnalysis(false);
  }
};
  return (
    <div className="app">

      {/* NAVBAR */}

      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">
            <Shield size={23} />
          </div>

          <div>
            <h2>CityShield<span>AI</span></h2>
            <small>INTELLIGENT CITY SYSTEM</small>
          </div>
        </div>

        <div className="nav-links">
          <a href="#overview">Overview</a>
          <a href="#simulation">Simulation</a>
          <a href="#analytics">Analytics</a>
        </div>

        <div className="system-status">
          <span className="status-dot"></span>
          SYSTEM ONLINE
        </div>
      </nav>
          <DisasterScenarioCards
  scenario={scenario}
  onScenarioChange={setScenario}
/>
      {/* HERO */}

      <main className="main-container">

        <section className="hero">

          <motion.div
            className="hero-content"
            initial={{ opacity: 0, x: -35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >

            <div className="eyebrow">
              <Zap size={14} />
              AI POWERED DISASTER INTELLIGENCE
            </div>

            <h1>
              Protecting Cities.
              <br />
              <span>Predicting Risks.</span>
              <br />
              Saving Futures.
            </h1>

            <p className="hero-description">
              Experience the future of disaster management
              through an intelligent 3D digital twin.
              Simulate scenarios, analyze risks and explore
              smarter emergency response strategies.
            </p>

            <div className="hero-buttons">

              <button
                className="primary-button"
                onClick={() => setActive(!active)}
              >
                <Play size={17} />
                {active ? "Stop Simulation" : "Start Simulation"}
                <ArrowUpRight size={17} />
              </button>

              <button className="secondary-button">
                <Activity size={17} />
                Explore Platform
              </button>

            </div>

            <div className="hero-note">
              <span className="status-dot"></span>
              DIGITAL TWIN ACTIVE
              <span className="separator">/</span>
              AI ENGINE READY
            </div>

          </motion.div>

          {/* 3D CITY */}

          <motion.div
            className="city-container"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
          >

            <div className="city-top-label">
              <span><Radio size={14} /> LIVE CITY VIEW</span>
              <span>3D DIGITAL TWIN</span>
            </div>

            <div className="city-canvas">
              
              <Canvas
  camera={{
    position: [11, 10, 13],
    fov: 40,
    near: 0.1,
    far: 100
  }}
  shadows
  dpr={[1, 2]}
  gl={{
    antialias: true,
    alpha: false
  }}
>
  {active && (
    <DisasterEffects scenario={scenario} />
  )}

  <CityScene
    active={active}
    selected={selected}
    onSelect={setSelected}
    intensity={intensity}
    scenario={scenario}
  />
</Canvas>
            </div>
            {selected && (
  <div className="building-info">
    <div>
      <small>SELECTED CITY ASSET</small>
      <h3>{selected}</h3>
      <p>Interactive building information</p>
    </div>

    <button onClick={() => setSelected(null)}>
      Close
    </button>
  </div>
)}

            <div className="city-overlay">
              <div>
                <small>SIMULATION STATUS</small>
                <strong className={active ? "warning" : ""}>
                  {active ? "SCENARIO ACTIVE" : "MONITORING"}
                </strong>
              </div>

              <div>
                <small>ENVIRONMENT</small>
                <strong>VIRTUAL CITY</strong>
              </div>
            </div>

            <div className="coordinate">
              CITY GRID: 28.6139° N / 77.2090° E
            </div>

          </motion.div>

        </section>

        {/* STATISTICS */}

        <section className="stats-section" id="overview">

          <div className="section-heading">
            <div>
              <small>COMMAND CENTER</small>
              <h2>City Overview</h2>
            </div>

            <span className="live-label">
              <span className="status-dot"></span>
              DEMO DATA
            </span>
          </div>

          <div className="stats-grid">

            <StatCard
              icon={<Building2 />}
              label="Monitored Buildings"
              value={String(buildingsData.length)}
              change="Virtual city assets"
            />

            <StatCard
              icon={<AlertTriangle />}
              label="Risk Zones"
              value={String(affectedBuildings)}
              change="Simulated scenario data"
            />

            <StatCard
              icon={<Users />}
              label="Population"
              value={`${averageRisk}%`}
              change="Sample population"
            />

            <StatCard
              icon={<MapPin />}
              label="Safe Shelters"
              value="08"
              change="Registered demo locations"
            />

          </div>

        </section>

        {/* SIMULATION */}

        <section className="simulation-section" id="simulation">

  <div className="simulation-info">

    <div className="simulation-icon">
      <Waves size={25} />
    </div>

    <div>
      <small>AI SIMULATION ENGINE</small>
      <h2>{scenarioNames[scenario] + " Simulation"}</h2>

      <p>
        Adjust simulated {scenarioNames[scenario]} intensity
        and observe building risk levels.
      </p>
    </div>

  </div>

  <div className="simulation-controls">

    <label>
      {scenarioNames[scenario]} Intensity
      <strong>{intensity}%</strong>
    </label>

    <input
      type="range"
      min="0"
      max="100"
      value={intensity}
      onChange={(e) => setIntensity(Number(e.target.value))}
    />
    <section className="ai-panel">
  <div className="ai-panel-header">
    <div>
      <span className="ai-badge">✦ CITYSHIELD AI</span>
      <h2>AI Risk Analysis</h2>
      <p>Analyze your current simulated {scenarioNames[scenario]} scenario.</p>
    </div>
    <button
  className="ai-analyze-btn"
  onClick={handleAnalyze}
  disabled={loadingAnalysis}
>
  {loadingAnalysis ? "Analyzing..." : "✦ Analyze with AI"}
</button>

  </div>{analysisError && (
<p className="ai-error">{analysisError}</p>
)}

{analysis && (
<div className="ai-result">
<h3>
Risk Level: <span>{analysis.level}</span>
</h3>

  <p>{analysis.summary}</p>

  <p>Rainfall Intensity: {analysis.intensity}%</p>
  <p>Affected Buildings: {analysis.affected_buildings}</p>
  <p>Average Risk: {analysis.average_risk.toFixed(1)}</p>

  <h4>AI Recommendations</h4>

  <ul>
    {analysis.recommendations.map((item, index) => (
      <li key={index}>{item}</li>
    ))}
  </ul>
</div>

)}

  <small>
    Demo simulation only — not real-world emergency guidance.
  </small>
</section>

    <button
      className="primary-button"
      onClick={() => setActive(!active)}
    >
      {active ? "Stop Simulation" : "Start Simulation"}

      <ArrowUpRight size={17} />
    </button>

  </div>

</section>
        {/* FOOTER */}

        <footer>
          <div className="brand footer-brand">
            <Shield size={19} />
            <strong>CityShield AI</strong>
          </div>

          <p>
            Intelligent Disaster Management Platform
          </p>

          <span>© 2026 CITYSHIELD AI</span>
        </footer>

      </main>
      <RiskAnalytics
 buildings={buildingsData}
 intensity={intensity}
 scenario={scenario}
/>
  <BuildingReports
  buildings={buildingsData}
  intensity={intensity}
  scenario={scenario}
/>
<ShelterLocations />

    </div>
  );
}


function StatCard({ icon, label, value, change }) {
  return (
    <motion.div
      className="stat-card"
      whileHover={{ y: -5 }}
    >
      <div className="stat-icon">{icon}</div>
      <small>{label}</small>
      <h2>{value}</h2>
      <p>{change}</p>
    </motion.div>
  );
}

export default App;