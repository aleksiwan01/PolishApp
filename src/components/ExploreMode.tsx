import { useEffect, useState } from 'react';
import { CATEGORIES, WORDS, type CategoryId, type WordItem } from '../data/polishData';
import { playTapSound, preloadPhrases, speakPolish, stopSpeaking } from '../lib/audio';
import type { AppSettings } from '../lib/storage';
import { BackIcon, HighlightedPolishWord, SpeakerIcon, WordVisual } from './Icons';

interface ExploreModeProps {
  settings: AppSettings;
  onBack: () => void;
}

export function ExploreMode({ settings, onBack }: ExploreModeProps) {
  const [category, setCategory] = useState<CategoryId>('animals');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showSentence, setShowSentence] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const currentCat = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];
  const items = WORDS.filter((w) => w.category === category);

  useEffect(() => {
    if (!settings.useNeuralVoice) return;
    preloadPhrases(items.map((w) => w.word));
  }, [category, settings.useNeuralVoice]);
  const spotlightItem: WordItem | null = selectedIndex !== null ? items[selectedIndex] ?? null : null;

  useEffect(() => {
    if (!settings.useNeuralVoice || !spotlightItem) return;
    preloadPhrases([spotlightItem.word, spotlightItem.sentence]);
  }, [spotlightItem, settings.useNeuralVoice]);

  const speakWord = (item: WordItem, slow = false) => {
    speakPolish(item.word, {
      useNeuralVoice: settings.useNeuralVoice,
      voiceURI: settings.voiceURI,
      rate: slow ? 0.76 : settings.speechRate,
    });
  };

  const handleOpenWord = (idx: number) => {
    playTapSound(settings.soundEffects);
    setSelectedIndex(idx);
    setShowSentence(false);
    speakWord(items[idx]);
  };

  const handleStep = (delta: number) => {
    if (selectedIndex === null) return;
    playTapSound(settings.soundEffects);
    const nextIdx = (selectedIndex + delta + items.length) % items.length;
    setSelectedIndex(nextIdx);
    setShowSentence(false);
    speakWord(items[nextIdx]);
  };

  const handleSpeakSentence = (item: WordItem) => {
    playTapSound(settings.soundEffects);
    setShowSentence(true);
    speakPolish(item.sentence, {
      useNeuralVoice: settings.useNeuralVoice,
      voiceURI: settings.voiceURI,
      rate: settings.speechRate,
    });
  };

  return (
    <div className="screen-container">
      <header className="top-bar">
        <button type="button" className="icon-circle-btn" onClick={onBack} aria-label="Powrót">
          <BackIcon />
        </button>
        <h1 className="screen-title">Odkrywaj Słowa</h1>
        <div className="top-bar-spacer" />
      </header>

      <div className="category-strip" role="tablist" aria-label="Kategorie słówek">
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
            onClick={() => {
              playTapSound(settings.soundEffects);
              setCategory(cat.id);
              setSelectedIndex(null);
            }}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      <div className="explore-grid">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className="explore-card"
            style={{ '--card-tint': currentCat.softBg } as React.CSSProperties}
            onClick={() => handleOpenWord(idx)}
          >
            <WordVisual item={item} />
            <span className="explore-card-word">
              <HighlightedPolishWord word={item.word} />
            </span>
            {settings.showEnglishHints && (
              <span className="hint-english">{item.english}</span>
            )}
          </button>
        ))}
      </div>

      {spotlightItem && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={spotlightItem.word}
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="spotlight-card"
            style={{ '--spot-bg': currentCat.softBg, '--spot-accent': currentCat.accent } as React.CSSProperties}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedIndex(null)}
              aria-label="Zamknij"
            >
              ✕
            </button>

            <div className="spotlight-visual-tap" onClick={() => speakWord(spotlightItem)}>
              <WordVisual item={spotlightItem} large />
            </div>

            <div className="spotlight-word spotlight-word-lg">
              <HighlightedPolishWord word={spotlightItem.word} />
            </div>

            {settings.showEnglishHints && (
              <div className="hint-english">{spotlightItem.english}</div>
            )}

            <p className={showSentence ? 'spotlight-sentence spotlight-sentence-active' : 'spotlight-sentence'}>
              „{spotlightItem.sentence}”
            </p>

            <div className="spotlight-actions">
              <button
                type="button"
                className="action-pill-btn action-pill-primary"
                onClick={() => speakWord(spotlightItem, false)}
              >
                <SpeakerIcon size={22} />
                <span>Powiedz</span>
              </button>
              <button
                type="button"
                className="action-pill-btn action-pill-soft"
                onClick={() => speakWord(spotlightItem, true)}
              >
                <span>🐢</span>
                <span>Wolniej</span>
              </button>
              <button
                type="button"
                className="action-pill-btn action-pill-soft"
                onClick={() => handleSpeakSentence(spotlightItem)}
              >
                <span>💬</span>
                <span>Zdanie</span>
              </button>
            </div>

            <div className="spotlight-nav-row">
              <button
                type="button"
                className="nav-step-btn"
                onClick={() => handleStep(-1)}
                aria-label="Poprzednie słowo"
              >
                ◀
              </button>
              <span className="spotlight-counter">
                {(selectedIndex ?? 0) + 1} / {items.length}
              </span>
              <button
                type="button"
                className="nav-step-btn"
                onClick={() => handleStep(1)}
                aria-label="Następne słowo"
              >
                ▶
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
