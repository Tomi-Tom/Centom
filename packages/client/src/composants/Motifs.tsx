/** Les motifs des tissus, posés une fois dans la page ; tout le linge s'en sert. */
import type { ReactNode } from 'react';

const Motif = ({ i, t, h = t, tourne, children }: { i: number; t: number; h?: number; tourne?: number; children: ReactNode }) => (
  <pattern id={`motif-${i}`} width={t} height={h} patternUnits="userSpaceOnUse" patternTransform={tourne ? `rotate(${tourne})` : undefined}>
    {children}
  </pattern>
);

export const Motifs = () => (
  <svg className="motifs" width="0" height="0" aria-hidden="true">
    <defs>
      <Motif i={0} t={10}>
        <rect width="10" height="10" fill="#fdfbf3" />
        <rect width="10" height="4.5" fill="#1d4b86" />
      </Motif>
      <Motif i={1} t={12}>
        <rect width="12" height="12" fill="#c4281a" />
        <circle cx="3" cy="3" r="2.1" fill="#fff" />
        <circle cx="9" cy="9" r="2.1" fill="#fff" />
      </Motif>
      <Motif i={2} t={20}>
        <rect width="20" height="20" fill="#fff6cf" />
        <g fill="#ffc414" stroke="#c58e00" strokeWidth=".8">
          <path d="M2 6 C4 1 10 1 12 6 C10 11 4 11 2 6 Z" transform="rotate(-25 7 6)" />
          <path d="M11 16 C13 11 19 11 21 16 C19 21 13 21 11 16 Z" transform="rotate(20 16 16)" />
        </g>
        <path d="M12 3 q5 -3 6 1 q-4 2 -6 -1 M3 14 q3 -4 6 -1 q-3 3 -6 1" fill="#2f8a4e" />
      </Motif>
      <Motif i={3} t={12}>
        <rect width="12" height="12" fill="#fff" />
        <rect width="6" height="12" fill="#17734a" opacity=".55" />
        <rect width="12" height="6" fill="#17734a" opacity=".55" />
        <rect width="6" height="6" fill="#17734a" />
      </Motif>
      <Motif i={4} t={18}>
        <rect width="18" height="18" fill="#fff" />
        <g fill="#e2467f">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="5" cy="2.2" rx="1.8" ry="2.5" transform={`rotate(${a} 5 5)`} />
          ))}
        </g>
        <circle cx="5" cy="5" r="1.5" fill="#ffd02e" />
        <g fill="#f58fb2">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="14" cy="11.2" rx="1.8" ry="2.5" transform={`rotate(${a + 20} 14 14)`} />
          ))}
        </g>
        <circle cx="14" cy="14" r="1.5" fill="#fff" />
        <path d="M12 4 q3 -2 4 1 M2 13 q2 -3 4 0" stroke="#2f8a4e" strokeWidth="1.4" fill="none" />
      </Motif>
      <Motif i={5} t={16}>
        <rect width="16" height="16" fill="#1d4482" />
        <path d="M0 0H16M0 4H16M0 8H16M0 12H16" stroke="#3a6cb3" strokeWidth="1" />
        <path d="M4 0V16M7 0V16" stroke="#f3a03c" strokeWidth="1.3" strokeDasharray="4 2.4" />
      </Motif>
      <Motif i={6} t={16} h={12}>
        <rect width="16" height="12" fill="#fff4e2" />
        <path d="M-1 9 L8 2 L17 9 M-1 21 L8 14 L17 21 M-1 -3 L8 -10 L17 -3" stroke="#ea7a12" strokeWidth="4.4" fill="none" />
      </Motif>
      <Motif i={7} t={24}>
        <rect width="24" height="24" fill="#74295f" />
        <rect width="10" height="24" fill="#2a8f86" opacity=".55" />
        <rect width="24" height="10" fill="#2a8f86" opacity=".55" />
        <path d="M17 0V24M0 17H24" stroke="#ffd02e" strokeWidth="1.6" />
      </Motif>
      <Motif i={8} t={20}>
        <rect width="20" height="20" fill="#1a2a52" />
        <path d="M6 2 L7.2 4.9 L10.3 5.1 L7.9 7 L8.7 10 L6 8.3 L3.3 10 L4.1 7 L1.7 5.1 L4.8 4.9 Z" fill="#ffe27a" />
        <path d="M15 11 L15.9 13.2 L18.2 13.4 L16.4 14.8 L17 17 L15 15.8 L13 17 L13.6 14.8 L11.8 13.4 L14.1 13.2 Z" fill="#fff" />
      </Motif>
      <Motif i={9} t={22}>
        <rect width="22" height="22" fill="#f6fffd" />
        <path d="M0 4H22M0 8H22" stroke="#d8321f" strokeWidth="2" />
        <path d="M4 0V22M8 0V22" stroke="#2a8f86" strokeWidth="2" opacity=".8" />
      </Motif>
    </defs>
  </svg>
);
