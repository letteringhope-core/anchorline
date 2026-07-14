import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import NavBar from "../components/NavBar";

export default function Profile() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-sail pb-28">
      <header className="px-6 pt-8 pb-4">
        <h1 className="font-display text-2xl text-ink">You</h1>
      </header>

      <section className="mx-6 bg-white border border-rope-dark/40 rounded-3xl p-5">
        <p className="text-sm text-ink-soft/60">{auth.currentUser?.email || "Signed in"}</p>
        <button
          onClick={async () => {
            await signOut(auth);
            navigate("/auth");
          }}
          className="w-full mt-4 rounded-full border border-rope-dark/60 py-3 font-medium text-[15px] text-ink"
        >
          Sign out
        </button>
      </section>

      <NavBar />
    </div>
  );
}
