import { useState, useEffect, useRef, useCallback } from "react";

// ??? CONSTANTS ????????????????????????????????????????????????????????????????
const SESSION_DURATIONS = {
  shadow1: 120,
  shadow2: 120,
  parent_interview: 30,
  assessment: 120,
};

const APPT_LABELS = {
  shadow1: "Shadowing Session 1",
  shadow2: "Shadowing Session 2",
  parent_interview: "Parent Interview",
  assessment: "Assessment / Observation",
};

const APPT_DESCRIPTIONS = {
  shadow1: "2-hour hands-on shadowing session with a Senior RBT.",
  shadow2: "2-hour follow-up shadowing session with a Senior RBT.",
  parent_interview: "30-minute interview with a parent interview specialist.",
  assessment: "2-hour assessment or observation with a licensed BCBA/supervisor.",
};

const APPT_ICONS = {
  shadow1: "??",
  shadow2: "??",
  parent_interview: "???",
  assessment: "??",
};

const CASCADE_WINDOW_MS = 15 * 1000; // 15s demo = 15min production
const POLL_INTERVAL_MS = 10 * 60 * 1000;

const US_STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut",
  "Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa",
  "Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan",
  "Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire",
  "New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio",
  "Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota",
  "Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia",
  "Wisconsin","Wyoming","Washington D.C."
];

// ??? INITIAL STAFF DATA ???????????????????????????????????????????????????????
// In production: priority order + licensed states come from Monday.com boards
// Availability comes from CentralReach API
const INITIAL_STAFF = {
  rbts: [
    { id: 1, name: "Jordan M.", email: "jordan@clinic.com", priority: 1, active: true, availability: [
      { date: "2026-06-02", start: "09:00", end: "17:00" },
      { date: "2026-06-03", start: "10:00", end: "15:00" },
      { date: "2026-06-04", start: "08:00", end: "12:00" },
    ]},
    { id: 2, name: "Casey R.", email: "casey@clinic.com", priority: 2, active: true, availability: [
      { date: "2026-06-02", start: "11:00", end: "16:00" },
      { date: "2026-06-03", start: "09:00", end: "17:00" },
      { date: "2026-06-05", start: "13:00", end: "18:00" },
    ]},
    { id: 3, name: "Morgan T.", email: "morgan@clinic.com", priority: 3, active: true, availability: [
      { date: "2026-06-02", start: "08:00", end: "11:00" },
      { date: "2026-06-03", start: "14:00", end: "18:00" },
      { date: "2026-06-04", start: "10:00", end: "17:00" },
    ]},
    { id: 4, name: "Alex P.", email: "alex@clinic.com", priority: 4, active: true, availability: [
      { date: "2026-06-02", start: "13:00", end: "18:00" },
      { date: "2026-06-04", start: "09:00", end: "16:00" },
      { date: "2026-06-05", start: "10:00", end: "15:00" },
    ]},
    { id: 5, name: "Riley S.", email: "riley@clinic.com", priority: 5, active: false, availability: [
      { date: "2026-06-02", start: "09:00", end: "14:00" },
      { date: "2026-06-05", start: "09:00", end: "17:00" },
    ]},
  ],
  interviewers: [
    { id: 10, name: "Dana K.", email: "dana@clinic.com", priority: 1, active: true, availability: [
      { date: "2026-06-02", start: "09:00", end: "15:00" },
      { date: "2026-06-03", start: "10:00", end: "14:00" },
      { date: "2026-06-04", start: "09:00", end: "17:00" },
    ]},
    { id: 11, name: "Sam L.", email: "sam@clinic.com", priority: 2, active: true, availability: [
      { date: "2026-06-02", start: "13:00", end: "17:00" },
      { date: "2026-06-03", start: "09:00", end: "16:00" },
      { date: "2026-06-05", start: "10:00", end: "15:00" },
    ]},
  ],
  bcbas: [
    { id: 20, name: "Dr. Priya N.", email: "priya@clinic.com", active: true,
      states: ["Florida", "Georgia", "Alabama"],
      statePriority: { "Florida": 1, "Georgia": 1, "Alabama": 2 },
      availability: [
        { date: "2026-06-02", start: "09:00", end: "17:00" },
        { date: "2026-06-03", start: "10:00", end: "16:00" },
        { date: "2026-06-04", start: "09:00", end: "15:00" },
      ]},
    { id: 21, name: "Dr. Marcus W.", email: "marcus@clinic.com", active: true,
      states: ["Florida", "Texas", "New York"],
      statePriority: { "Florida": 2, "Texas": 1, "New York": 1 },
      availability: [
        { date: "2026-06-02", start: "11:00", end: "17:00" },
        { date: "2026-06-03", start: "09:00", end: "13:00" },
        { date: "2026-06-05", start: "10:00", end: "18:00" },
      ]},
    { id: 22, name: "Dr. Lena C.", email: "lena@clinic.com", active: true,
      states: ["California", "Nevada", "Arizona", "New York"],
      statePriority: { "California": 1, "Nevada": 1, "Arizona": 2, "New York": 2 },
      availability: [
        { date: "2026-06-02", start: "08:00", end: "14:00" },
        { date: "2026-06-04", start: "10:00", end: "17:00" },
        { date: "2026-06-05", start: "09:00", end: "16:00" },
      ]},
    { id: 23, name: "Dr. Theo B.", email: "theo@clinic.com", active: true,
      states: ["Texas", "Oklahoma", "Louisiana"],
      statePriority: { "Texas": 2, "Oklahoma": 1, "Louisiana": 1 },
      availability: [
        { date: "2026-06-03", start: "11:00", end: "17:00" },
        { date: "2026-06-04", start: "09:00", end: "16:00" },
        { date: "2026-06-05", start: "08:00", end: "14:00" },
      ]},
  ],
};

