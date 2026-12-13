import { useId } from 'react';

export function ParcelPaper({ recipient, tagFrom = 'all of us' }: { recipient: string; tagFrom?: string }) {
  const ribbon = useId();

  return (
    <div className="parcel-paper" aria-hidden="true">
      <div className="parcel-half parcel-half-left" />
      <div className="parcel-half parcel-half-right" />
      <div className="parcel-ribbon parcel-ribbon-across" />
      <div className="parcel-ribbon parcel-ribbon-down" />
      <svg className="parcel-bow" viewBox="0 0 200 130" focusable="false">
        <defs>
          <linearGradient id={ribbon} x2="1" y2="1">
            <stop stopColor="#f7dc92" />
            <stop offset=".55" stopColor="#dcae48" />
            <stop offset="1" stopColor="#9c7119" />
          </linearGradient>
        </defs>
        <path d="M94 82 66 128 80 122 86 130 104 84Z" fill="#b88a2b" />
        <path d="M106 82 134 128 120 122 114 130 96 84Z" fill="#c99a35" />
        <path d="M100 74C62 12 8 14 16 58c6 36 54 34 84 16Zm0 0c38-62 92-60 84-16-6 36-54 34-84 16Z" fill={`url(#${ribbon})`} />
        <path d="M96 72C70 40 40 38 38 56c2 14 32 20 58 16Zm8 0c26-32 56-34 58-16-2 14-32 20-58 16Z" fill="#8f6514" opacity=".45" />
        <ellipse cx="100" cy="75" rx="15" ry="17" fill="#e6bd5e" stroke="#9c7119" strokeWidth="2" />
      </svg>
      <div className="parcel-tag">
        <small>To</small>
        {recipient}
        <small>From</small>
        {tagFrom}
      </div>
    </div>
  );
}
