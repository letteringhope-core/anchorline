import { NavLink } from "react-router-dom";

const items = [
  { to: "/dashboard", label: "Today", icon: AnchorIcon },
  { to: "/plan", label: "Plan", icon: BookIcon },
  { to: "/community", label: "Circle", icon: CircleIcon },
  { to: "/profile", label: "You", icon: UserIcon },
];

export default function NavBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-ink border-t border-ink-light/40 flex justify-around py-2 px-3 max-w-md mx-auto md:relative md:max-w-none md:bg-transparent md:border-none md:justify-start md:gap-8 md:py-0">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-body transition-colors ${
              isActive ? "text-brass-light md:text-brass-dark" : "text-rope/50 md:text-ink-soft/60"
            }`
          }
        >
          <Icon />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

function AnchorIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="5" r="2" /><path d="M12 7v13M7 13a5 5 0 0 0 10 0M5 13h4M15 13h4" />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 5.5C4 4.7 4.7 4 5.5 4H12v16H5.5A1.5 1.5 0 0 1 4 18.5z" />
      <path d="M20 5.5C20 4.7 19.3 4 18.5 4H12v16h6.5a1.5 1.5 0 0 0 1.5-1.5z" />
    </svg>
  );
}
function CircleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="8" cy="9" r="2.6" /><circle cx="16" cy="9" r="2.6" />
      <path d="M3.5 19c.6-2.8 2.4-4.3 4.5-4.3s3.9 1.5 4.5 4.3M11.5 19c.6-2.8 2.4-4.3 4.5-4.3s3.9 1.5 4.5 4.3" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="3.2" /><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6" />
    </svg>
  );
}
