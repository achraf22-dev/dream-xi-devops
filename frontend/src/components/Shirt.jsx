import { useId } from 'react';
import { kitOf } from '../lib/kits.js';

const BODY = 'M17 6 L5 13 L10 25 L15 22 V54 H45 V22 L50 25 L55 13 L43 6 C39 12 21 12 17 6 Z';

function Pattern({ name, color }) {
  switch (name) {
    case 'stripes':
      return [13, 25, 37, 49].map((x) => <rect key={x} x={x - 2} width="6" height="60" fill={color} />);
    case 'band':
      return <rect x="24" width="12" height="60" fill={color} />;
    case 'halves':
      return <rect x="30" width="30" height="60" fill={color} />;
    case 'sleeves':
      return <path d="M0 0H15V60H0ZM45 0H60V60H45Z" fill={color} />;
    default:
      return null;
  }
}

export default function Shirt({ club }) {
  const clip = useId();
  const { primary, secondary, pattern } = kitOf(club);
  return (
    <svg className="shirt" viewBox="0 0 60 60" aria-hidden="true">
      <clipPath id={clip}><path d={BODY} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width="60" height="60" fill={primary} />
        <Pattern name={pattern} color={secondary} />
        <path d="M34 0H60V60H38C42 40 40 20 34 0Z" fill="#000" opacity="0.13" />
      </g>
      <path d="M17 6C21 12 39 12 43 6" fill="none" stroke={secondary} strokeWidth="3" />
      <path d={BODY} fill="none" stroke="#04100b" strokeOpacity="0.55" strokeWidth="1.2" />
    </svg>
  );
}
