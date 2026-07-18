// The app logo — the same plate/fork/knife on a brand-green rounded square used
// for the Android launcher icon (see scripts/make-icons.mjs). Kept in sync by
// using the same 1024-space coordinates.
export default function AppLogo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 1024 1024" className={className} role="img" aria-label="Easy Meal Planner">
      <rect width="1024" height="1024" rx="180" fill="#16a34a" />
      <g fill="#ffffff">
        {/* Plate: an open ring */}
        <circle cx="512" cy="512" r="150" fill="none" stroke="#ffffff" strokeWidth="30" />
        <circle cx="512" cy="512" r="96" fill="none" stroke="#ffffff" strokeWidth="12" />

        {/* Fork (left) */}
        <rect x="238" y="250" width="15" height="150" rx="7" />
        <rect x="263" y="250" width="15" height="150" rx="7" />
        <rect x="288" y="250" width="15" height="150" rx="7" />
        <rect x="313" y="250" width="15" height="150" rx="7" />
        <rect x="240" y="388" width="86" height="56" rx="26" />
        <rect x="268" y="430" width="30" height="336" rx="15" />

        {/* Knife (right) */}
        <path d="M724 258 q22 -8 44 0 v230 q-22 12 -44 0 z" />
        <rect x="731" y="470" width="30" height="296" rx="15" />
      </g>
    </svg>
  )
}
