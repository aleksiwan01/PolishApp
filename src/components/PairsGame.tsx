import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PRAISE_PHRASES,
  UI_PHRASES,
  WORDS,
  shuffle,
  type StickerReward,
  type WordItem,
} from '../data/polishData';
import {
  playCelebrationSound,
  playSuccessSound,
  playTapSound,
  preloadPhrases,
  speakPolish,
  stopSpeaking,
} from '../lib/audio';
import type { AppSettings } from '../lib/storage';
import { CelebrationOverlay } from './CelebrationOverlay';
import { BackIcon, HighlightedPolishWord, WordVisual } from './Icons';

interface PairsGameProps {
  settings: AppSettings;
  totalStars: number;
  onEarnStar: () => StickerReward | null;
  onBack: () => void;
}

interface PairCard {
  uid: string;
  wordItem: WordItem;
}

type PairCount = 3 | 4 | 6;

function buildDeck(pairCount: PairCount): PairCard[] {
  const chosen = shuffle(WORDS).slice(0, pairCount);
  const cards: PairCard[] = [];
  chosen.forEach((item) => {
    cards.push({ uid: `${item.id}-a`, wordItem: item });
    cards.push({ uid: `${item.id}-b`, wordItem: item });
  });
  return shuffle(cards);
}

export function PairsGame({ settings, totalStars, onEarnStar, onBack }: PairsGameProps) {
  const [pairCount, setPairCount] = useState<PairCount>(3);
  const [deck, setDeck] = useState<PairCard[]>(() => buildDeck(3));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedWordIds, setMatchedWordIds] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerReward | null>(null);

  const timersRef = useRef<number[]>([]);
  const gameTokenRef = useRef(0);

  const clearTimers = useCallback(() => {
    gameTokenRef.current += 1;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    if (!settings.useNeuralVoice) return;
    preloadPhrases(deck.map((c) => c.wordItem.word));
  }, [deck, settings.useNeuralVoice]);

  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeaking();
    };
  }, [clearTimers]);

  const startNewGame = useCallback(
    (count: PairCount) => {
      clearTimers();
      stopSpeaking();
      setPairCount(count);
      setDeck(buildDeck(count));
      setFlippedIds([]);
      setMatchedWordIds([]);
      setLocked(false);
      setCelebrating(false);
      setUnlockedSticker(null);
    },
    [clearTimers],
  );

  const handleCardFlip = (card: PairCard) => {
    if (locked || celebrating) return;
    if (flippedIds.includes(card.uid) || matchedWordIds.includes(card.wordItem.id)) return;

    playTapSound(settings.soundEffects);
    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 1) {
      speakPolish(card.wordItem.word, {
        useNeuralVoice: settings.useNeuralVoice,
        voiceURI: settings.voiceURI,
        rate: settings.speechRate,
      });
      return;
    }

    const firstCard = deck.find((c) => c.uid === nextFlipped[0]);
    if (!firstCard) return;

    setLocked(true);

    if (firstCard.wordItem.id === card.wordItem.id) {
      const nextMatched = [...matchedWordIds, card.wordItem.id];
      setMatchedWordIds(nextMatched);
      playSuccessSound(settings.soundEffects);

      const token = gameTokenRef.current;
      const praise = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
      const speechDone = speakPolish([UI_PHRASES.pair, card.wordItem.word, praise], {
        useNeuralVoice: settings.useNeuralVoice,
        voiceURI: settings.voiceURI,
        rate: settings.speechRate,
      });

      if (nextMatched.length === pairCount) {
        speechDone.then(() => {
          if (token !== gameTokenRef.current) return;
          schedule(() => {
            setFlippedIds([]);
            setLocked(false);
            const sticker = onEarnStar();
            setUnlockedSticker(sticker);
            setCelebrating(true);
            playCelebrationSound(settings.soundEffects);
            speakPolish(
              sticker ? [UI_PHRASES.newSticker, sticker.title] : UI_PHRASES.starPairs,
              {
                useNeuralVoice: settings.useNeuralVoice,
                voiceURI: settings.voiceURI,
                rate: settings.speechRate,
              },
            );
          }, 300);
        });
      } else {
        schedule(() => {
          setFlippedIds([]);
          setLocked(false);
        }, 650);
      }
    } else {
      speakPolish(card.wordItem.word, {
        useNeuralVoice: settings.useNeuralVoice,
        voiceURI: settings.voiceURI,
        rate: settings.speechRate,
      });
      schedule(() => {
        setFlippedIds([]);
        setLocked(false);
      }, 1150);
    }
  };

  return (
    <div className="screen-container">
      <header className="top-bar">
        <button type="button" className="icon-circle-btn" onClick={onBack} aria-label="Powrót">
          <BackIcon />
        </button>
        <h1 className="screen-title">Znajdź Pary!</h1>
        <div className="mini-star-pill">
          <span>⭐</span>
          <span>{totalStars}</span>
        </div>
      </header>

      <div className="segmented-tabs" role="tablist" aria-label="Liczba par">
        {([3, 4, 6] as PairCount[]).map((count) => (
          <button
            key={count}
            type="button"
            className={pairCount === count ? 'seg-tab seg-tab-active' : 'seg-tab'}
            onClick={() => {
              playTapSound(settings.soundEffects);
              startNewGame(count);
            }}
          >
            {count === 3 ? '3 pary' : count === 4 ? '4 pary' : '6 par'}
          </button>
        ))}
      </div>

      <div
        className={
          pairCount === 6
            ? 'pairs-grid pairs-grid-12'
            : pairCount === 4
              ? 'pairs-grid pairs-grid-8'
              : 'pairs-grid pairs-grid-6'
        }
      >
        {deck.map((card) => {
          const isMatched = matchedWordIds.includes(card.wordItem.id);
          const isOpen = isMatched || flippedIds.includes(card.uid);

          return (
            <button
              key={card.uid}
              type="button"
              className={[
                'pair-card',
                isOpen ? 'pair-card-open' : '',
                isMatched ? 'pair-card-matched' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => handleCardFlip(card)}
              aria-label={isOpen ? card.wordItem.word : 'Zakryta karta'}
            >
              <div className="pair-card-inner">
                <div className="pair-card-back" aria-hidden="true">
                  <span className="pair-back-icon">🦉</span>
                </div>
                <div className="pair-card-front">
                  <WordVisual item={card.wordItem} />
                  <span className="pair-card-label">
                    <HighlightedPolishWord word={card.wordItem.word} />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <CelebrationOverlay
        visible={celebrating}
        unlockedSticker={unlockedSticker}
        totalStars={totalStars}
        onContinue={() => {
          playTapSound(settings.soundEffects);
          startNewGame(pairCount);
        }}
      />
    </div>
  );
}
