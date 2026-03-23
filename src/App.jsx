
import React, { useMemo, useState } from "react";
import {
  Brain, Bike, CalendarDays, GitCompareArrows, Gauge, Route, TrendingUp,
  Moon, Sun, Settings, Download, ArrowLeft, ArrowRight
} from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  CartesianGrid, XAxis, YAxis, Tooltip, Legend
} from "recharts";

const APP_VERSION = "v44.1 Stable Climbs Fix";
const DEFAULT_BACKEND = "http://localhost:3001";

const demoActivities = [
  {
    id: "a1",
    date: "2026-03-10",
    title: "Fondo con desnivel",
    source: "STRAVA",
    sport: "Ciclismo",
    durationMin: 182,
    distanceKm: 82.4,
    elevationM: 1450,
    avgHr: 146,
    maxHr: 172,
    avgPower: 228,
    normalizedPower: 254,
    avgSpeed: 27.1,
    maxSpeed: 61.8,
    cadence: 84,
    calories: 2480,
    intensityFactor: 0.85,
    tss: 174,
  },
  {
    id: "a2",
    date: "2026-03-13",
    title: "Umbral 4x8",
    source: "STRAVA",
    sport: "Ciclismo",
    durationMin: 78,
    distanceKm: 33.2,
    elevationM: 520,
    avgHr: 154,
    maxHr: 178,
    avgPower: 246,
    normalizedPower: 282,
    avgSpeed: 25.5,
    maxSpeed: 49.4,
    cadence: 90,
    calories: 1090,
    intensityFactor: 0.94,
    tss: 97,
  },
  {
    id: "a3",
    date: "2026-03-16",
    title: "Rodaje Z2",
    source: "STRAVA",
    sport: "Ciclismo",
    durationMin: 95,
    distanceKm: 44.8,
    elevationM: 460,
    avgHr: 134,
    maxHr: 151,
    avgPower: 194,
    normalizedPower: 208,
    avgSpeed: 28.3,
    maxSpeed: 52.1,
    cadence: 87,
    calories: 1180,
    intensityFactor: 0.7,
    tss: 63,
  },
  {
    id: "a4",
    date: "2026-03-19",
    title: "VO2 corto",
    source: "STRAVA",
    sport: "Ciclismo",
    durationMin: 70,
    distanceKm: 29.7,
    elevationM: 410,
    avgHr: 158,
    maxHr: 181,
    avgPower: 252,
    normalizedPower: 291,
    avgSpeed: 25.4,
    maxSpeed: 48.7,
    cadence: 92,
    calories: 980,
    intensityFactor: 0.97,
    tss: 92,
  },
];

const fmt = (n, d = 1) => Number(n || 0).toLocaleString("es-ES", { maximumFractionDigits: d });
const fdur = (m) => {
  const t = Math.round(m || 0);
  const h = Math.floor(t / 60);
  const mm = t % 60;
  return h ? `${h}h ${String(mm).padStart(2, "0")}m` : `${mm} min`;
};
const fdate = (s) => new Date(s).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
const fday = (s) => new Date(s).toLocaleDateString("es-ES", { weekday: "short", day: "2-digit", month: "short" });
const iso = (d) => new Date(d).toISOString().slice(0, 10);
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const startOfWeek = (d) => {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - day);
  x.setHours(0, 0, 0, 0);
  return x;
};

function Head({ icon: Icon, children, right }) {
  return (
    <div className="between">
      <div className="head">
        {Icon ? <Icon size={16} /> : null}
        <span>{children}</span>
      </div>
      {right || null}
    </div>
  );
}

function Panel({ className = "", children }) {
  return <div className={`panel ${className}`.trim()}>{children}</div>;
}

