import { useEffect, useState } from "react";
import AnchorLine from "../components/AnchorLine";
import NavBar from "../components/NavBar";
import { useAuth } from "../context/AuthContext";
import { getUserProfile, getPlan, getRecentLogs, markTodayComplete } from "../lib/firestore";

const dayLetters = ["S", "M", "T", "W", "T", "F", "S"];

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState(null);
  const [week, setWeek] = useState([]); // [{date, completed}] oldest -> newest, last 7 days
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!user) return;
    const [p, logs] = await Promise.all([getUserProfile(user.uid), getRecentLogs(user.uid, 7)]);
    setProfile(p);
    setWeek(logs);
    if (p?.planId) setPlan(await getPlan(p.planId));
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const todayDone = week.length ? week[week.length - 1].completed : false;
  const activeIndex = week.reduce((acc, d, i) => (d.completed ? i : acc), -1);
  const labels = week.map((d) => dayLetters[new Date(d.date).getDay()]);

  async function handleStartReading() {
    if (!user || todayDone) return;
    setSaving(true);
    await markTodayComplete(user.uid, 3);
    await load();
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-sail flex items-center justify-center">
        <p className="text-ink-soft/50 text-sm font-mono">Loading your line…</p>
      </div>
    );
  }

  const chaptersLeft = plan ? Math.max(plan.totalChapters - (profile?.chaptersCompleted || 0), 0) : "—";
  const daysLeft = plan
    ? Math.max(plan.durationDays - Math.floor((profile?.chaptersCompleted || 0) / (plan.totalChapters / plan.durationDays)), 0)
    : "—";
  const percent = plan ? Math.min(100, Math.round(((profile?.chaptersCompleted || 0) / plan.totalChapters) * 100)) : 0;

  return (
    <div className="min-h-screen bg-sail pb-28">
      <header className="px-6 pt-8 pb-4">
        <p className="text-xs font-mono uppercase tracking-widest text-brass-dark">
          {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
        </p>
        <h1 className="font-display text-2xl text-ink mt-1">
          Good {timeOfDay()}, {profile?.displayName || "friend"}
        </h1>
      </header>

      {/* Streak / weekly anchor line */}
      <section className="mx-6 bg-ink rounded-3xl px-6 py-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-rope-texture opacity-40" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-rope/60 text-xs font-mono uppercase tracking-widest">Current streak</p>
            <p className="font-display text-3xl text-sail mt-1">{profile?.currentStreak || 0} days</p>
          </div>
          <div className="text-right">
            <p className="text-rope/60 text-xs">Longest</p>
            <p className="text-sail font-medium">{profile?.longestStreak || 0} days</p>
          </div>
        </div>
        <div className="relative mt-6 flex justify-center">
          <AnchorLine steps={week.length || 7} activeIndex={activeIndex} labels={labels} />
        </div>
      </section>

      {/* Today's reading */}
      <section className="mx-6 mt-5 bg-white border border-rope-dark/40 rounded-3xl p-5">
        <p className="text-xs font-mono uppercase tracking-widest text-ink-soft/50">Today's reading</p>
        <h2 className="font-display text-xl text-ink mt-1">{plan?.todaysReference || "Set up a plan to see today's passage"}</h2>
        <p className="text-ink-soft/60 text-sm mt-1">
          ~{plan?.minutesPerDay || 6} min · {plan?.title || "No plan yet"}
        </p>
        <button
          onClick={handleStartReading}
          disabled={todayDone || saving}
          className={`w-full mt-4 rounded-full py-3 font-medium text-[15px] transition-colors ${
            todayDone ? "bg-deep/10 text-deep" : "bg-brass text-ink hover:bg-brass-light disabled:opacity-60"
          }`}
        >
          {todayDone ? "Tied off for today ✓" : saving ? "Saving…" : "Start reading"}
        </button>
      </section>

      {/* Plan progress */}
      <section className="mx-6 mt-5 bg-white border border-rope-dark/40 rounded-3xl p-5">
        <div className="flex justify-between items-baseline">
          <h3 className="font-display text-lg text-ink">{plan?.title || "Reading plan"}</h3>
          <span className="text-brass-dark font-mono text-sm">{percent}%</span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-rope-dark/40 overflow-hidden">
          <div className="h-full bg-brass rounded-full transition-all" style={{ width: `${percent}%` }} />
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
          <Stat label="Chapters left" value={chaptersLeft} />
          <Stat label="Days left" value={daysLeft} />
          <Stat label="Read so far" value={profile?.chaptersCompleted || 0} />
        </div>
      </section>

      <NavBar />
    </div>
  );
}

function timeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

function Stat({ label, value }) {
  return (
    <div className="bg-rope-light rounded-xl py-2.5">
      <p className="font-mono text-ink font-medium">{value}</p>
      <p className="text-[10px] text-ink-soft/60 mt-0.5 uppercase tracking-wide">{label}</p>
    </div>
  );
}
