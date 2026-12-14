const PROPS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'station-icon',
  'aria-hidden': true,
} as const;

/** Real icons for station headings; emoji never carry meaning on their own. */
export function StationIcon({ id }: { id: string }) {
  switch (id) {
    case 'santa':
      return (
        <svg {...PROPS}>
          <rect x="4" y="10" width="16" height="10" rx="1.5" />
          <path d="M12 10v10M4 14h16" />
          <path d="M12 10c-3 0-4.5-1.5-4.5-3.5C7.5 4.8 9 3.5 10.5 3.5 13 3.5 12 10 12 10Zm0 0c3 0 4.5-1.5 4.5-3.5 0-1.7-1.5-3-3-3C11 3.5 12 10 12 10Z" />
        </svg>
      );
    case 'baking':
      return (
        <svg {...PROPS}>
          <path d="M12 2v6M10 4h4" />
          <path d="M12 8c-3.6 0-5.7 3.6-5.7 6.7C6.3 18.4 8.9 22 12 22s5.7-3.6 5.7-7.3C17.7 11.6 15.6 8 12 8Z" />
          <path d="M12 8v14M9.8 9.2c-1 1.6-1.6 3.6-1.6 5.6M14.2 9.2c1 1.6 1.6 3.6 1.6 5.6" />
        </svg>
      );
    case 'shopping':
      return (
        <svg {...PROPS}>
          <path d="M5 8h14l-1.2 12.2a1.6 1.6 0 0 1-1.6 1.4H7.8a1.6 1.6 0 0 1-1.6-1.4L5 8Z" />
          <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
        </svg>
      );
    case 'tree':
      return (
        <svg {...PROPS}>
          <path d="M12 3 7 10h3l-4 6h12l-4-6h3l-5-7Z" />
          <path d="M12 16v5M9.5 21h5" />
        </svg>
      );
    default:
      return (
        <svg {...PROPS}>
          <path d="M12 3l2.2 5.6L20 9.4l-5.8.8L12 16l-2.2-5.8L4 9.4l5.8-.8L12 3Z" />
        </svg>
      );
  }
}
