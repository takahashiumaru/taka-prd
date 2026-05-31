export function Logo({ size = 30, withText = false }: { size?: number; withText?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Taka PRD"
      >
        <defs>
          <linearGradient id="prdGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF6B35" />
            <stop offset="1" stopColor="#FFB347" />
          </linearGradient>
        </defs>
        {/* rounded tile */}
        <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#prdGrad)" />
        {/* document sheet */}
        <path
          d="M14 11h8.5L27 15.5V28a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 13 28V12.5A1.5 1.5 0 0 1 14 11Z"
          fill="#fff"
          fillOpacity="0.95"
        />
        {/* fold */}
        <path d="M22 11v4h5" stroke="#FF6B35" strokeWidth="1.4" strokeLinejoin="round" fill="none" opacity="0.5" />
        {/* flow nodes */}
        <circle cx="16.5" cy="19.5" r="1.6" fill="#FF6B35" />
        <circle cx="16.5" cy="24.5" r="1.6" fill="#FFB347" />
        <path d="M18.6 19.5h5M18.6 24.5h3" stroke="#E8551F" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      {withText && (
        <span style={{ fontWeight: 800, fontSize: size * 0.6 }}>
          Taka<span className="gradient-text">PRD</span>
        </span>
      )}
    </span>
  );
}
