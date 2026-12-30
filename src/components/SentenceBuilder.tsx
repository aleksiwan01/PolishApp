import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PRAISE_PHRASES,
  SENTENCES,
  UI_PHRASES,
  formatSentenceText,
  shuffle,
  type SentenceItem,
  type StickerReward,
} from '../data/polishData';
import {
  playCelebrationSound,
  playGentleRetrySound,
  playSuccessSound,
  playTapSound,
  preloadPhrases,
  speakPolish,
  stopSpeaking,
  subscribeSpeaking,
  unlockAudio,
} from '../lib/audio';
import type { AppSettings } from '../lib/storage';
import { CelebrationOverlay } from './CelebrationOverlay';
import { BackIcon, HighlightedPolishWord, SpeakerIcon } from './Icons';

interface SentenceBuilderProps {
  settings: AppSettings;
  totalStars: number;
  onEarnStar: () => StickerReward | null;
  onBack: () => void;
}

interface WordTile {
  id: string;
  word: string;
  targetIndex: number;
}

interface DragState {
  tile: WordTile;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isTouch: boolean;
  isDragging: boolean;
}

const ROUNDS_PER_STAR = 5;
const DRAG_THRESHOLD_PX = 6;
const DROP_HIT_PADDING_PX = 20;
const TOUCH_LIFT_PX = 34;

function pickSentenceRound(previousId?: string) {
  const candidates = SENTENCES.filter((s) => s.id !== previousId);
  const sentence = candidates[Math.floor(Math.random() * candidates.length)];
  const baseTiles: WordTile[] = sentence.words.map((word, idx) => ({
    id: `${sentence.id}-${idx}`,
    word,
    targetIndex: idx,
  }));

  let tiles = shuffle(baseTiles);
  while (tiles.every((t, idx) => t.targetIndex === idx)) {
    tiles = shuffle(baseTiles);
  }

  return { sentence, tiles };
}