// ??? HELPERS ?????????????????????????????????????????????????????????????????
function timeToMins(t) { const [h, m] = t.split(":").map(Number); return h * 60 + m; }
function minsToTime(m) { return `${Math.floor(m/60).toString().padStart(2,"0")}:${(m%60).toString().padStart(2,"0")}`; }
function formatTime(t) {
  const [h, m] = t.split(":").map(Number);
  return `${h%12||12}:${m.toString().padStart(2,"0")} ${h>=12?"PM":"AM"}`;
}
function formatDate(d) {
  return new Date(d+"T12:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
}

function getStaffPool(apptType, staff, selectedState) {
  if (apptType === "shadow1" || apptType === "shadow2") return staff.rbts.filter(s => s.active).sort((a,b) => a.priority - b.priority);
  if (apptType === "parent_interview") return staff.interviewers.filter(s => s.active).sort((a,b) => a.priority - b.priority);
  if (apptType === "assessment" && selectedState) {
    return staff.bcbas
      .filter(s => s.active && s.states.includes(selectedState))
      .sort((a,b) => (a.statePriority[selectedState]||99) - (b.statePriority[selectedState]||99));
  }
  return [];
}

function buildAvailableSlots(date, pool, duration, bookedSlots) {
  const slotSet = new Set();
  pool.forEach(staff => {
    staff.availability.filter(a => a.date === date).forEach(({ start, end }) => {
      const startM = timeToMins(start), endM = timeToMins(end);
      for (let t = startM; t + duration <= endM; t += 30) {
        const key = `${date}_${minsToTime(t)}`;
        if (!bookedSlots.has(key)) slotSet.add(minsToTime(t));
      }
    });
  });
  return Array.from(slotSet).sort();
}

function getAllDates(pool) {
  const dates = new Set();
  pool.forEach(s => s.availability.forEach(a => dates.add(a.date)));
  return Array.from(dates).sort();
}

function getEligibleStaff(date, startTime, pool, duration, bookedSlots) {
  const startM = timeToMins(startTime), endM = startM + duration;
  return pool.filter(s =>
    s.availability.some(a => a.date === date && timeToMins(a.start) <= startM && timeToMins(a.end) >= endM) &&
    !bookedSlots.has(`${date}_${startTime}_staff${s.id}`)
  );
}

// ??? VIEWS ????????????????????????????????????????????????????????????????????
const VIEW = { BOOKING: "booking", ADMIN: "admin" };
const STEPS = ["Type", "Date", "Time", "Details", "Confirmed"];
const CS = { IDLE:"idle", AWAITING:"awaiting", TRAINER_CONFIRMED:"trainer_confirmed", SEARCHING:"searching", FAILED:"failed", BOTH:"both", EXPIRED:"expired" };
const MOCK_OUTCOMES = ["timeout","timeout","confirm"];

// ??? ROOT ?????????????????????????????????????????????????????????????????????
export default function App() {
  const [view, setView] = useState(VIEW.BOOKING);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminPw, setAdminPw] = useState("");
  const [adminError, setAdminError] = useState(false);

  function handleAdminLogin() {
    if (adminPw === "admin123") { setAdminAuthed(true); setAdminError(false); }
    else { setAdminError(true); }
  }

  return (
    <div style={{ minHeight:"100vh", background:"#0a0a0f", fontFamily:"'DM Sans',sans-serif", color:"#e8e4dc" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Fraunces:wght@300;400;600&display=swap" rel="stylesheet" />
      <GlobalStyles />
      {view === VIEW.BOOKING
        ? <BookingApp staff={staff} onAdminClick={() => setView(VIEW.ADMIN)} />
        : adminAuthed
          ? <AdminPanel staff={staff} setStaff={setStaff} onBack={() => setView(VIEW.BOOKING)} />
          : <AdminLogin pw={adminPw} setPw={setAdminPw} error={adminError} onLogin={handleAdminLogin} onBack={() => { setView(VIEW.BOOKING); setAdminPw(""); setAdminError(false); }} />
      }
    </div>
  );
}

// ??? GLOBAL STYLES ????????????????????????????????????????????????????????????
function GlobalStyles() {
  return <style>{`
    *{box-sizing:border-box;margin:0;padding:0}
    ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:#0a0a0f}::-webkit-scrollbar-thumb{background:#2a2a3a;border-radius:2px}
    .slot-btn{background:#12121a;border:1px solid #2a2a3a;color:#c8c4bc;padding:12px 16px;border-radius:8px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;transition:all .18s ease;width:100%}
    .slot-btn:hover{border-color:#6b63ff;color:#fff;background:#16162a;transform:translateY(-1px)}
    .slot-btn.selected{background:#6b63ff;border-color:#6b63ff;color:#fff;box-shadow:0 4px 20px rgba(107,99,255,.35)}
    .date-btn{background:#12121a;border:1px solid #2a2a3a;color:#c8c4bc;padding:14px 18px;border-radius:10px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:14px;transition:all .18s ease;text-align:left;width:100%}
    .date-btn:hover{border-color:#6b63ff;color:#fff;background:#16162a}
    .date-btn.selected{border-color:#6b63ff;background:#1a1a2e;color:#fff}
    .date-btn.no-slots{opacity:.35;cursor:not-allowed}
    .date-btn.no-slots:hover{border-color:#2a2a3a;background:#12121a;color:#c8c4bc}
    .input-field{background:#12121a;border:1px solid #2a2a3a;border-radius:8px;color:#e8e4dc;padding:12px 14px;font-family:'DM Sans',sans-serif;font-size:14px;width:100%;outline:none;transition:border-color .18s}
    .input-field:focus{border-color:#6b63ff}
    .input-field::placeholder{color:#4a4a5a}
    .primary-btn{background:#6b63ff;border:none;color:#fff;padding:13px 28px;border-radius:8px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:600;transition:all .18s ease}
    .primary-btn:hover:not(:disabled){background:#7c75ff;transform:translateY(-1px);box-shadow:0 6px 24px rgba(107,99,255,.4)}
    .primary-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
    .ghost-btn{background:transparent;border:1px solid #2a2a3a;color:#8a8a9a;padding:11px 22px;border-radius:8px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:13px;transition:all .18s ease}
    .ghost-btn:hover{border-color:#4a4a5a;color:#c8c4bc}
    .confirm-btn{background:rgba(62,207,142,.12);border:1px solid rgba(62,207,142,.3);color:#3ecf8e;padding:13px 24px;border-radius:8px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:600;transition:all .18s ease;width:100%}
    .confirm-btn:hover:not(:disabled){background:rgba(62,207,142,.2)}
    .confirm-btn:disabled{opacity:.4;cursor:not-allowed}
    .notice-box{background:rgba(107,99,255,.08);border:1px solid rgba(107,99,255,.2);border-radius:8px;padding:11px 14px;font-size:12px;color:#9a94ff;line-height:1.5}
    .warn-box{background:rgba(255,160,60,.08);border:1px solid rgba(255,160,60,.25);border-radius:8px;padding:11px 14px;font-size:12px;color:#e8a844;line-height:1.5}
    .error-box{background:rgba(255,80,80,.08);border:1px solid rgba(255,80,80,.25);border-radius:8px;padding:11px 14px;font-size:12px;color:#ff7070;line-height:1.5}
    .success-box{background:rgba(62,207,142,.08);border:1px solid rgba(62,207,142,.25);border-radius:8px;padding:11px 14px;font-size:12px;color:#3ecf8e;line-height:1.5}
    .confirm-card{background:linear-gradient(135deg,#12121a,#1a1a2e);border:1px solid #2a2a4a;border-radius:14px;padding:22px}
    .confirm-row{display:flex;justify-content:space-between;align-items:flex-start;padding:8px 0;border-bottom:1px solid #1e1e2e}
    .confirm-row:last-child{border-bottom:none}
    .confirm-label{font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:#5a5a7a;font-weight:600;padding-right:12px;flex-shrink:0}
    .confirm-value{font-size:13px;color:#e8e4dc;font-weight:500;text-align:right}
    .step-dot{width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;transition:all .3s;flex-shrink:0}
    .step-line{flex:1;height:1px;background:#2a2a3a;transition:background .3s;margin-bottom:16px}
    .step-line.done{background:#6b63ff}
    .cascade-log{background:#0d0d15;border:1px solid #1e1e2a;border-radius:8px;padding:10px;max-height:160px;overflow-y:auto}
    .log-row{font-size:11px;padding:3px 0;border-bottom:1px solid #141420;display:flex;gap:8px}
    .log-row:last-child{border-bottom:none}
    .log-time{color:#3a3a5a;white-space:nowrap;flex-shrink:0}
    .log-info{color:#6a6a9a}.log-success{color:#3ecf8e}.log-warn{color:#e8a844}.log-error{color:#ff7070}
    .countdown-bar-track{background:#1e1e2a;border-radius:4px;height:4px;overflow:hidden;margin-top:5px}
    .countdown-bar-fill{height:100%;border-radius:4px;transition:width .25s linear}
    @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    .fade-up{animation:fadeUp .3s ease forwards}
    @keyframes spin{to{transform:rotate(360deg)}}
    .spinner{width:13px;height:13px;border:2px solid rgba(255,255,255,.25);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;display:inline-block}
    .spinner-sm{width:9px;height:9px;border:1.5px solid rgba(107,99,255,.3);border-top-color:#9a94ff;border-radius:50%;animation:spin .7s linear infinite;display:inline-block}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
    .pulse{animation:pulse 1.5s ease infinite}
    .appt-card{background:#12121a;border:1px solid #2a2a3a;border-radius:12px;padding:18px;cursor:pointer;transition:all .18s ease;text-align:left;width:100%}
    .appt-card:hover{border-color:#6b63ff;background:#16162a;transform:translateY(-2px)}
    .appt-card.selected{border-color:#6b63ff;background:#1a1a2e;box-shadow:0 4px 24px rgba(107,99,255,.2)}
    .admin-card{background:#12121a;border:1px solid #2a2a3a;border-radius:12px;padding:18px;margin-bottom:12px}
    .admin-tab{padding:8px 18px;border-radius:6px;cursor:pointer;font-size:13px;font-weight:500;border:1px solid transparent;transition:all .18s;background:transparent;color:#6a6a8a;font-family:'DM Sans',sans-serif}
    .admin-tab:hover{color:#c8c4bc}
    .admin-tab.active{background:#1a1a2e;border-color:#2a2a4a;color:#9a94ff}
    .staff-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #1a1a2a}
    .staff-row:last-child{border-bottom:none}
    .drag-handle{color:#3a3a5a;cursor:grab;font-size:16px;user-select:none;padding:0 4px}
    .drag-handle:active{cursor:grabbing}
    .toggle{width:36px;height:20px;border-radius:10px;cursor:pointer;transition:background .2s;border:none;position:relative;flex-shrink:0}
    .toggle-knob{width:14px;height:14px;background:#fff;border-radius:50%;position:absolute;top:3px;transition:left .2s}
    .priority-badge{background:#1e1e2e;border:1px solid #2a2a4a;border-radius:4px;padding:2px 8px;font-size:11px;color:#6b63ff;font-weight:600;min-width:28px;text-align:center}
    .state-tag{background:#1a1a2e;border:1px solid #2a2a4a;border-radius:4px;padding:2px 8px;font-size:11px;color:#9a94ff;display:inline-flex;align-items:center;gap:4px}
    select.input-field{appearance:none;cursor:pointer}
  `}</style>;
}

// ??? ADMIN LOGIN ??????????????????????????????????????????????????????????????
function AdminLogin({ pw, setPw, error, onLogin, onBack }) {
  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ width:"100%", maxWidth:380 }} className="fade-up">
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ fontSize:36, marginBottom:10 }}>??</div>
          <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:24, fontWeight:300, color:"#fff" }}>Admin Panel</h2>
          <p style={{ color:"#5a5a7a", fontSize:13, marginTop:6 }}>Enter your admin password to continue.</p>
        </div>
        <input className="input-field" type="password" placeholder="Password" value={pw}
          onChange={e => setPw(e.target.value)} onKeyDown={e => e.key === "Enter" && onLogin()}
          style={{ marginBottom:10 }} />
        {error && <div className="error-box" style={{ marginBottom:10 }}>Incorrect password.</div>}
        <button className="primary-btn" style={{ width:"100%", marginBottom:10 }} onClick={onLogin}>Unlock ?</button>
        <button className="ghost-btn" style={{ width:"100%" }} onClick={onBack}>? Back to Scheduler</button>
        <p style={{ textAlign:"center", fontSize:11, color:"#3a3a5a", marginTop:12 }}>Demo password: admin123</p>
      </div>
    </div>
  );
}

