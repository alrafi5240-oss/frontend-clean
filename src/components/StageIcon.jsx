const PATHS = {
  understanding: 'M4 5h16v10H8l-4 4V5z',
  analysing_context: 'M12 3l8 4.5-8 4.5-8-4.5L12 3zM4 12l8 4.5 8-4.5M4 16.5L12 21l8-4.5',
  planning: 'M4 6h10M4 12h16M4 18h7M17 6l3 3-3 3',
  searching_knowledge: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4.2-4.2',
  reading_files: 'M6 3h8l4 4v14H6V3zM14 3v4h4M9 12h6M9 16h6',
  reasoning: 'M12 3a5 5 0 015 5v1a4 4 0 01-1.5 3.1V15a3 3 0 01-3 3h-1a3 3 0 01-3-3v-2.9A4 4 0 017 9V8a5 5 0 015-5zM10 21h4',
  writing_answer: 'M4 20l4-1 11-11a2.1 2.1 0 00-3-3L5 16l-1 4z',
  streaming: 'M4 12h2M9 7v10M14 4v16M19 9v6',
  complete: 'M5 13l4 4L19 7',
};

/** Icons are keyed by the backend stage id; unknown stages get a neutral dot. */
export function StageIcon({ stage, className = '' }) {
  const path = PATHS[stage];

  return (
    <svg
      className={`stage-icon ${className}`}
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {path ? <path d={path} /> : <circle cx="12" cy="12" r="4" />}
    </svg>
  );
}
