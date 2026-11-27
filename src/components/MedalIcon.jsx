export function MedalIcon({ place }) {
  if (place === 1) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 15h14l1-8-4.5 3.5L12 5l-3.5 5.5L4 7l1 8Zm0 3h14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm-3-1-2 6 5-2 5 2-2-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