// ??? ADMIN PANEL ??????????????????????????????????????????????????????????????
function AdminPanel({ staff, setStaff, onBack }) {
  const [tab, setTab] = useState("rbts");
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [editingStates, setEditingStates] = useState(null); // bcba id
  const [newState, setNewState] = useState("");
  const [newStatePriority, setNewStatePriority] = useState(1);

  const poolKey = tab;
  const pool = staff[poolKey];

  function moveItem(fromIdx, toIdx) {
    if (fromIdx === toIdx) return;
    setStaff(prev => {
      const arr = [...prev[poolKey]];
      const [item] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, item);
      return { ...prev, [poolKey]: arr.map((s, i) => ({ ...s, priority: i + 1 })) };
    });
  }

  function toggleActive(id) {
    setStaff(prev => ({
      ...prev,
      [poolKey]: prev[poolKey].map(s => s.id === id ? { ...s, active: !s.active } : s)
    }));
  }

  function addStateToFBCA(bcbaId, state, priority) {
    setStaff(prev => ({
      ...prev,
      bcbas: prev.bcbas.map(b => b.id !== bcbaId ? b : {
        ...b,
        states: b.states.includes(state) ? b.states : [...b.states, state],
        statePriority: { ...b.statePriority, [state]: priority }
      })
    }));
  }

  function removeStateFromBCBA(bcbaId, state) {
    setStaff(prev => ({
      ...prev,
      bcbas: prev.bcbas.map(b => {
        if (b.id !== bcbaId) return b;
        const states = b.states.filter(s => s !== state);
        const statePriority = { ...b.statePriority };
        delete statePriority[state];
        return { ...b, states, statePriority };
      })
    }));
  }

  function updateBCBAStatePriority(bcbaId, state, priority) {
    setStaff(prev => ({
      ...prev,
      bcbas: prev.bcbas.map(b => b.id !== bcbaId ? b : {
        ...b,
        statePriority: { ...b.statePriority, [state]: parseInt(priority) }
      })
    }));
  }

  const tabs = [
    { key: "rbts", label: "Senior RBTs", sub: "Shadowing Sessions" },
    { key: "interviewers", label: "Interviewers", sub: "Parent Interviews" },
    { key: "bcbas", label: "BCBAs / Supervisors", sub: "Assessment & Observation" },
  ];

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column" }}>
      {/* Header */}
      <header style={{ padding:"16px 24px", borderBottom:"1px solid #1a1a2a", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <div style={{ fontFamily:"'Fraunces',serif", fontSize:18, fontWeight:400, color:"#fff" }}>Admin Panel</div>
          <div style={{ fontSize:11, color:"#5a5a7a", marginTop:2, textTransform:"uppercase", letterSpacing:"0.06em" }}>Staff Priority Management</div>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <div style={{ fontSize:11, color:"#3a3a5a", background:"#12121a", border:"1px solid #2a2a3a", borderRadius:6, padding:"4px 10px" }}>
            ?? Monday.com sync coming soon
          </div>
          <button className="ghost-btn" onClick={onBack}>? Scheduler</button>
        </div>
      </header>

      <div style={{ maxWidth:720, margin:"0 auto", width:"100%", padding:24, flex:1 }}>
        {/* Tabs */}
        <div style={{ display:"flex", gap:6, marginBottom:24, background:"#0d0d15", border:"1px solid #1a1a2a", borderRadius:8, padding:4 }}>
          {tabs.map(t => (
            <button key={t.key} className={`admin-tab${tab === t.key ? " active" : ""}`} style={{ flex:1, textAlign:"center" }} onClick={() => setTab(t.key)}>
              <div>{t.label}</div>
              <div style={{ fontSize:10, opacity:.6, marginTop:1 }}>{t.sub}</div>
            </button>
          ))}
        </div>

        {/* RBTs + Interviewers */}
        {(tab === "rbts" || tab === "interviewers") && (
          <div className="fade-up">
            <div style={{ fontSize:12, color:"#5a5a7a", marginBottom:14, lineHeight:1.6 }}>
              Drag rows to reorder priority. Priority 1 is assigned first. Toggle to deactivate without removing.
            </div>
            <div className="admin-card">
              {pool.map((member, idx) => (
                <div key={member.id} className="staff-row"
                  draggable
                  onDragStart={() => setDragging(idx)}
                  onDragOver={e => { e.preventDefault(); setDragOver(idx); }}
                  onDrop={() => { moveItem(dragging, dragOver); setDragging(null); setDragOver(null); }}
                  onDragEnd={() => { setDragging(null); setDragOver(null); }}
                  style={{ opacity: dragging === idx ? 0.4 : 1, background: dragOver === idx && dragging !== idx ? "#1a1a2e" : "transparent", borderRadius:6, transition:"background .15s" }}
                >
                  <span className="drag-handle">?</span>
                  <span className="priority-badge">#{idx + 1}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:14, fontWeight:500, color: member.active ? "#e8e4dc" : "#4a4a5a" }}>{member.name}</div>
                    <div style={{ fontSize:11, color:"#4a4a6a" }}>{member.email}</div>
                  </div>
                  <button className="toggle" onClick={() => toggleActive(member.id)}
                    style={{ background: member.active ? "#6b63ff" : "#2a2a3a" }}>
                    <div className="toggle-knob" style={{ left: member.active ? 19 : 3 }} />
                  </button>
                  <span style={{ fontSize:11, color: member.active ? "#3ecf8e" : "#4a4a5a", width:50, textAlign:"right" }}>
                    {member.active ? "Active" : "Inactive"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BCBAs */}
        {tab === "bcbas" && (
          <div className="fade-up">
            <div style={{ fontSize:12, color:"#5a5a7a", marginBottom:14, lineHeight:1.6 }}>
              Each BCBA has per-state priority rankings. Lower number = higher priority for that state. Drag to reorder global fallback order.
            </div>
            {pool.map((bcba, idx) => (
              <div key={bcba.id} className="admin-card" style={{ borderColor: !bcba.active ? "#1a1a2a" : "#2a2a3a" }}>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                  <span className="drag-handle"
                    draggable
                    onDragStart={() => setDragging(idx)}
                    onDragOver={e => { e.preventDefault(); setDragOver(idx); }}
                    onDrop={() => { moveItem(dragging, dragOver); setDragging(null); setDragOver(null); }}
                    onDragEnd={() => { setDragging(null); setDragOver(null); }}
                  >?</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:600, color: bcba.active ? "#fff" : "#4a4a5a" }}>{bcba.name}</div>
                    <div style={{ fontSize:11, color:"#4a4a6a" }}>{bcba.email}</div>
                  </div>
                  <button className="toggle" onClick={() => toggleActive(bcba.id)}
                    style={{ background: bcba.active ? "#6b63ff" : "#2a2a3a" }}>
                    <div className="toggle-knob" style={{ left: bcba.active ? 19 : 3 }} />
                  </button>
                  <span style={{ fontSize:11, color: bcba.active ? "#3ecf8e" : "#4a4a5a", width:50, textAlign:"right" }}>
                    {bcba.active ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Licensed states */}
                <div style={{ fontSize:11, color:"#5a5a7a", marginBottom:8, textTransform:"uppercase", letterSpacing:"0.07em" }}>Licensed States</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:10 }}>
                  {bcba.states.map(state => (
                    <div key={state} className="state-tag">
                      {state}
                      <span style={{ fontSize:10, color:"#6b63ff", marginLeft:2 }}>P{bcba.statePriority[state]||1}</span>
                      {editingStates === bcba.id && (
                        <button onClick={() => removeStateFromBCBA(bcba.id, state)}
                          style={{ background:"none", border:"none", color:"#ff7070", cursor:"pointer", fontSize:12, padding:"0 0 0 2px", lineHeight:1 }}>?</button>
                      )}
                    </div>
                  ))}
                </div>

                {editingStates === bcba.id ? (
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap", alignItems:"center" }}>
                    <select className="input-field" style={{ flex:2, minWidth:140, fontSize:12, padding:"7px 10px" }}
                      value={newState} onChange={e => setNewState(e.target.value)}>
                      <option value="">Select state…</option>
                      {US_STATES.filter(s => !bcba.states.includes(s)).map(s => <option key={s}>{s}</option>)}
                    </select>
                    <select className="input-field" style={{ width:80, fontSize:12, padding:"7px 10px" }}
                      value={newStatePriority} onChange={e => setNewStatePriority(e.target.value)}>
                      {[1,2,3,4,5].map(n => <option key={n} value={n}>P{n}</option>)}
                    </select>
                    <button className="primary-btn" style={{ padding:"7px 14px", fontSize:12 }}
                      disabled={!newState}
                      onClick={() => { addStateToFBCA(bcba.id, newState, parseInt(newStatePriority)); setNewState(""); }}>
                      Add
                    </button>
                    <button className="ghost-btn" style={{ padding:"7px 14px", fontSize:12 }}
                      onClick={() => setEditingStates(null)}>Done</button>
                  </div>
                ) : (
                  <button className="ghost-btn" style={{ fontSize:12, padding:"6px 14px" }}
                    onClick={() => { setEditingStates(bcba.id); setNewState(""); setNewStatePriority(1); }}>
                    ?? Edit States & Priority
                  </button>
                )}

                {/* Per-state priority editor */}
                {editingStates === bcba.id && bcba.states.length > 0 && (
                  <div style={{ marginTop:10, background:"#0d0d15", borderRadius:6, padding:10 }}>
                    <div style={{ fontSize:10, color:"#4a4a6a", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.07em" }}>Adjust State Priority</div>
                    {bcba.states.map(state => (
                      <div key={state} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
                        <span style={{ flex:1, fontSize:12, color:"#c8c4bc" }}>{state}</span>
                        <select className="input-field" style={{ width:70, fontSize:12, padding:"5px 8px" }}
                          value={bcba.statePriority[state]||1}
                          onChange={e => updateBCBAStatePriority(bcba.id, state, e.target.value)}>
                          {[1,2,3,4,5].map(n => <option key={n} value={n}>P{n}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ??? BOOKING APP ??????????????????????????????????????????????????????????????
function BookingApp({ staff, onAdminClick }) {
  const [step, setStep] = useState(0);
  const [apptType, setApptType] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookedSlots] = useState(new Set());
  const [traineeInfo, setTraineeInfo] = useState({ name:"", email:"" });
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(null);
  const [nextRefreshIn, setNextRefreshIn] = useState(POLL_INTERVAL_MS);
  const lastRefreshedRef = useRef(null);

  // Cascade
  const [cascadeState, setCascadeState] = useState(CS.IDLE);
  const [traineeConfirmed, setTraineeConfirmed] = useState(false);
  const [currentTrainerAttempt, setCurrentTrainerAttempt] = useState(0);
  const [currentTrainer, setCurrentTrainer] = useState(null);
  const [cascadeLog, setCascadeLog] = useState([]);
  const [cascadeCountdown, setCascadeCountdown] = useState(null);
  const [eligibleStaff, setEligibleStaff] = useState([]);
  const cascadeTimer = useRef(null);
  const cascadeCountdownInterval = useRef(null);

  const duration = apptType ? SESSION_DURATIONS[apptType] : 120;
  const pool = apptType ? getStaffPool(apptType, staff, selectedState) : [];
  const dates = getAllDates(pool);
  const availableSlots = selectedDate ? buildAvailableSlots(selectedDate, pool, duration, bookedSlots) : [];
  const minsUntilRefresh = Math.ceil(nextRefreshIn / 60000);

  // CR sync simulation
  useEffect(() => {
    const iv = setInterval(() => {
      if (lastRefreshedRef.current) setNextRefreshIn(Math.max(0, POLL_INTERVAL_MS - (Date.now() - lastRefreshedRef.current)));
    }, 1000);
    const now = Date.now(); lastRefreshedRef.current = now; setLastRefreshed(now);
    return () => clearInterval(iv);
  }, []);

  function logCascade(msg, type="info") {
    setCascadeLog(l => [...l, { msg, type, time: new Date().toLocaleTimeString() }]);
  }

  function startCascadeAttempt(attempt, trainers) {
    if (attempt >= trainers.length || attempt >= 3) {
      clearInterval(cascadeCountdownInterval.current);
      setCascadeState(CS.FAILED);
      logCascade("All staff exhausted — booking cancelled. Trainee notified to rebook.", "error");
      return;
    }
    const trainer = trainers[attempt];
    setCurrentTrainer(trainer);
    setCurrentTrainerAttempt(attempt);
    setCascadeCountdown(CASCADE_WINDOW_MS);
    logCascade(`${attempt === 0 ? "Staff notified" : "Escalating"}: ${trainer.name} — 15 min to confirm.`, "info");
    setCascadeState(CS.SEARCHING);
    clearInterval(cascadeCountdownInterval.current);
    const startTime = Date.now();
    cascadeCountdownInterval.current = setInterval(() => {
      setCascadeCountdown(Math.max(0, CASCADE_WINDOW_MS - (Date.now() - startTime)));
    }, 250);
    clearTimeout(cascadeTimer.current);
    cascadeTimer.current = setTimeout(() => {
      clearInterval(cascadeCountdownInterval.current);
      const outcome = MOCK_OUTCOMES[attempt] || "timeout";
      if (outcome === "confirm") {
        logCascade(`${trainer.name} confirmed! ?`, "success");
        setCurrentTrainer(trainer);
        setTraineeConfirmed(tc => {
          if (tc) { setCascadeState(CS.BOTH); logCascade("Both confirmed — Teams link sent!", "success"); }
          else { setCascadeState(CS.TRAINER_CONFIRMED); logCascade("Waiting for trainee RSVP (24hr deadline).", "info"); }
          return tc;
        });
      } else {
        logCascade(`${trainer.name} did not respond — escalating.`, "warn");
        startCascadeAttempt(attempt + 1, trainers);
      }
    }, CASCADE_WINDOW_MS);
  }

  function handleTraineeConfirm() {
    setTraineeConfirmed(true);
    logCascade(`Trainee ${booking?.trainee?.name} confirmed.`, "success");
    setCascadeState(prev => {
      if (prev === CS.TRAINER_CONFIRMED) { logCascade("Both confirmed — Teams link sent!", "success"); return CS.BOTH; }
      return prev;
    });
  }

  async function handleBook() {
    setSubmitting(true); setBookingError(null);
    await new Promise(r => setTimeout(r, 600));
    const slots = buildAvailableSlots(selectedDate, pool, duration, bookedSlots);
    if (!slots.includes(selectedSlot)) {
      setBookingError("That slot is no longer available. Please select a new time.");
      setSubmitting(false); setStep(2); return;
    }
    const eligible = getEligibleStaff(selectedDate, selectedSlot, pool, duration, bookedSlots);
    if (!eligible.length) {
      setBookingError("No staff available for this slot. Please choose another time.");
      setSubmitting(false); setStep(2); return;
    }
    setBooking({
      date: selectedDate, time: selectedSlot,
      endTime: minsToTime(timeToMins(selectedSlot) + duration),
      trainee: traineeInfo, apptType,
      confirmId: Math.random().toString(36).slice(2,9).toUpperCase(),
      bookedAt: new Date(),
    });
    setEligibleStaff(eligible);
    setSubmitting(false);
    setCascadeState(CS.AWAITING); setCascadeLog([]); setTraineeConfirmed(false);
    setStep(4);
    setTimeout(() => {
      logCascade(`Booking confirmed. Notifying first available staff member.`, "info");
      startCascadeAttempt(0, eligible);
    }, 1000);
  }

  useEffect(() => () => { clearTimeout(cascadeTimer.current); clearInterval(cascadeCountdownInterval.current); }, []);

  function resetAll() {
    setStep(0); setApptType(null); setSelectedState(null); setSelectedDate(null);
    setSelectedSlot(null); setTraineeInfo({ name:"", email:"" }); setBooking(null);
    setBookingError(null); setCascadeState(CS.IDLE); setCascadeLog([]); setTraineeConfirmed(false);
    clearTimeout(cascadeTimer.current); clearInterval(cascadeCountdownInterval.current);
  }

  const cascadeSecsLeft = cascadeCountdown !== null ? Math.ceil(cascadeCountdown / 1000) : null;
  const needsState = apptType === "assessment";

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column" }}>
      {/* Header */}
      <header style={{ padding:"16px 22px", borderBottom:"1px solid #1a1a2a", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <div style={{ fontFamily:"'Fraunces',serif", fontSize:18, fontWeight:400, color:"#fff" }}>Session Scheduler</div>
          <div style={{ fontSize:10, color:"#5a5a7a", marginTop:2, textTransform:"uppercase", letterSpacing:"0.06em" }}>
            {apptType ? APPT_LABELS[apptType] : "Select Appointment Type"}
          </div>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:"#3ecf8e", display:"inline-block" }} />
            <span style={{ fontSize:11, color:"#3ecf8e" }}>Live</span>
            <span style={{ fontSize:10, color:"#3a3a5a" }}>· sync {minsUntilRefresh}m</span>
          </div>
          <button className="ghost-btn" style={{ fontSize:11, padding:"5px 12px" }} onClick={onAdminClick}>? Admin</button>
        </div>
      </header>

      {/* Step indicator */}
      <div style={{ padding:"16px 22px 0", maxWidth:600, margin:"0 auto", width:"100%" }}>
        <div style={{ display:"flex", alignItems:"center" }}>
          {STEPS.map((s, i) => (
            <div key={i} style={{ display:"contents" }}>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
                <div className="step-dot" style={{ background:i<=step?"#6b63ff":"#12121a", border:i<=step?"none":"1px solid #2a2a3a", color:i<=step?"#fff":"#4a4a5a", fontSize:10 }}>
                  {i<step?"?":i+1}
                </div>
                <span style={{ fontSize:"9px", color:i===step?"#9a94ff":"#3a3a4a", textTransform:"uppercase", letterSpacing:"0.06em", whiteSpace:"nowrap" }}>{s}</span>
              </div>
              {i < STEPS.length-1 && <div className={`step-line${i<step?" done":""}`} />}
            </div>
          ))}
        </div>
      </div>

      <main style={{ flex:1, padding:"22px", maxWidth:600, margin:"0 auto", width:"100%" }}>

        {/* STEP 0 — Appointment Type */}
        {step === 0 && (
          <div className="fade-up">
            <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:24, fontWeight:300, marginBottom:6, color:"#fff" }}>What type of appointment?</h2>
            <p style={{ color:"#5a5a7a", fontSize:13, marginBottom:20 }}>Select the session type to see available times.</p>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {Object.entries(APPT_LABELS).map(([key, label]) => (
                <button key={key} className={`appt-card${apptType===key?" selected":""}`} onClick={() => setApptType(key)}>
                  <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                    <span style={{ fontSize:24 }}>{APPT_ICONS[key]}</span>
                    <div>
                      <div style={{ fontSize:15, fontWeight:600, color: apptType===key?"#fff":"#c8c4bc", marginBottom:2 }}>{label}</div>
                      <div style={{ fontSize:12, color:"#5a5a7a" }}>{APPT_DESCRIPTIONS[key]}</div>
                    </div>
                    {apptType===key && <span style={{ marginLeft:"auto", color:"#6b63ff", fontSize:18 }}>?</span>}
                  </div>
                </button>
              ))}
            </div>
            <div style={{ marginTop:22, display:"flex", justifyContent:"flex-end" }}>
              <button className="primary-btn" disabled={!apptType} onClick={() => setStep(1)}>Continue ?</button>
            </div>
          </div>
        )}

        {/* STEP 1 — Date (+ state for assessment) */}
        {step === 1 && (
          <div className="fade-up">
            <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:24, fontWeight:300, marginBottom:6, color:"#fff" }}>Choose a date</h2>
            <p style={{ color:"#5a5a7a", fontSize:13, marginBottom:16 }}>Availability is live-synced from CentralReach.</p>

            {/* State selector for assessment */}
            {needsState && (
              <div style={{ marginBottom:18 }}>
                <label style={{ fontSize:11, color:"#6a6a8a", textTransform:"uppercase", letterSpacing:"0.08em", display:"block", marginBottom:6 }}>Select Your State</label>
                <select className="input-field select" value={selectedState||""} onChange={e => { setSelectedState(e.target.value); setSelectedDate(null); setSelectedSlot(null); }}>
                  <option value="">Choose a state…</option>
                  {US_STATES.map(s => <option key={s}>{s}</option>)}
                </select>
                {selectedState && (
                  <div style={{ marginTop:8 }} className="notice-box">
                    Showing available BCBAs licensed in <strong>{selectedState}</strong>.
                  </div>
                )}
              </div>
            )}

            {(!needsState || selectedState) && (
              <>
                {dates.length === 0
                  ? <div style={{ textAlign:"center", padding:"32px 0", color:"#4a4a6a", fontSize:13 }}>
                      No availability found{needsState && selectedState ? ` in ${selectedState}` : ""}.
                    </div>
                  : <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      {dates.map(date => {
                        const slots = buildAvailableSlots(date, pool, duration, bookedSlots);
                        const hasSlots = slots.length > 0;
                        const dateObj = new Date(date+"T12:00:00");
                        return (
                          <button key={date} className={`date-btn${selectedDate===date?" selected":""}${!hasSlots?" no-slots":""}`} onClick={() => hasSlots && setSelectedDate(date)}>
                            <div style={{ fontSize:11, color:"#6b63ff", fontWeight:600, textTransform:"uppercase", letterSpacing:".07em", marginBottom:3 }}>
                              {dateObj.toLocaleDateString("en-US",{weekday:"long"})}
                            </div>
                            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                              <div style={{ fontSize:14, fontWeight:500 }}>{dateObj.toLocaleDateString("en-US",{month:"long",day:"numeric"})}</div>
                              <div style={{ fontSize:11, color:hasSlots?"#6b63ff":"#3a3a4a" }}>{hasSlots?`${slots.length} slot${slots.length!==1?"s":""}` : "Unavailable"}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                }
              </>
            )}
            <div style={{ marginTop:22, display:"flex", justifyContent:"space-between" }}>
              <button className="ghost-btn" onClick={() => { setStep(0); setSelectedDate(null); setSelectedSlot(null); setSelectedState(null); }}>? Back</button>
              <button className="primary-btn" disabled={!selectedDate} onClick={() => setStep(2)}>Continue ?</button>
            </div>
          </div>
        )}

        {/* STEP 2 — Time */}
        {step === 2 && (
          <div className="fade-up">
            <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:24, fontWeight:300, marginBottom:6, color:"#fff" }}>Choose a time</h2>
            <p style={{ color:"#5a5a7a", fontSize:13, marginBottom:6 }}>{formatDate(selectedDate)} · {duration} min session</p>
            {bookingError && (
              <div className="error-box" style={{ marginBottom:12 }}>
                ?? {bookingError}
                <button onClick={() => setBookingError(null)} style={{ float:"right", background:"none", border:"none", color:"#ff7070", cursor:"pointer" }}>?</button>
              </div>
            )}
            <div className="notice-box" style={{ marginBottom:16 }}>Availability is live-synced from CentralReach.</div>
            {availableSlots.length === 0
              ? <div style={{ textAlign:"center", padding:"28px 0", color:"#4a4a6a", fontSize:13 }}>No slots available on this date.</div>
              : <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:8 }}>
                  {availableSlots.map(slot => (
                    <button key={slot} className={`slot-btn${selectedSlot===slot?" selected":""}`} onClick={() => setSelectedSlot(slot)}>
                      <div style={{ fontSize:13 }}>{formatTime(slot)}</div>
                      <div style={{ fontSize:10, opacity:.55, marginTop:2 }}>? {formatTime(minsToTime(timeToMins(slot)+duration))}</div>
                    </button>
                  ))}
                </div>
            }
            <div style={{ marginTop:22, display:"flex", justifyContent:"space-between" }}>
              <button className="ghost-btn" onClick={() => { setStep(1); setSelectedSlot(null); setBookingError(null); }}>? Back</button>
              <button className="primary-btn" disabled={!selectedSlot} onClick={() => setStep(3)}>Continue ?</button>
            </div>
          </div>
        )}

        {/* STEP 3 — Details */}
        {step === 3 && (
          <div className="fade-up">
            <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:24, fontWeight:300, marginBottom:6, color:"#fff" }}>Your details</h2>
            <p style={{ color:"#5a5a7a", fontSize:13, marginBottom:18 }}>We'll send your RSVP and Teams link here.</p>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div>
                <label style={{ fontSize:11, color:"#6a6a8a", textTransform:"uppercase", letterSpacing:".08em", display:"block", marginBottom:5 }}>Full Name</label>
                <input className="input-field" placeholder="Your name" value={traineeInfo.name} onChange={e => setTraineeInfo(p => ({...p, name:e.target.value}))} />
              </div>
              <div>
                <label style={{ fontSize:11, color:"#6a6a8a", textTransform:"uppercase", letterSpacing:".08em", display:"block", marginBottom:5 }}>Email Address</label>
                <input className="input-field" type="email" placeholder="you@email.com" value={traineeInfo.email} onChange={e => setTraineeInfo(p => ({...p, email:e.target.value}))} />
              </div>
            </div>
            <div style={{ marginTop:16, background:"#12121a", border:"1px solid #2a2a3a", borderRadius:10, padding:14 }}>
              <div style={{ fontSize:10, color:"#5a5a7a", textTransform:"uppercase", letterSpacing:".08em", marginBottom:8 }}>Summary</div>
              {[
                ["Type", APPT_LABELS[apptType]],
                ...(needsState && selectedState ? [["State", selectedState]] : []),
                ["Date", formatDate(selectedDate)],
                ["Time", `${formatTime(selectedSlot)} – ${formatTime(minsToTime(timeToMins(selectedSlot)+duration))}`],
              ].map(([label, val]) => (
                <div key={label} style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ color:"#6a6a8a", fontSize:12 }}>{label}</span>
                  <span style={{ fontSize:12, fontWeight:500 }}>{val}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop:18, display:"flex", justifyContent:"space-between" }}>
              <button className="ghost-btn" onClick={() => setStep(2)}>? Back</button>
              <button className="primary-btn" disabled={!traineeInfo.name||!traineeInfo.email||submitting} onClick={handleBook}>
                {submitting ? <span style={{ display:"flex", alignItems:"center", gap:7 }}><span className="spinner" />Checking…</span> : "Confirm Booking ?"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 4 — Confirmed + Cascade */}
        {step === 4 && booking && (
          <div className="fade-up">
            <div style={{ textAlign:"center", marginBottom:22 }}>
              <div style={{ fontSize:38, marginBottom:8 }}>
                {cascadeState===CS.BOTH?"??":cascadeState===CS.FAILED?"??":"?"}
              </div>
              <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:24, fontWeight:300, color:"#fff", marginBottom:5 }}>
                {cascadeState===CS.BOTH?"You're all set!"
                  :cascadeState===CS.FAILED?"Session Cancelled"
                  :cascadeState===CS.SEARCHING?"Finding Your Staff…"
                  :cascadeState===CS.TRAINER_CONFIRMED?"Staff Confirmed ?"
                  :"Booking Received"}
              </h2>
              <p style={{ color:"#5a5a7a", fontSize:13, lineHeight:1.7 }}>
                {cascadeState===CS.BOTH && "Both parties confirmed. A Teams link has been sent to both of you."}
                {cascadeState===CS.FAILED && "We couldn't confirm staff for this slot. Please select a new time."}
                {cascadeState===CS.SEARCHING && "We're working on confirming your session — you'll have an update within 45 minutes."}
                {cascadeState===CS.TRAINER_CONFIRMED && "Staff confirmed! Please confirm your attendance below to receive the Teams link."}
                {(cascadeState===CS.AWAITING||cascadeState===CS.IDLE) && "Your booking is in. Staff have been notified and will confirm shortly."}
              </p>
            </div>

            <div className="confirm-card">
              {[
                ["Confirmation", <span style={{ fontFamily:"monospace", color:"#9a94ff", letterSpacing:".1em" }}>#{booking.confirmId}</span>],
                ["Appointment", APPT_LABELS[booking.apptType]],
                ...(needsState && selectedState ? [["State", selectedState]] : []),
                ["Date", formatDate(booking.date)],
                ["Time", `${formatTime(booking.time)} – ${formatTime(booking.endTime)}`],
                ["Name", booking.trainee.name],
                ["Your RSVP", traineeConfirmed
                  ? <span style={{ color:"#3ecf8e" }}>? Confirmed</span>
                  : <span style={{ color:"#e8a844" }}>? Pending — confirm by 24hrs prior</span>],
                ["Staff RSVP", cascadeState===CS.BOTH||cascadeState===CS.TRAINER_CONFIRMED
                  ? <span style={{ color:"#3ecf8e" }}>? Confirmed</span>
                  : cascadeState===CS.FAILED
                    ? <span style={{ color:"#ff7070" }}>? No response</span>
                    : cascadeState===CS.SEARCHING
                      ? <span style={{ color:"#e8a844" }}>? Escalating…</span>
                      : <span style={{ color:"#e8a844" }}>? Awaiting confirmation</span>],
                ["Teams Link", cascadeState===CS.BOTH
                  ? <span style={{ color:"#3ecf8e" }}>? Sent to both</span>
                  : <span style={{ color:"#3a3a5a" }}>Sent when both confirm</span>],
              ].map(([label, val]) => (
                <div key={label} className="confirm-row">
                  <span className="confirm-label">{label}</span>
                  <span className="confirm-value">{val}</span>
                </div>
              ))}
            </div>

            {/* Countdown bar */}
            {(cascadeState===CS.SEARCHING||cascadeState===CS.AWAITING) && cascadeCountdown !== null && (
              <div style={{ marginTop:12, background:"#12121a", border:"1px solid #2a2a3a", borderRadius:8, padding:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                  <span style={{ fontSize:11, color:"#6a6a8a" }}>Staff member {currentTrainerAttempt+1} of {Math.min(eligibleStaff.length,3)} notified</span>
                  <span style={{ fontSize:11, color:"#e8a844", fontWeight:600 }}>{cascadeSecsLeft}s</span>
                </div>
                <div className="countdown-bar-track">
                  <div className="countdown-bar-fill" style={{ width:`${(cascadeCountdown/CASCADE_WINDOW_MS)*100}%`, background:cascadeCountdown>CASCADE_WINDOW_MS*.5?"#6b63ff":cascadeCountdown>CASCADE_WINDOW_MS*.25?"#e8a844":"#ff7070" }} />
                </div>
              </div>
            )}

            {/* Trainee confirm button */}
            {!traineeConfirmed && cascadeState!==CS.FAILED && cascadeState!==CS.EXPIRED && (
              <div style={{ marginTop:12 }}>
                <button className="confirm-btn" onClick={handleTraineeConfirm}>? Confirm My Attendance</button>
                <div style={{ fontSize:10, color:"#4a4a6a", textAlign:"center", marginTop:5 }}>
                  A confirmation request is also being sent to {booking.trainee.email}
                </div>
              </div>
            )}

            {cascadeState===CS.BOTH && <div className="success-box" style={{ marginTop:12 }}>?? Teams link sent to {booking.trainee.email} and your assigned staff member.</div>}

            {cascadeState!==CS.FAILED && (
              <div style={{ marginTop:10, background:"rgba(255,200,80,.06)", border:"1px solid rgba(255,200,80,.2)", borderRadius:8, padding:"10px 14px", fontSize:12, color:"#c8a84a" }}>
                ? RSVP reminder sent 24 hours before your session to {booking.trainee.email}.
              </div>
            )}

            {cascadeState===CS.FAILED && (
              <>
                <div className="error-box" style={{ marginTop:12 }}>We were unable to confirm staff for this slot. Please select a new time — your slot has been released.</div>
                <button className="primary-btn" style={{ width:"100%", marginTop:10 }} onClick={() => { setStep(2); setSelectedSlot(null); setBooking(null); setCascadeState(CS.IDLE); setCascadeLog([]); setTraineeConfirmed(false); }}>
                  Select a New Time ?
                </button>
              </>
            )}

            {/* Activity log */}
            {cascadeLog.length > 0 && (
              <div style={{ marginTop:14 }}>
                <div style={{ fontSize:10, color:"#3a3a5a", textTransform:"uppercase", letterSpacing:".07em", marginBottom:4 }}>Confirmation Activity</div>
                <div className="cascade-log">
                  {cascadeLog.map((e,i) => (
                    <div key={i} className="log-row">
                      <span className="log-time">{e.time}</span>
                      <span className={`log-${e.type}`}>{e.msg}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cascadeState!==CS.FAILED && (
              <div style={{ marginTop:18, textAlign:"center" }}>
                <button className="ghost-btn" onClick={resetAll}>Book another session</button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer style={{ padding:"10px 22px", borderTop:"1px solid #1a1a2a", textAlign:"center", fontSize:"10px", color:"#3a3a4a", letterSpacing:".06em" }}>
        SCHEDULING SYSTEM · PROTOTYPE · MOCK DATA ONLY
      </footer>
    </div>
  );
}
