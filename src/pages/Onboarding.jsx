import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AnchorLine from "../components/AnchorLine";

const slides = [
  {
    key: "welcome",
    render: () => (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center pt-12">
          <AnchorMark size={72} />
        </div>
        <div className="px-8 pb-4 text-center">
          <h1 className="font-display text-3xl leading-tight text-sail">
            Steady in the Word, one day at a time.
          </h1>
          <p className="mt-3 text-rope/70 text-[15px] leading-relaxed">
            Anchorline is a quiet place to read, reflect, and hold your ground —
            built for people who want scripture to shape an ordinary Tuesday, not just a Sunday.
          </p>
        </div>
      </div>
    ),
  },
  {
    key: "proof",
    render: () => (
      <div className="px-6 pt-10">
        <p className="text-xs font-mono uppercase tracking-widest text-brass-dark">Why people stay</p>
        <h2 className="font-display text-2xl mt-2 text-ink">Held to it, not just hyped about it</h2>
        <p className="text-ink-soft/70 text-sm mt-1">12,400 readers keeping their line taut this week</p>
        <div className="mt-6 space-y-3">
          <Testimonial
            quote="I've started more reading plans than I can count. This is the first one where the streak actually made me open the app on the hard mornings."
            name="Daniel R."
            role="Small group leader"
          />
          <Testimonial
            quote="The community feed is gentle accountability, not another performance. My youth group actually uses it."
            name="Priya M."
            role="Youth volunteer"
          />
        </div>
      </div>
    ),
  },
  {
    key: "features",
    render: () => (
      <div className="px-6 pt-10">
        <h2 className="font-display text-2xl text-ink">Here's how Anchorline holds your line</h2>
        <div className="mt-6 space-y-3">
          <Feature title="A plan that bends to your pace" desc="Pick a reading plan; we recalculate your daily chapters whenever life gets in the way." />
          <Feature title="A knot for every day you show up" desc="Your streak is a literal rope of knots — see your week and your year at a glance." />
          <Feature title="A circle, not a crowd" desc="Follow a small group of people you actually know. See what they're reading, not what they're performing." />
        </div>
      </div>
    ),
  },
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const navigate = useNavigate();
  const isFirst = i === 0;
  const isLast = i === slides.length - 1;

  return (
    <div
      className={`min-h-screen flex flex-col ${isFirst ? "bg-ink" : "bg-sail"}`}
    >
      <div className="flex-1">{slides[i].render()}</div>

      <div className="px-6 pb-10 pt-4">
        <div className="flex justify-center mb-5">
          <AnchorLine steps={slides.length} activeIndex={i} size="sm" />
        </div>
        <button
          onClick={() => (isLast ? navigate("/auth") : setI(i + 1))}
          className={`w-full rounded-full py-3.5 font-body font-medium text-[15px] transition-transform active:scale-[0.98] ${
            isFirst
              ? "bg-brass text-ink hover:bg-brass-light"
              : "bg-ink text-sail hover:bg-ink-light"
          }`}
        >
          {isLast ? "Get started" : "Continue"}
        </button>
        {!isFirst && (
          <button
            onClick={() => navigate("/auth")}
            className="w-full text-center text-xs text-ink-soft/60 mt-3"
          >
            Skip
          </button>
        )}
      </div>
    </div>
  );
}

function AnchorMark({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="#B8933E" strokeWidth="2.2" strokeLinecap="round">
      <circle cx="24" cy="10" r="3.6" />
      <path d="M24 13.6V38M15 26a9 9 0 0 0 18 0M11.5 26h5M31.5 26h5" />
      <path d="M18 8.5h12" strokeOpacity="0.6" />
    </svg>
  );
}

function Testimonial({ quote, name, role }) {
  return (
    <div className="bg-white/70 border border-rope-dark/40 rounded-2xl p-4">
      <p className="text-[13.5px] text-ink-soft leading-relaxed">"{quote}"</p>
      <p className="mt-2 text-xs text-ink-soft/60">
        <span className="font-medium text-ink">{name}</span> · {role}
      </p>
    </div>
  );
}

function Feature({ title, desc }) {
  return (
    <div className="flex gap-3 bg-white/70 border border-rope-dark/40 rounded-2xl p-4">
      <div className="w-8 h-8 rounded-full bg-brass/15 flex items-center justify-center shrink-0 mt-0.5">
        <div className="w-2 h-2 rounded-full bg-brass" />
      </div>
      <div>
        <p className="font-medium text-ink text-sm">{title}</p>
        <p className="text-ink-soft/70 text-[13px] mt-0.5 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
