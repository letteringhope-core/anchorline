import { useEffect, useState } from "react";
import NavBar from "../components/NavBar";
import { useAuth } from "../context/AuthContext";
import {
  getUserCircles,
  createCircle,
  joinCircleByCode,
  getPostsForCircle,
  createPost,
  relativeTime,
  getUserProfile,
} from "../lib/firestore";

export default function Community() {
  const { user } = useAuth();
  const [circles, setCircles] = useState([]);
  const [activeCircleId, setActiveCircleId] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  async function loadCircles() {
    if (!user) return;
    const c = await getUserCircles(user.uid);
    setCircles(c);
    if (c.length && !activeCircleId) setActiveCircleId(c[0].id);
    setLoading(false);
  }

  async function loadPosts(circleId) {
    if (!circleId) return;
    setPosts(await getPostsForCircle(circleId));
  }

  useEffect(() => {
    loadCircles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    loadPosts(activeCircleId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCircleId]);

  async function handlePost() {
    if (!text.trim() || !user || !activeCircleId) return;
    setPosting(true);
    const profile = await getUserProfile(user.uid);
    await createPost({
      uid: user.uid,
      circleId: activeCircleId,
      authorName: profile?.displayName || "A friend",
      type: "highlight",
      action: "shared a highlight",
      detail: text.trim(),
    });
    setText("");
    setComposerOpen(false);
    setPosting(false);
    loadPosts(activeCircleId);
  }

  const activeCircle = circles.find((c) => c.id === activeCircleId);

  if (loading) {
    return (
      <div className="min-h-screen bg-sail flex items-center justify-center">
        <p className="text-ink-soft/50 text-sm font-mono">Loading…</p>
      </div>
    );
  }

  if (!circles.length) {
    return <CirclesEmptyState onDone={loadCircles} />;
  }

  return (
    <div className="min-h-screen bg-sail pb-28">
      <header className="px-6 pt-8 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-brass-dark">Your circle</p>
            <h1 className="font-display text-2xl text-ink mt-1">{activeCircle?.name}</h1>
          </div>
          <button
            onClick={() => setComposerOpen((v) => !v)}
            className="w-9 h-9 rounded-full bg-ink text-sail flex items-center justify-center text-lg leading-none"
            aria-label="Share a highlight"
          >
            +
          </button>
        </div>

        {circles.length > 1 && (
          <div className="flex gap-2 mt-3 overflow-x-auto">
            {circles.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCircleId(c.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border ${
                  c.id === activeCircleId
                    ? "bg-ink text-sail border-ink"
                    : "bg-white text-ink-soft border-rope-dark/50"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        <p className="text-[11px] text-ink-soft/50 mt-2">
          Invite code: <span className="font-mono text-brass-dark">{activeCircle?.inviteCode}</span> — share it so others can join
        </p>
      </header>

      {composerOpen && (
        <div className="mx-6 mb-4 bg-white border border-rope-dark/40 rounded-2xl p-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share a verse or a thought from today's reading…"
            rows={3}
            className="w-full text-sm text-ink placeholder:text-ink-soft/40 outline-none resize-none"
          />
          <button
            onClick={handlePost}
            disabled={posting || !text.trim()}
            className="mt-2 rounded-full bg-brass text-ink px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            {posting ? "Posting…" : "Post to circle"}
          </button>
        </div>
      )}

      <section className="mx-6 space-y-3">
        {posts.length === 0 && (
          <div className="text-center pt-12">
            <p className="text-ink-soft/60 text-sm">
              No activity in {activeCircle?.name} yet — be the first to share a highlight.
            </p>
          </div>
        )}
        {posts.map((p) => (
          <div key={p.id} className="bg-white border border-rope-dark/40 rounded-2xl p-4 flex gap-3">
            <div className="w-9 h-9 rounded-full bg-brass/15 flex items-center justify-center shrink-0 font-medium text-brass-dark text-sm">
              {(p.authorName || "?").charAt(0)}
            </div>
            <div className="flex-1">
              <p className="text-sm text-ink">
                <span className="font-medium">{p.authorName}</span> {p.action}
              </p>
              {p.detail && (
                <p className="text-[13px] text-ink-soft/70 italic mt-1 leading-relaxed">"{p.detail}"</p>
              )}
              <div className="flex items-center gap-4 mt-2 text-ink-soft/50 text-xs">
                <span>{relativeTime(p.createdAt)} ago</span>
                <button className="hover:text-brass-dark">Amen</button>
                <button className="hover:text-brass-dark">Reply</button>
              </div>
            </div>
          </div>
        ))}
      </section>

      <NavBar />
    </div>
  );
}

function CirclesEmptyState({ onDone }) {
  const { user } = useAuth();
  const [mode, setMode] = useState("create"); // "create" | "join"
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate() {
    if (!name.trim()) return;
    setBusy(true);
    await createCircle(user.uid, name.trim());
    setBusy(false);
    onDone();
  }

  async function handleJoin() {
    if (!code.trim()) return;
    setBusy(true);
    setError("");
    const circle = await joinCircleByCode(user.uid, code);
    setBusy(false);
    if (!circle) {
      setError("No circle found with that code — double-check it and try again.");
      return;
    }
    onDone();
  }

  return (
    <div className="min-h-screen bg-sail pb-28 px-6 pt-8">
      <p className="text-xs font-mono uppercase tracking-widest text-brass-dark">Your circle</p>
      <h1 className="font-display text-2xl text-ink mt-1">Reading is better together</h1>
      <p className="text-ink-soft/60 text-sm mt-1">
        A circle is a small group — your family, your small group, your youth team. Create one, or join with a code someone shared with you.
      </p>

      <div className="flex gap-2 mt-6">
        <button
          onClick={() => setMode("create")}
          className={`flex-1 rounded-full py-2.5 text-sm font-medium ${mode === "create" ? "bg-ink text-sail" : "bg-white border border-rope-dark/50 text-ink-soft"}`}
        >
          Create a circle
        </button>
        <button
          onClick={() => setMode("join")}
          className={`flex-1 rounded-full py-2.5 text-sm font-medium ${mode === "join" ? "bg-ink text-sail" : "bg-white border border-rope-dark/50 text-ink-soft"}`}
        >
          Join with a code
        </button>
      </div>

      <div className="mt-5 bg-white border border-rope-dark/40 rounded-2xl p-4">
        {mode === "create" ? (
          <>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Youth Church Baroda"
              className="w-full rounded-xl border border-rope-dark/60 px-3 py-2.5 text-sm outline-none focus:border-brass"
            />
            <button
              onClick={handleCreate}
              disabled={busy || !name.trim()}
              className="w-full mt-3 rounded-full bg-brass text-ink py-3 font-medium text-[15px] disabled:opacity-50"
            >
              {busy ? "Creating…" : "Create circle"}
            </button>
          </>
        ) : (
          <>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Enter invite code"
              className="w-full rounded-xl border border-rope-dark/60 px-3 py-2.5 text-sm outline-none focus:border-brass font-mono tracking-widest"
            />
            {error && <p className="text-xs text-red-700 mt-2">{error}</p>}
            <button
              onClick={handleJoin}
              disabled={busy || !code.trim()}
              className="w-full mt-3 rounded-full bg-brass text-ink py-3 font-medium text-[15px] disabled:opacity-50"
            >
              {busy ? "Joining…" : "Join circle"}
            </button>
          </>
        )}
      </div>

      <NavBar />
    </div>
  );
}