export function SentenceBuilder({
  settings,
  totalStars,
  onEarnStar,
  onBack,
}: SentenceBuilderProps) {
  const [round, setRound] = useState(() => pickSentenceRound());
  const [placed, setPlaced] = useState<(WordTile | null)[]>([null, null, null]);
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [solved, setSolved] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerReward | null>(null);

  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timersRef = useRef<number[]>([]);
  const roundTokenRef = useRef(0);

  const clearTimers = useCallback(() => {
    roundTokenRef.current += 1;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const speakSentence = useCallback(
    (sentence: SentenceItem, slow = false) => {
      speakPolish(formatSentenceText(sentence), {
        useNeuralVoice: settings.useNeuralVoice,
        voiceURI: settings.voiceURI,
        rate: slow ? 0.76 : settings.speechRate,
      });
    },
    [settings.speechRate, settings.useNeuralVoice, settings.voiceURI],
  );

  const speakWord = useCallback(
    (word: string) => {
      speakPolish(word, {
        useNeuralVoice: settings.useNeuralVoice,
        voiceURI: settings.voiceURI,
        rate: settings.speechRate,
      });
    },
    [settings.speechRate, settings.useNeuralVoice, settings.voiceURI],
  );

  useEffect(() => subscribeSpeaking(setIsSpeaking), []);

  useEffect(() => {
    if (!settings.useNeuralVoice) return;
    preloadPhrases([formatSentenceText(round.sentence), ...round.sentence.words]);
  }, [round, settings.useNeuralVoice]);

  useEffect(() => {
    speakSentence(round.sentence);
    return () => {
      clearTimers();
      stopSpeaking();
    };
    // Run only on entry so subsequent rounds speak inside tap handlers for iOS audio rules.
  }, []);

  const startNextRound = useCallback(
    (previousId?: string) => {
      clearTimers();
      const next = pickSentenceRound(previousId);
      setRound(next);
      setPlaced([null, null, null]);
      setSelectedTileId(null);
      setDragState(null);
      setHoverSlot(null);
      setWrongSlot(null);
      setSolved(false);
      speakSentence(next.sentence);
    },
    [clearTimers, speakSentence],
  );

  const findEmptySlotAt = useCallback(
    (clientX: number, clientY: number, isTouch: boolean): number | null => {
      const checkY = isTouch ? clientY - TOUCH_LIFT_PX * 0.5 : clientY;
      let bestIndex: number | null = null;
      let bestDist = Infinity;

      for (let idx = 0; idx < 3; idx += 1) {
        if (placed[idx] !== null) continue;
        const el = slotRefs.current[idx];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const insideX =
          clientX >= rect.left - DROP_HIT_PADDING_PX &&
          clientX <= rect.right + DROP_HIT_PADDING_PX;
        const insideY =
          checkY >= rect.top - DROP_HIT_PADDING_PX &&
          checkY <= rect.bottom + DROP_HIT_PADDING_PX;

        if (insideX && insideY) {
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dist = Math.hypot(clientX - cx, checkY - cy);
          if (dist < bestDist) {
            bestDist = dist;
            bestIndex = idx;
          }
        }
      }
      return bestIndex;
    },
    [placed],
  );

  const tryPlaceTile = useCallback(
    (tile: WordTile, slotIdx: number) => {
      if (solved || celebrating || placed[slotIdx] !== null) return;

      const expectedWord = round.sentence.words[slotIdx];
      if (tile.word.toLowerCase() === expectedWord.toLowerCase()) {
        const nextPlaced = [...placed];
        nextPlaced[slotIdx] = tile;
        setPlaced(nextPlaced);
        setSelectedTileId(null);
        setWrongSlot(null);
        playSuccessSound(settings.soundEffects);

        if (nextPlaced.every((slot) => slot !== null)) {
          setSolved(true);
          const token = roundTokenRef.current;
          const praise = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
          const speechDone = speakPolish([praise, formatSentenceText(round.sentence)], {
            useNeuralVoice: settings.useNeuralVoice,
            voiceURI: settings.voiceURI,
            rate: settings.speechRate,
          });

          const nextProgress = progress + 1;
          if (nextProgress >= ROUNDS_PER_STAR) {
            setProgress(ROUNDS_PER_STAR);
            speechDone.then(() => {
              if (token !== roundTokenRef.current) return;
              schedule(() => {
                const sticker = onEarnStar();
                setUnlockedSticker(sticker);
                setCelebrating(true);
                playCelebrationSound(settings.soundEffects);
                speakPolish(
                  sticker ? [UI_PHRASES.newSticker, sticker.title] : UI_PHRASES.starSentences,
                  {
                    useNeuralVoice: settings.useNeuralVoice,
                    voiceURI: settings.voiceURI,
                    rate: settings.speechRate,
                  },
                );
              }, 350);
            });
          } else {
            setProgress(nextProgress);
            speechDone.then(() => {
              if (token !== roundTokenRef.current) return;
              schedule(() => startNextRound(round.sentence.id), 550);
            });
          }
        }
        return;
      }

      setWrongSlot(slotIdx);
      playGentleRetrySound(settings.soundEffects);
      schedule(() => setWrongSlot(null), 550);
    },
    [
      celebrating,
      onEarnStar,
      placed,
      progress,
      round.sentence,
      schedule,
      settings.soundEffects,
      settings.speechRate,
      settings.useNeuralVoice,
      settings.voiceURI,
      solved,
      startNextRound,
    ],
  );

  const handleTilePointerDown = (tile: WordTile, e: React.PointerEvent<HTMLButtonElement>) => {
    if (solved || celebrating || dragState) return;
    e.preventDefault();
    unlockAudio();
    playTapSound(settings.soundEffects);
    speakWord(tile.word);
    e.currentTarget.setPointerCapture(e.pointerId);

    setDragState({
      tile,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      isTouch: e.pointerType === 'touch',
      isDragging: false,
    });
  };

  const handleTilePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const moved = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    const isDragging = dragState.isDragging || moved > DRAG_THRESHOLD_PX;

    setDragState((prev) =>
      prev && prev.pointerId === e.pointerId
        ? { ...prev, x: e.clientX, y: e.clientY, isDragging }
        : prev,
    );

    if (isDragging) {
      setHoverSlot(findEmptySlotAt(e.clientX, e.clientY, dragState.isTouch));
    }
  };

  const handleTilePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const current = dragState;
    setDragState(null);
    setHoverSlot(null);

    if (current.isDragging) {
      const targetSlot = findEmptySlotAt(e.clientX, e.clientY, current.isTouch);
      if (targetSlot !== null) {
        tryPlaceTile(current.tile, targetSlot);
      }
      return;
    }

    setSelectedTileId((prev) => (prev === current.tile.id ? null : current.tile.id));
  };

  const handleTilePointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    setDragState(null);
    setHoverSlot(null);
  };

  const handleSlotTap = (slotIdx: number) => {
    const existing = placed[slotIdx];
    if (existing) {
      playTapSound(settings.soundEffects);
      speakWord(existing.word);
      return;
    }

    if (selectedTileId) {
      const selected = round.tiles.find((t) => t.id === selectedTileId);
      if (selected) {
        tryPlaceTile(selected, slotIdx);
      }
      return;
    }

    playTapSound(settings.soundEffects);
    speakSentence(round.sentence);
  };

  const handleContinueAfterCelebration = () => {
    playTapSound(settings.soundEffects);
    setCelebrating(false);
    setUnlockedSticker(null);
    setProgress(0);
    startNextRound(round.sentence.id);
  };

  const placedIds = new Set(placed.filter((t): t is WordTile => t !== null).map((t) => t.id));
  const nextEmptySlot = placed.findIndex((t) => t === null);

  return (
    <div className="screen-container">
      <header className="top-bar">
        <button type="button" className="icon-circle-btn" onClick={onBack} aria-label="Powrót">
          <BackIcon />
        </button>
        <div className="round-dots" aria-label={`Postęp ${progress} z ${ROUNDS_PER_STAR}`}>
          {Array.from({ length: ROUNDS_PER_STAR }).map((_, idx) => (
            <span
              key={idx}
              className={idx < progress ? 'round-dot round-dot-filled' : 'round-dot'}
            >
              {idx < progress ? '★' : ''}
            </span>
          ))}
        </div>
        <div className="mini-star-pill" aria-label={`Gwiazdki: ${totalStars}`}>
          <span>⭐</span>
          <span>{totalStars}</span>
        </div>
      </header>

      <div
        className="sentence-scene-card"
        style={{
          '--scene-bg': round.sentence.softBg,
          '--scene-accent': round.sentence.accent,
        } as React.CSSProperties}
      >
        <div className="sentence-scene-emoji" aria-hidden="true">
          {round.sentence.scene}
        </div>

        <div className="sentence-prompt-controls">
          <button
            type="button"
            className={
              isSpeaking
                ? 'sentence-listen-btn sentence-listen-speaking'
                : 'sentence-listen-btn'
            }
            onClick={() => speakSentence(round.sentence, false)}
          >
            <SpeakerIcon size={24} />
            <span>{solved ? formatSentenceText(round.sentence) : 'Posłuchaj zdania!'}</span>
          </button>

          <button
            type="button"
            className="sentence-slow-btn"
            aria-label="Posłuchaj wolniej"
            onClick={() => speakSentence(round.sentence, true)}
          >
            🐢
          </button>
        </div>

        {settings.showEnglishHints && (
          <div className="hint-english">{round.sentence.english}</div>
        )}
      </div>

      <section className="sentence-board" aria-label="Miejsca na słowa">
        <div className="sentence-slots-row">
          {placed.map((tile, idx) => {
            const isHovered = hoverSlot === idx;
            const isWrong = wrongSlot === idx;
            const isNextHint = !solved && idx === nextEmptySlot;

            return (
              <button
                key={idx}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                type="button"
                className={[
                  'sentence-slot',
                  tile ? 'sentence-slot-filled' : '',
                  solved ? 'sentence-slot-solved' : '',
                  isHovered ? 'sentence-slot-over' : '',
                  isWrong ? 'choice-card-wobble sentence-slot-wrong' : '',
                  isNextHint && !isHovered ? 'sentence-slot-next' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => handleSlotTap(idx)}
              >
                {tile ? (
                  <span className="slot-word-text">
                    <HighlightedPolishWord word={tile.word} />
                  </span>
                ) : (
                  <span className="slot-number">{idx + 1}</span>
                )}
              </button>
            );
          })}
        </div>
        <p className="sentence-helper-caption">
          {solved
            ? 'Brawo! Piękne zdanie! ✨'
            : 'Naciśnij słowo, posłuchaj i przeciągnij na miejsce'}
        </p>
      </section>

      <section className="word-tray" aria-label="Słowa do ułożenia">
        {round.tiles.map((tile) => {
          const isPlaced = placedIds.has(tile.id);
          const isBeingDragged = dragState?.isDragging && dragState.tile.id === tile.id;
          const isSelected = selectedTileId === tile.id && !isPlaced;

          if (isPlaced) {
            return <div key={tile.id} className="word-magnet-empty" aria-hidden="true" />;
          }

          return (
            <button
              key={tile.id}
              type="button"
              className={[
                'word-magnet',
                isBeingDragged ? 'word-magnet-ghost' : '',
                isSelected ? 'word-magnet-selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onPointerDown={(e) => handleTilePointerDown(tile, e)}
              onPointerMove={handleTilePointerMove}
              onPointerUp={handleTilePointerUp}
              onPointerCancel={handleTilePointerCancel}
              onContextMenu={(e) => e.preventDefault()}
            >
              <span className="word-magnet-speaker" aria-hidden="true">🔊</span>
              <span className="word-magnet-text">
                <HighlightedPolishWord word={tile.word.toLowerCase()} />
              </span>
            </button>
          );
        })}
      </section>

      {dragState?.isDragging && (
        <div
          className="drag-floating-tile"
          style={{
            transform: `translate3d(${dragState.x}px, ${
              dragState.y - (dragState.isTouch ? TOUCH_LIFT_PX : 0)
            }px, 0) translate(-50%, -50%) scale(1.08) rotate(-2deg)`,
          }}
          aria-hidden="true"
        >
          <span className="word-magnet-text">
            <HighlightedPolishWord word={dragState.tile.word.toLowerCase()} />
          </span>
        </div>
      )}

      <CelebrationOverlay
        visible={celebrating}
        unlockedSticker={unlockedSticker}
        totalStars={totalStars}
        onContinue={handleContinueAfterCelebration}
      />
    </div>
  );
}
