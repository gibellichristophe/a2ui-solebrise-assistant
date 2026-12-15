/** The Solébrise logo: a rising sun over two lines of breeze, then the name. */
export function Logo() {
  return (
    <span className="app-logo">
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path className="app-logo__sun" d="M6 16a10 10 0 0 1 20 0z" />
        <path className="app-logo__breeze" d="M3 21c4.5-3 8.5 3 13 0s8.5-3 13 0M7 27c3-2 6 2 9 0s6-2 9 0" />
      </svg>
      Solébrise
    </span>
  );
}
