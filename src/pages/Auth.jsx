import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { ensureUserDoc } from "../lib/firestore";

export default function Auth() {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const cred =
        mode === "signup"
          ? await createUserWithEmailAndPassword(auth, email, password)
          : await signInWithEmailAndPassword(auth, email, password);
      await ensureUserDoc(cred.user);
      navigate("/dashboard");
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/dashboard");
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-sail flex flex-col justify-center px-6">
      <div className="max-w-sm w-full mx-auto">
        <p className="text-xs font-mono uppercase tracking-widest text-brass-dark text-center">Anchorline</p>
        <h1 className="font-display text-2xl text-center mt-2 text-ink">
          {mode === "signin" ? "Welcome back" : "Set your line"}
        </h1>
        <p className="text-center text-ink-soft/60 text-sm mt-1">
          {mode === "signin" ? "Pick up where you left off." : "One place to start, anywhere."}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-3">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-rope-dark/60 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-soft/40 focus:border-brass outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-rope-dark/60 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-soft/40 focus:border-brass outline-none"
          />
          {error && <p className="text-xs text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-ink text-sail py-3.5 font-medium text-[15px] disabled:opacity-50"
          >
            {loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="h-px bg-rope-dark/50 flex-1" />
          <span className="text-xs text-ink-soft/50">or</span>
          <div className="h-px bg-rope-dark/50 flex-1" />
        </div>

        <button
          onClick={handleGoogle}
          disabled={loading}
          className="w-full rounded-full border border-rope-dark/60 bg-white py-3 font-medium text-[15px] text-ink flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <GoogleIcon /> Continue with Google
        </button>

        <p className="text-center text-sm text-ink-soft/60 mt-6">
          {mode === "signin" ? "New here?" : "Already have a line?"}{" "}
          <button
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="text-brass-dark font-medium"
          >
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}

function friendlyError(code) {
  const map = {
    "auth/invalid-email": "That email doesn't look right.",
    "auth/user-not-found": "No account with that email yet.",
    "auth/wrong-password": "That password doesn't match.",
    "auth/email-already-in-use": "An account already uses that email.",
    "auth/weak-password": "Use at least 6 characters.",
  };
  return map[code] || "Something went wrong. Try again.";
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.85A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.12-1.43.34-2.09V7.06H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.94z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}
