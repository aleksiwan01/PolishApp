import type { ReactNode } from 'react';
import { POLISH_DIACRITICS, type WordItem } from '../data/polishData';

export function SowkaMascot({ size = 84, cheering = false }: { size?: number; cheering?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={cheering ? 'sowka-cheer' : 'sowka-idle'}
    >
      <ellipse cx="60" cy="108" rx="30" ry="6" fill="#E9DFC8" />
      <path d="M35 34 L25 18 L46 26 Z" fill="#D98245" />
      <path d="M85 34 L95 18 L74 26 Z" fill="#D98245" />
      <ellipse cx="60" cy="64" rx="38" ry="40" fill="#E89A5A" />
      <ellipse cx="60" cy="72" rx="25" ry="26" fill="#FFF3DC" />
      <path
        d="M22 58 C14 66 16 82 28 84 C27 74 28 65 28 58 Z"
        fill="#D37E40"
      />
      <path
        d="M98 58 C106 66 104 82 92 84 C93 74 92 65 92 58 Z"
        fill="#D37E40"
      />
      <circle cx="45" cy="52" r="14" fill="#FFFFFF" stroke="#D37E40" strokeWidth="2.5" />
      <circle cx="75" cy="52" r="14" fill="#FFFFFF" stroke="#D37E40" strokeWidth="2.5" />
      <circle cx="47" cy="52" r="7" fill="#2A2738" />
      <circle cx="73" cy="52" r="7" fill="#2A2738" />
      <circle cx="49.5" cy="49.5" r="2.5" fill="#FFFFFF" />
      <circle cx="75.5" cy="49.5" r="2.5" fill="#FFFFFF" />
      <circle cx="33" cy="63" r="5" fill="#FF9AA2" opacity="0.65" />
      <circle cx="87" cy="63" r="5" fill="#FF9AA2" opacity="0.65" />
      <path d="M54 60 L66 60 L60 69 Z" fill="#FFB703" stroke="#E09100" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M33 77 Q60 88 87 77 L84 85 Q60 95 36 85 Z" fill="#FFFFFF" stroke="#E6E1D5" strokeWidth="1" />
      <path d="M36 83 Q60 93 84 83 L82 90 Q60 99 38 90 Z" fill="#EF476F" />
      <path d="M72 86 L79 102 L70 103 L65 89 Z" fill="#EF476F" />
      <ellipse cx="47" cy="103" rx="7" ry="4" fill="#FFB703" />
      <ellipse cx="73" cy="103" rx="7" ry="4" fill="#FFB703" />
    </svg>
  );
}

export function ColorSplat({ color, stroke }: { color: string; stroke?: string }) {
  return (
    <svg width="82" height="82" viewBox="0 0 100 100" fill="none" aria-hidden="true" className="color-splat">
      <path
        d="M52 10 C64 8 72 18 80 22 C88 26 94 36 90 48 C86 58 92 68 85 78 C78 88 64 86 54 90 C42 94 28 90 20 80 C12 70 14 58 10 46 C6 34 14 22 26 18 C36 14 40 12 52 10 Z"
        fill={color}
        stroke={stroke ?? 'rgba(0,0,0,0.06)'}
        strokeWidth="3"
      />
      <ellipse cx="38" cy="34" rx="11" ry="6" transform="rotate(-28 38 34)" fill="rgba(255,255,255,0.45)" />
      <circle cx="28" cy="48" r="3.5" fill="rgba(255,255,255,0.4)" />
    </svg>
  );
}

export function WordVisual({ item, large = false }: { item: WordItem; large?: boolean }) {
  if (item.colorHex) {
    return (
      <div className={large ? 'visual-wrap visual-wrap-lg' : 'visual-wrap'}>
        <ColorSplat color={item.colorHex} stroke={item.colorStroke} />
      </div>
    );
  }

  return (
    <span className={large ? 'word-emoji word-emoji-lg' : 'word-emoji'} role="img" aria-label={item.word}>
      {item.emoji}
    </span>
  );
}

export function HighlightedPolishWord({
  word,
  targetLetter,
  className,
}: {
  word: string;
  targetLetter?: string;
  className?: string;
}): ReactNode {
  const targetLower = targetLetter?.toLowerCase();

  return (
    <span className={className}>
      {Array.from(word).map((char, idx) => {
        const isTarget = targetLower ? char.toLowerCase() === targetLower : POLISH_DIACRITICS.has(char);
        if (!isTarget) {
          return <span key={idx}>{char}</span>;
        }
        return (
          <span key={idx} className={targetLower ? 'letter-hit-target' : 'letter-diacritic'}>
            {char}
          </span>
        );
      })}
    </span>
  );
}

export function BackIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 5L8 12L15 19"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SpeakerIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M11 5L6 9H3V15H6L11 19V5Z"
        fill="currentColor"
      />
      <path
        d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M18.5 5.8C21.2 8.5 21.2 15.5 18.5 18.2"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SettingsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" stroke="currentColor" strokeWidth="2.3" />
      <path
        d="M19.4 15a1.7 1.7 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.82-.33 1.7 1.7 0 0 0-1 1.54V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.54 1.7 1.7 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .33-1.82 1.7 1.7 0 0 0-1.54-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.54-1 1.7 1.7 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.82.33H9a1.7 1.7 0 0 0 1-1.54V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.54 1.7 1.7 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.33 1.82V9c.26.6.85 1 1.54 1H21a2 2 0 1 1 0 4h-.09c-.69 0-1.28.4-1.51 1Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
