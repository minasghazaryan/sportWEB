/** Site mark: "90+" in white on the accent tile, drawn as strokes so it needs no font. Same drawing as app/icon.svg. */
export function LogoMark({ size = 32, rounded = true }: { size?: number; rounded?: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <rect width="32" height="32" rx={rounded ? 8 : 0} fill="#ff2d55"/>
      <circle cx="8.2" cy="13.2" r="3.3" fill="none" stroke="#fff" strokeWidth="2.6"/>
      <path d="M11.5 13v6.2a3.6 3.6 0 0 1-3.6 3.6H6" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"/>
      <rect x="14.6" y="9.9" width="6.4" height="12.9" rx="3.2" fill="none" stroke="#fff" strokeWidth="2.6"/>
      <path d="M26.4 13v5.6M23.6 15.8h5.6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"/>
    </svg>
  );
}