function Pill({ label, value, positive }) {
  return (
    <div className={`pill ${positive === true ? "pos" : positive === false ? "neg" : ""}`}>
      <span className="muted">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function buildPlan(goal, profile, tsb, eventMode, eventType) {
  let plan = {
    fat_loss: [
      { title: "Z2 60 min", type: "Base", durationMin: 60, tss: 40, target: "Z2" },
      { title: "Sweet Spot 3x10", type: "Calidad", durationMin: 72, tss: 72, target: "Tempo / SS" },
      { title: "Fondo 2h", type: "Base", durationMin: 120, tss: 78, target: "Z2 estable" },
    ],
    endurance: [
      { title: "Z2 90 min", type: "Base", durationMin: 90, tss: 60, target: "Z2" },
      { title: "Tempo 2x20", type: "Calidad", durationMin: 78, tss: 74, target: "Tempo" },
      { title: "Fondo largo", type: "Base", durationMin: 160, tss: 108, target: "Resistencia" },
    ],
    climbing: [
      { title: "Umbral en subida", type: "Calidad", durationMin: 82, tss: 84, target: "Z4 subida" },
      { title: "VO2 5x3", type: "Calidad", durationMin: 68, tss: 88, target: "Z5" },
      { title: "Fondo con desnivel", type: "Base", durationMin: 145, tss: 98, target: "Subidas largas" },
    ],
    performance: [
      { title: "VO2 6x3", type: "Calidad", durationMin: 72, tss: 94, target: "VO2" },
      { title: "Umbral 4x8", type: "Calidad", durationMin: 80, tss: 86, target: "Z4" },
      { title: "Fondo 2h15", type: "Base", durationMin: 135, tss: 86, target: "Base" },
    ],
  }[goal].map(x => ({ ...x }));

  if (profile === "Escalador") {
    plan = plan.map(s => s.type === "Calidad" ? { ...s, title: `${s.title} ⛰️`, target: `${s.target} · subida` } : s);
  } else if (profile === "Rodador") {
    plan = plan.map(s => s.type === "Base" ? { ...s, title: `${s.title} 🚴`, durationMin: Math.round(s.durationMin * 1.1) } : s);
  } else if (profile === "Explosivo") {
    plan = plan.map(s => s.type === "Calidad" ? { ...s, title: `${s.title} ⚡`, tss: Math.round(s.tss * 1.08) } : s);
  }

  if (tsb < -10) {
    plan = plan.map(s => ({ ...s, durationMin: Math.round(s.durationMin * 0.75), tss: Math.round(s.tss * 0.75), title: `${s.title} (suavizado)` }));
  } else if (tsb > 5) {
    plan = plan.map(s => s.type === "Calidad" ? { ...s, tss: Math.round(s.tss * 1.1), title: `${s.title} (carga)` } : s);
  }

  if (eventMode) {
    plan = plan.map(s => {
      if (eventType === "climbing" && s.type === "Calidad") return { ...s, target: `${s.target} · específico puerto` };
      if (eventType === "endurance" && s.type === "Base") return { ...s, title: `${s.title} (simulación)` };
      if (eventType === "performance" && s.type === "Calidad") return { ...s, title: `${s.title} (pico)` };
      return s;
    });
  }

  return plan;
}

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [active, setActive] = useState("dashboard");
  const [backendUrl, setBackendUrl] = useState(DEFAULT_BACKEND);
  const [activities] = useState(demoActivities);
  const [selectedId, setSelectedId] = useState(demoActivities[0].id);
  const [compareIds, setCompareIds] = useState([demoActivities[0].id, demoActivities[1].id]);
  const [plannerWeekStart, setPlannerWeekStart] = useState(startOfWeek(new Date()));
  const [coachGoal, setCoachGoal] = useState("climbing");
  const [goal, setGoal] = useState("climbing");
  const [eventMode, setEventMode] = useState(false);
  const [eventName, setEventName] = useState("Marcha objetivo");
  const [eventDate, setEventDate] = useState("");
  const [eventType, setEventType] = useState("climbing");
  const [autoPilot, setAutoPilot] = useState(false);

  const selected = activities.find((a) => a.id === selectedId) || activities[0];
  const compare = activities.filter((a) => compareIds.includes(a.id)).slice(0, 2);

  const totals = useMemo(() => {
    const ctl = 68;
    const atl = 61;
    const tsb = ctl - atl;
    return {
      ctl,
      atl,
      tsb,
      totalTss: activities.reduce((s, a) => s + a.tss, 0),
      totalHours: activities.reduce((s, a) => s + a.durationMin, 0) / 60,
    };
  }, [activities]);

  const athleteProfile = useMemo(() => {
    const avgPower = activities.reduce((s, a) => s + a.avgPower, 0) / activities.length;
    const avgVam = activities.reduce((s, a) => s + (a.elevationM / Math.max(0.1, a.durationMin / 60)), 0) / activities.length;
    if (avgVam > 900) return "Escalador";
    if (avgPower > 245) return "Rodador";
    if (avgPower > 270) return "Explosivo";
    return "Perfil equilibrado";
  }, [activities]);

  const eventObjective = useMemo(() => {
    if (!eventMode || !eventDate) return null;
    const today = new Date();
    const target = new Date(eventDate + "T00:00:00");
    const daysRemaining = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    const phase = daysRemaining <= 7 ? "Afinación" : daysRemaining <= 21 ? "Específica" : "Construcción";
    const typeLabel = eventType === "climbing" ? "Puerto / subida" : eventType === "endurance" ? "Marcha / fondo" : "Rendimiento";
    return { name: eventName || "Evento objetivo", daysRemaining, phase, typeLabel };
  }, [eventMode, eventDate, eventType, eventName]);

  const eventSimulation = useMemo(() => {
    if (!eventObjective) return null;
    const baseSpeed = Math.max(22, selected.avgSpeed * (totals.ctl / 68));
    const estimatedSpeed =
      eventType === "climbing" ? Math.max(15, baseSpeed * 0.78) :
      eventType === "endurance" ? Math.max(24, baseSpeed * 0.96) :
      Math.max(26, baseSpeed * 1.02);
    const estimatedHours =
      eventType === "climbing" ? Math.max(0.8, selected.elevationM / 900) :
      eventType === "endurance" ? Math.max(2, selected.distanceKm / estimatedSpeed) :
      Math.max(1.2, selected.distanceKm / estimatedSpeed);
    const carbsPerHour = estimatedHours < 2 ? 45 : estimatedHours < 4 ? 60 : 80;
    const waterPerHour = estimatedHours < 2 ? 500 : 750;
    const pacing = eventType === "climbing"
      ? [
          { phase: "Inicio", text: `Controla en ${Math.round(selected.normalizedPower * 0.88)} W` },
          { phase: "Parte media", text: `Sostén ${Math.round(selected.normalizedPower * 0.95)} W` },
          { phase: "Final", text: `Aprieta hasta ${Math.round(selected.normalizedPower * 1.03)} W si llegas fresco` },
        ]
      : eventType === "endurance"
      ? [
          { phase: "Hora 1", text: "Pulso estable en Z2 y sin picos innecesarios" },
          { phase: "Bloque central", text: "Ritmo constante, comiendo cada 20-25 min" },
          { phase: "Final", text: "Progresivo si el pulso sigue controlado" },
        ]
      : [
          { phase: "Inicio", text: "Salida controlada, sin entrar en rojo demasiado pronto" },
          { phase: "Mitad", text: "Sostén ritmo alto pero estable" },
          { phase: "Final", text: "Último tercio a máxima intensidad sostenible" },
        ];

    return {
      estimatedSpeed,
      estimatedHours,
      carbsPerHour,
      totalCarbs: Math.round(carbsPerHour * estimatedHours),
      waterPerHour,
      pacing,
    };
  }, [eventObjective, eventType, selected, totals]);

  const autoDecision = useMemo(() => {
    if (totals.tsb < -10) return { decision: "Reducir carga", action: "Bajar intensidad y priorizar recuperación." };
    if (totals.tsb > 5) return { decision: "Aumentar carga", action: "Buen momento para meter calidad." };
    return { decision: "Mantener plan", action: "Carga estable y productiva." };
  }, [totals]);

  const autoPilotEngine = useMemo(() => {
    if (!autoPilot) return null;
    if (totals.tsb < -10) return { mode: "Recuperación" };
    if (totals.tsb > 5) return { mode: "Carga" };
    return { mode: "Equilibrado" };
  }, [autoPilot, totals]);

  const plannerDays = useMemo(
    () => Array.from({ length: 7 }).map((_, i) => {
      const d = addDays(plannerWeekStart, i);
      return { date: iso(d), label: fday(d) };
    }),
    [plannerWeekStart]
  );

  const fullWeekPlan = useMemo(() => {
    let base = buildPlan(goal, athleteProfile, totals.tsb, !!eventObjective, eventType);
    if (autoPilotEngine?.mode === "Recuperación") {
      base = base.map((s) => ({ ...s, durationMin: Math.round(s.durationMin * 0.8), tss: Math.round(s.tss * 0.8) }));
    } else if (autoPilotEngine?.mode === "Carga") {
      base = base.map((s) => s.type === "Calidad" ? { ...s, tss: Math.round(s.tss * 1.1) } : s);
    }

    const slots = [1, 3, 6];
    return base.map((s, idx) => ({
      ...s,
      id: `auto-${idx}`,
      date: plannerDays[slots[idx]]?.date || plannerDays[idx]?.date || plannerDays[0].date,
    }));
  }, [goal, athleteProfile, totals.tsb, eventObjective, eventType, plannerDays, autoPilotEngine]);

  const chartLoad = useMemo(() => ([
    { label: "CTL", value: totals.ctl },
    { label: "ATL", value: totals.atl },
    { label: "TSB", value: totals.tsb },
  ]), [totals]);

  const compareChart = useMemo(() => compare.map((a) => ({
    name: a.title,
    Potencia: a.normalizedPower,
    FC: a.avgHr,
    TSS: a.tss,
  })), [compare]);

  const selectedClimb = useMemo(() => {
    const vam = selected.elevationM / Math.max(0.1, selected.durationMin / 60);
    return {
      vam,
      ascent: selected.elevationM,
      gradient: (selected.elevationM / Math.max(1, selected.distanceKm * 1000)) * 100,
      bestTime: selected.durationMin,
    };
  }, [selected]);

  const climbRanking = useMemo(() => {
    return [...activities]
      .map((a) => ({
        id: a.id,
        title: a.title,
        date: a.date,
        ascent: a.elevationM,
        distanceKm: a.distanceKm,
        vam: a.elevationM / Math.max(0.1, a.durationMin / 60),
        power: a.avgPower,
        time: a.durationMin,
      }))
      .filter((x) => x.ascent >= 350)
      .sort((a, b) => b.vam - a.vam);
  }, [activities]);

  const selectedClimbRank = useMemo(() => {
    const idx = climbRanking.findIndex((x) => x.id === selected.id);
    return idx >= 0 ? idx + 1 : null;
  }, [climbRanking, selected]);

  const selectedClimbPr = useMemo(() => {
    if (!climbRanking.length) return null;
    const best = climbRanking[0];
    return {
      bestVam: best.vam,
      bestPower: Math.max(...climbRanking.map((x) => x.power || 0)),
      bestTime: Math.min(...climbRanking.map((x) => x.time || 9999)),
      isBestVam: best.id === selected.id,
    };
  }, [climbRanking, selected]);

  const compareClimbs = useMemo(() => {
    return compare.map((a) => ({
      id: a.id,
      title: a.title,
      vam: a.elevationM / Math.max(0.1, a.durationMin / 60),
      ascent: a.elevationM,
      power: a.avgPower,
      time: a.durationMin,
    }));
  }, [compare]);

  const toggleCompare = (id) => {
    setCompareIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 2 ? [prev[1], id] : [...prev, id]);
  };

  return (
    <div className={`app ${isDark ? "dark" : "light"}`}>
      <div className="versionBadge">Veltrix {APP_VERSION}</div>
      <div className="layout">
        <aside className={`sidebar ${isDark ? "themeDark" : "themeLight"}`}>
          <div className="brand">
            <div className="logo"><Route size={24} /></div>
            <div>
              <h1>Veltrix</h1>
              <div className="small muted">Performance Intelligence</div>
            </div>
          </div>

          <div className="menu">
            {[
              ["dashboard", "Dashboard", Brain],
              ["activities", "Actividades", Bike],
              ["planner", "Planificador", CalendarDays],
              ["compare", "Comparador", GitCompareArrows],
              ["detail", "Detalle", Gauge],
            ].map(([key, label, Icon]) => (
              <button key={key} className={`menuItem ${active === key ? "active" : ""}`} onClick={() => setActive(key)}>
                <Icon size={16} />{label}
              </button>
            ))}
          </div>

          <Panel>
            <div className="small muted">Acciones rápidas</div>
            <div className="stack8 mt12">
              <button className="secondary actionBtn"><Download size={16} />Exportar datos</button>
              <button className="secondary actionBtn"><Settings size={16} />Integraciones</button>
              <button className="secondary actionBtn" onClick={() => setIsDark((v) => !v)}>
                {isDark ? <Sun size={16} /> : <Moon size={16} />}{isDark ? "Modo claro" : "Modo oscuro"}
              </button>
            </div>
          </Panel>

          <Panel>
            <div className="small muted">Backend</div>
            <div className="titleXs mt8">{backendUrl}</div>
            <div className="small muted mt8">Modo estable reconstruido</div>
          </Panel>
        </aside>

        <main className="main">
          <Panel className="hero">
            <div className="badge">STABLE REBUILD</div>
            <h2 className="heroTitle mt12">Versión reconstruida desde base estable</h2>
            <div className="small muted mt8">
              Recuperada para que vuelva a compilar y seguir avanzando sin errores encadenados.
            </div>
          </Panel>

          {active === "dashboard" && (
            <div className="stack18">
              <Panel>
                <Head icon={Brain}>Coach inteligente semanal</Head>
                <div className="small muted mb12">
                  {`Perfil: ${athleteProfile}${eventObjective ? ` · Evento: ${eventObjective.name} (${eventObjective.daysRemaining} días)` : ""}${autoPilot ? " · Piloto automático activo" : ""}`}
                </div>
                <div className="rowWrap">
                  <select value={goal} onChange={(e) => setGoal(e.target.value)}>
                    <option value="fat_loss">Pérdida de grasa</option>
                    <option value="endurance">Marchas</option>
                    <option value="climbing">Puertos</option>
                    <option value="performance">Rendimiento</option>
                  </select>
                  <select value={coachGoal} onChange={(e) => setCoachGoal(e.target.value)}>
                    <option value="perdida_grasa">Pérdida de grasa</option>
                    <option value="marchas">Rendimiento en marchas</option>
                    <option value="puertos">Subida de puertos</option>
                    <option value="rendimiento_general">Rendimiento general</option>
                  </select>
                  <label className="checkbox">
                    <input type="checkbox" checked={autoPilot} onChange={() => setAutoPilot((v) => !v)} />
                    Piloto automático
                  </label>
                </div>

                <div className="metrics4 mt16">
                  <Panel className="soft"><div className="small muted">Decisión</div><div className="titleSm">{autoDecision.decision}</div></Panel>
                  <Panel className="soft"><div className="small muted">CTL</div><div className="titleSm">{fmt(totals.ctl, 0)}</div></Panel>
                  <Panel className="soft"><div className="small muted">ATL</div><div className="titleSm">{fmt(totals.atl, 0)}</div></Panel>
                  <Panel className="soft"><div className="small muted">TSB</div><div className="titleSm">{fmt(totals.tsb, 0)}</div></Panel>
                </div>

                <Panel className="soft mt16">
                  <div className="small muted">Acción recomendada</div>
                  <div className="titleXs mt8">{autoDecision.action}</div>
                </Panel>
              </Panel>

              <Panel className="premiumPanel">
                <Head icon={CalendarDays}>Evento objetivo</Head>
                <div className="rowWrap">
                  <label className="checkbox">
                    <input type="checkbox" checked={eventMode} onChange={() => setEventMode((v) => !v)} />
                    Activar
                  </label>
                  <input value={eventName} onChange={(e) => setEventName(e.target.value)} placeholder="Nombre del evento" />
                  <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
                  <select value={eventType} onChange={(e) => setEventType(e.target.value)}>
                    <option value="endurance">Marcha / fondo</option>
                    <option value="climbing">Puerto / subida</option>
                    <option value="performance">Rendimiento</option>
                  </select>
                </div>

                {eventObjective ? (
                  <div className="grid4 mt16">
                    <Panel className="soft"><div className="small muted">Cuenta atrás</div><div className="titleSm mt8">{eventObjective.daysRemaining} días</div></Panel>
                    <Panel className="soft"><div className="small muted">Fase</div><div className="titleSm mt8">{eventObjective.phase}</div></Panel>
                    <Panel className="soft"><div className="small muted">Tipo</div><div className="titleSm mt8">{eventObjective.typeLabel}</div></Panel>
                    <Panel className="soft"><div className="small muted">Piloto</div><div className="titleSm mt8">{autoPilotEngine?.mode || "Manual"}</div></Panel>
                  </div>
                ) : (
                  <div className="small muted mt12">Activa un evento objetivo para preparar una fecha concreta.</div>
                )}
              </Panel>

              {eventObjective && eventSimulation ? (
                <Panel className="premiumPanel">
                  <Head icon={Gauge}>Simulación y estrategia del evento</Head>
                  <div className="grid4">
                    <Panel className="soft"><div className="small muted">Velocidad estimada</div><div className="titleSm mt8">{fmt(eventSimulation.estimatedSpeed,1)} km/h</div></Panel>
                    <Panel className="soft"><div className="small muted">Tiempo estimado</div><div className="titleSm mt8">{fmt(eventSimulation.estimatedHours,1)} h</div></Panel>
                    <Panel className="soft"><div className="small muted">Carbohidratos</div><div className="titleSm mt8">{eventSimulation.carbsPerHour} g/h</div></Panel>
                    <Panel className="soft"><div className="small muted">Hidratación</div><div className="titleSm mt8">{eventSimulation.waterPerHour} ml/h</div></Panel>
                  </div>
                  <div className="grid2 mt16">
                    <Panel className="soft">
                      <div className="small muted">Pacing recomendado</div>
                      <div className="stack8 mt12">
                        {eventSimulation.pacing.map((p) => (
                          <div key={p.phase} className="strategyRow">
                            <strong>{p.phase}</strong>
                            <span className="small muted">{p.text}</span>
                          </div>
                        ))}
                      </div>
                    </Panel>
                    <Panel className="soft">
                      <div className="small muted">Nutrición resumida</div>
                      <div className="stack8 mt12">
                        <Pill label="Total estimado" value={`${eventSimulation.totalCarbs} g CH`} />
                        <Pill label="Frecuencia" value="cada 20-25 min" />
                        <Pill label="Recordatorio" value="no esperar a la sed" />
                      </div>
                    </Panel>
                  </div>
                </Panel>
              ) : null}

              <div className="grid3">
                <Panel>
                  <Head>Estado de carga</Head>
                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartLoad}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="label" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Panel>
                <Panel>
                  <Head>Perfil de atleta</Head>
                  <div className="stack8">
                    <Pill label="Tipo" value={athleteProfile} />
                    <Pill label="Objetivo activo" value={goal} />
                    <Pill label="Plan actual" value={autoPilot ? "Autónomo" : "Asistido"} />
                  </div>
                </Panel>
                <Panel>
                  <Head>Piloto automático</Head>
                  <div className="stack8">
                    <Pill label="Estado" value={autoPilot ? "Activo" : "Inactivo"} positive={autoPilot} />
                    <Pill label="Modo" value={autoPilotEngine?.mode || "Manual"} />
                    <Pill label="Lectura" value={autoPilot ? "Veltrix ajusta el plan" : "Tú decides"} />
                  </div>
                </Panel>
              </div>
            </div>
          )}

          {active === "planner" && (
            <Panel className="plannerShell premiumPanel">
              <Head
                icon={CalendarDays}
                right={
                  <div className="rowWrap plannerNav">
                    <button className="secondary" onClick={() => setPlannerWeekStart(addDays(plannerWeekStart, -7))}><ArrowLeft size={16} /></button>
                    <button className="secondary" onClick={() => setPlannerWeekStart(addDays(plannerWeekStart, 7))}><ArrowRight size={16} /></button>
                  </div>
                }
              >
                Calendario semanal integrado
              </Head>
              <div className="small muted">Semana del {fdate(plannerDays[0].date)}</div>
              {eventObjective ? <div className="eventBanner mt12">Modo evento activo: {eventObjective.name} · {eventObjective.daysRemaining} días · fase {eventObjective.phase.toLowerCase()}.</div> : null}
              {autoPilot ? <div className="autoAdjustBanner mt12">Piloto automático activo: Veltrix reajusta la semana según tu estado.</div> : null}

              <div className="grid7 mt16">
                {plannerDays.map((day) => {
                  const items = fullWeekPlan.filter((w) => w.date === day.date);
                  const dayTss = items.reduce((s, w) => s + w.tss, 0);
                  return (
                    <div key={day.date} className="day plannerDay">
                      <div className="between">
                        <div>
                          <div className="titleXs">{day.label}</div>
                          <div className="small muted">{day.date}</div>
                        </div>
                        <div className="badge">{fmt(dayTss, 0)} TSS</div>
                      </div>
                      <div className="stack8 mt12">
                        {items.length ? items.map((item) => (
                          <div key={item.id} className="wcard">
                            <div className="titleXs">{item.title}</div>
                            <div className="small muted">{item.type} · {fdur(item.durationMin)}</div>
                            <div className="between small mt8">
                              <span className="muted">{item.target}</span>
                              <strong>{fmt(item.tss, 0)} TSS</strong>
                            </div>
                          </div>
                        )) : <div className="empty">Descanso</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Panel>
          )}

          {active === "activities" && (
            <Panel>
              <Head icon={Bike}>Actividades</Head>
              <div className="stack8 mt16">
                {activities.map((a) => (
                  <div key={a.id} className={`activity activityCard ${selected.id === a.id ? "activeActivity" : ""}`}>
                    <button className="activityMain" onClick={() => { setSelectedId(a.id); setActive("detail"); }}>
                      <div className="titleSm activityTitle">{a.title}</div>
                      <div className="small muted mt8">{fdate(a.date)} · {a.source}</div>
                    </button>
                    <div className="stats">
                      <span className="statChip">{fdur(a.durationMin)}</span>
                      <span className="statChip">{fmt(a.distanceKm)} km</span>
                      <span className="statChip">{fmt(a.normalizedPower)} W</span>
                      <span className="statChip">{fmt(a.avgHr, 0)} ppm</span>
                      <strong className="statChip statChipStrong">{fmt(a.tss, 0)} TSS</strong>
                      <label className="small muted compareToggle">
                        <input type="checkbox" checked={compareIds.includes(a.id)} onChange={() => toggleCompare(a.id)} /> comparar
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {active === "detail" && selected && (
            <div className="stack18">
              <Panel className="detailHeader premiumPanel">
                <Head icon={Gauge}>{selected.title}</Head>
                <div className="grid8 small">
                  <div><span className="muted">Fecha</span><strong className="block">{fdate(selected.date)}</strong></div>
                  <div><span className="muted">Duración</span><strong className="block">{fdur(selected.durationMin)}</strong></div>
                  <div><span className="muted">Distancia</span><strong className="block">{fmt(selected.distanceKm)} km</strong></div>
                  <div><span className="muted">Desnivel</span><strong className="block">{fmt(selected.elevationM, 0)} m</strong></div>
                  <div><span className="muted">FC media</span><strong className="block">{fmt(selected.avgHr, 0)} ppm</strong></div>
                  <div><span className="muted">Potencia media</span><strong className="block">{fmt(selected.avgPower, 0)} W</strong></div>
                  <div><span className="muted">Velocidad</span><strong className="block">{fmt(selected.avgSpeed, 1)} km/h</strong></div>
                  <div><span className="muted">Calorías</span><strong className="block">{fmt(selected.calories, 0)} kcal</strong></div>
                </div>
              </Panel>

              <div className="grid3">
                <Panel className="soft"><div className="small muted">VAM estimado</div><div className="titleSm mt8">{fmt(selectedClimb.vam, 0)}</div></Panel>
                <Panel className="soft"><div className="small muted">Pendiente media</div><div className="titleSm mt8">{fmt(selectedClimb.gradient, 1)}%</div></Panel>
                <Panel className="soft"><div className="small muted">Puerto / reto</div><div className="titleSm mt8">{selected.elevationM > 800 ? "Actividad de escalador" : "Mixta"}</div></Panel>
              </div>

              <Panel className="premiumPanel">
                <Head icon={Brain}>Lectura automática</Head>
                <div className="grid4">
                  <Panel className="soft"><div className="small muted">TSS</div><div className="titleSm mt8">{fmt(selected.tss, 0)}</div></Panel>
                  <Panel className="soft"><div className="small muted">IF</div><div className="titleSm mt8">{fmt(selected.intensityFactor, 2)}</div></Panel>
                  <Panel className="soft"><div className="small muted">NP</div><div className="titleSm mt8">{fmt(selected.normalizedPower, 0)} W</div></Panel>
                  <Panel className="soft"><div className="small muted">Diagnóstico</div><div className="titleSm mt8">{selected.tss > 150 ? "Carga alta" : "Carga controlada"}</div></Panel>
                </div>
              </Panel>

              <Panel className="premiumPanel">
                <Head icon={Route}>PRs y lectura de puertos</Head>
                <div className="grid4">
                  <Panel className="soft"><div className="small muted">VAM estimado</div><div className="titleSm mt8">{fmt(selectedClimb.vam,0)}</div></Panel>
                  <Panel className="soft"><div className="small muted">Ranking puerto</div><div className="titleSm mt8">{selectedClimbRank ? `#${selectedClimbRank}` : "-"}</div></Panel>
                  <Panel className="soft"><div className="small muted">PR VAM histórico</div><div className="titleSm mt8">{selectedClimbPr ? fmt(selectedClimbPr.bestVam,0) : "-"}</div></Panel>
                  <Panel className="soft"><div className="small muted">Estado</div><div className="titleSm mt8">{selectedClimbPr?.isBestVam ? "PR actual" : "En progreso"}</div></Panel>
                </div>
                <div className="grid3 mt16">
                  <Panel className="soft"><div className="small muted">Δ VAM vs PR</div><div className="titleSm mt8">{selectedClimbPr ? `${selectedClimb.vam - selectedClimbPr.bestVam > 0 ? "+" : ""}${fmt(selectedClimb.vam - selectedClimbPr.bestVam,0)}` : "-"}</div></Panel>
                  <Panel className="soft"><div className="small muted">Potencia media</div><div className="titleSm mt8">{fmt(selected.avgPower,0)} W</div></Panel>
                  <Panel className="soft"><div className="small muted">Tiempo de referencia</div><div className="titleSm mt8">{fdur(selected.durationMin)}</div></Panel>
                </div>
              </Panel>

              <Panel className="premiumPanel">
                <Head icon={TrendingUp}>Ranking personal de puertos</Head>
                <div className="stack8">
                  {climbRanking.slice(0,5).map((row, idx) => (
                    <div key={row.id} className={`rankingClimbRow ${idx < 3 ? "rankingTop" : ""}`}>
                      <div className="rankingMedal">{idx===0?"🥇":idx===1?"🥈":idx===2?"🥉":`#${idx+1}`}</div>
                      <div>
                        <div className="titleXs">{row.title}</div>
                        <div className="small muted mt8">{fmt(row.distanceKm,1)} km · {fmt(row.ascent,0)} m+</div>
                      </div>
                      <div className="rankingStats">
                        <span className="statChip">{fmt(row.vam,0)} VAM</span>
                        <span className="statChip">{fmt(row.power,0)} W</span>
                        <span className="statChip">{fdur(row.time)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}

          {active === "compare" && (
            <div className="stack18">
              <Panel>
                <Head icon={GitCompareArrows}>Comparador</Head>
                {compare.length < 2 ? (
                  <div className="empty">Selecciona dos actividades desde Actividades para compararlas.</div>
                ) : (
                  <>
                    <div className="grid2">
                      {compare.map((a) => (
                        <Panel key={a.id} className="soft">
                          <div className="titleSm">{a.title}</div>
                          <div className="small muted mt8">{fdate(a.date)} · {a.source}</div>
                          <div className="grid2 mt16 small">
                            <div><span className="muted">Duración</span><strong className="block">{fdur(a.durationMin)}</strong></div>
                            <div><span className="muted">Distancia</span><strong className="block">{fmt(a.distanceKm)} km</strong></div>
                            <div><span className="muted">TSS</span><strong className="block">{fmt(a.tss, 0)}</strong></div>
                            <div><span className="muted">NP</span><strong className="block">{fmt(a.normalizedPower, 0)} W</strong></div>
                          </div>
                        </Panel>
                      ))}
                    </div>
                    <Panel className="mt16 premiumPanel">
                      <Head>Superposición de métricas</Head>
                      <div className="chart">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={compareChart}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="Potencia" radius={[8, 8, 0, 0]} />
                            <Bar dataKey="FC" radius={[8, 8, 0, 0]} />
                            <Bar dataKey="TSS" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </Panel>

                    <Panel className="mt16 premiumPanel">
                      <Head icon={Route}>Comparador de puertos</Head>
                      <div className="grid2">
                        {compareClimbs.map((c) => (
                          <Panel key={c.id} className="soft">
                            <div className="titleSm">{c.title}</div>
                            <div className="grid2 mt16 small">
                              <div><span className="muted">VAM</span><strong className="block">{fmt(c.vam,0)}</strong></div>
                              <div><span className="muted">m+</span><strong className="block">{fmt(c.ascent,0)}</strong></div>
                              <div><span className="muted">Potencia</span><strong className="block">{fmt(c.power,0)} W</strong></div>
                              <div><span className="muted">Tiempo</span><strong className="block">{fdur(c.time)}</strong></div>
                            </div>
                          </Panel>
                        ))}
                      </div>
                      {compareClimbs.length === 2 ? (
                        <div className="grid4 mt16">
                          <Pill label="Δ VAM" value={`${compareClimbs[0].vam - compareClimbs[1].vam > 0 ? "+" : ""}${fmt(compareClimbs[0].vam - compareClimbs[1].vam,0)}`} positive={compareClimbs[0].vam >= compareClimbs[1].vam} />
                          <Pill label="Δ m+" value={`${compareClimbs[0].ascent - compareClimbs[1].ascent > 0 ? "+" : ""}${fmt(compareClimbs[0].ascent - compareClimbs[1].ascent,0)}`} positive={compareClimbs[0].ascent >= compareClimbs[1].ascent} />
                          <Pill label="Δ potencia" value={`${compareClimbs[0].power - compareClimbs[1].power > 0 ? "+" : ""}${fmt(compareClimbs[0].power - compareClimbs[1].power,0)} W`} positive={compareClimbs[0].power >= compareClimbs[1].power} />
                          <Pill label="Δ tiempo" value={`${compareClimbs[0].time - compareClimbs[1].time > 0 ? "+" : ""}${fmt(compareClimbs[0].time - compareClimbs[1].time,0)} min`} positive={compareClimbs[0].time <= compareClimbs[1].time} />
                        </div>
                      ) : null}
                    </Panel>
                  </>
                )}
              </Panel>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
