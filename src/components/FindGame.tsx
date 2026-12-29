import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CATEGORIES,
  PRAISE_PHRASES,
  UI_PHRASES,
  WORDS,
  formatThatIsPrompt,
  formatWherePrompt,
  shuffle,
  type CategoryId,
  type StickerReward,
  type WordItem,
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
} from '../lib/audio';
import type { AppSettings } from '../lib/storage';
import { CelebrationOverlay } from './CelebrationOverlay';
import { BackIcon, HighlightedPolishWord, SpeakerIcon, WordVisual } from './Icons';

interface FindGameProps {
  settings: AppSettings;
  totalStars: number;
  onEarnStar: () => StickerReward | null;
  onBack: () => void;
}

const ROUNDS_PER_STAR = 5;

function pickRound(category: CategoryId | 'all', count: number, previousTargetId?: string) {
  const pool = category === 'all' ? WORDS : WORDS.filter((w) => w.category === category);
  const candidates = pool.length > 1 ? pool.filter((w) => w.id !== previousTargetId) : pool;
  const target = candidates[Math.floor(Math.random() * candidates.length)];

  const distractors = shuffle(pool.filter((w) => w.id !== target.id)).slice(
    0,
    Math.max(1, count - 1),
  );

  return { target, options: shuffle([target, ...distractors]) };
}

export function FindGame({ settings, totalStars, onEarnStar, onBack }: FindGameProps) {
  const choiceCount = settings.easyMode ? 2 : 4;
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [round, setRound] = useState(() => pickRound('all', choiceCount));
  const [progress, setProgress] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerReward | null>(null);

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

  const speakCurrentTarget = useCallback(
    (item: WordItem) => {
      speakPolish(formatWherePrompt(item), {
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
    preloadPhrases([
      formatWherePrompt(round.target),
      ...round.options.map((opt) => formatThatIsPrompt(opt)),
    ]);
  }, [round, settings.useNeuralVoice]);

  useEffect(() => {
    speakCurrentTarget(round.target);
    return () => {
      clearTimers();
      stopSpeaking();
    };
    // Run only on entry so subsequent rounds speak inside tap handlers for iOS audio rules.
  }, []);

  const startNextRound = useCallback(
    (nextCategory: CategoryId | 'all', prevTargetId?: string) => {
      clearTimers();
      const next = pickRound(nextCategory, choiceCount, prevTargetId);
      setRound(next);
      setSolved(false);
      setWrongId(null);
      setRevealedIds([]);
      speakCurrentTarget(next.target);
    },
    [choiceCount, clearTimers, speakCurrentTarget],
  );

  const handleCategoryChange = (nextCategory: CategoryId | 'all') => {
    playTapSound(settings.soundEffects);
    setCategory(nextCategory);
    startNextRound(nextCategory, round.target.id);
  };

  const handleCardTap = (item: WordItem) => {
    if (solved || celebrating) return;

    if (item.id === round.target.id) {
      setSolved(true);
      setWrongId(null);
      setRevealedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      playSuccessSound(settings.soundEffects);

      const token = roundTokenRef.current;
      const praise = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
      const speechDone = speakPolish([praise, formatThatIsPrompt(item)], {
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
              sticker ? [UI_PHRASES.newSticker, sticker.title] : UI_PHRASES.starFind,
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
          schedule(() => {
            startNextRound(category, item.id);
          }, 450);
        });
      }
      return;
    }

    setWrongId(item.id);
    setRevealedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    playGentleRetrySound(settings.soundEffects);
    speakPolish([formatThatIsPrompt(item), formatWherePrompt(round.target)], {
      useNeuralVoice: settings.useNeuralVoice,
      voiceURI: settings.voiceURI,
      rate: settings.speechRate,
    });
    schedule(() => setWrongId(null), 600);
  };

  const handleContinueAfterCelebration = () => {
    playTapSound(settings.soundEffects);
    setCelebrating(false);
    setUnlockedSticker(null);
    setProgress(0);
    startNextRound(category, round.target.id);
  };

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

      <div className="category-strip" role="tablist" aria-label="Kategorie">
        <button
          type="button"
          className={category === 'all' ? 'cat-pill cat-pill-active' : 'cat-pill'}
          onClick={() => handleCategoryChange('all')}
        >
          <span>🌟</span>
          <span>Wszystkie</span>
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={category === cat.id ? 'cat-pill cat-pill-active' : 'cat-pill'}
            style={
              category === cat.id
                ? { backgroundColor: cat.accent, borderColor: cat.accent, color: '#fff' }
                : undefined
            }
            onClick={() => handleCategoryChange(cat.id)}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className={isSpeaking ? 'prompt-banner prompt-banner-speaking' : 'prompt-banner'}
        onClick={() => speakCurrentTarget(round.target)}
      >
        <span className="prompt-speaker-circle">
          <SpeakerIcon size={28} />
        </span>
        <div className="prompt-text-group">
          <span className="prompt-lead">{round.target.isPlural ? 'Gdzie są...' : 'Gdzie jest...'}</span>
          <span className="prompt-word">
            <HighlightedPolishWord word={round.target.word} />?
          </span>
          {settings.showEnglishHints && (
            <span className="hint-english">{round.target.english}</span>
          )}
        </div>
      </button>

      <div className={choiceCount === 2 ? 'choices-grid choices-grid-2' : 'choices-grid choices-grid-4'}>
        {round.options.map((item) => {
          const isCorrect = solved && item.id === round.target.id;
          const isWrong = wrongId === item.id;
          const showLabel = isCorrect || revealedIds.includes(item.id);
          const itemCategory = CATEGORIES.find((c) => c.id === item.category);

          return (
            <button
              key={item.id}
              type="button"
              className={[
                'choice-card',
                isCorrect ? 'choice-card-correct' : '',
                isWrong ? 'choice-card-wobble' : '',
                solved && !isCorrect ? 'choice-card-dim' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ '--card-tint': itemCategory?.softBg ?? '#FFF8E8' } as React.CSSProperties}
              onClick={() => handleCardTap(item)}
            >
              <WordVisual item={item} large />
              {showLabel && (
                <span className="choice-card-label">
                  <HighlightedPolishWord word={item.word} />
                </span>
              )}
              {isCorrect && <span className="sparkle-pop" aria-hidden="true">✨</span>}
            </button>
          );
        })}
      </div>

      <CelebrationOverlay
        visible={celebrating}
        unlockedSticker={unlockedSticker}
        totalStars={totalStars}
        onContinue={handleContinueAfterCelebration}
      />
    </div>
  );
}
