import type { StickerReward } from '../data/polishData';
import { SowkaMascot } from './Icons';

interface CelebrationOverlayProps {
  visible: boolean;
  unlockedSticker: StickerReward | null;
  totalStars: number;
  onContinue: () => void;
}

const CONFETTI_PIECES = ['⭐', '✨', '🎉', '💛', '🌸', '🌈', '⭐', '✨'];

export function CelebrationOverlay({
  visible,
  unlockedSticker,
  totalStars,
  onContinue,
}: CelebrationOverlayProps) {
  if (!visible) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Brawo">
      <div className="celebration-card">
        <div className="confetti-row" aria-hidden="true">
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              className="confetti-piece"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              {piece}
            </span>
          ))}
        </div>

        <SowkaMascot size={96} cheering />

        <h2 className="celebration-title">Brawo! 🌟</h2>
        <p className="celebration-sub">
          {unlockedSticker
            ? `Nowa naklejka: ${unlockedSticker.title}!`
            : `Zdobyłaś gwiazdkę! Masz już ${totalStars}!`}
        </p>

        {unlockedSticker && (
          <div className="unlocked-sticker-badge">
            <span className="unlocked-sticker-emoji">{unlockedSticker.emoji}</span>
            <span>{unlockedSticker.title}</span>
          </div>
        )}

        <button type="button" className="big-cta-btn" onClick={onContinue}>
          Gramy dalej!
        </button>
      </div>
    </div>
  );
}
