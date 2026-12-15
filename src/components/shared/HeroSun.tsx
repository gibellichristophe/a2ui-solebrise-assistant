const RAY_ANGLES = Array.from({ length: 16 }, (_, index) => index * 22.5);

/** The decorative sun of a hero: a disc and sixteen rays, in one tone of the hero's scheme. */
export function HeroSun() {
  return (
    <svg className="app-hero__sun" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <circle cx="100" cy="100" r="54" />
      {RAY_ANGLES.map(angle => (
        <rect key={angle} x="94" y="4" width="12" height="32" rx="6" transform={`rotate(${angle} 100 100)`} />
      ))}
    </svg>
  );
}
