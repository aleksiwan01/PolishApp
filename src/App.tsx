import { useCallback, useEffect, useRef, useState } from 'react';
import { PRAISE_PHRASES, STICKERS, UI_PHRASES, type StickerReward } from './data/polishData';
import { playTapSound, preloadPhrases, speakPolish, stopSpeaking, unlockAudio } from './lib/audio';
import { loadProgress, saveProgress, type AppSettings, type SavedProgress } from './lib/storage';
import { ExploreMode } from './components/ExploreMode';
import { FindGame } from './components/FindGame';
import { SettingsIcon, SowkaMascot } from './components/Icons';
import { LettersMode } from './components/LettersMode';
import { PairsGame } from './components/PairsGame';
import { ParentSheet } from './components/ParentSheet';
import { SentenceBuilder } from './components/SentenceBuilder';

type Screen = 'home' | 'find' | 'letters' | 'pairs' | 'explore' | 'sentences';

const HOLD_TO_OPEN_MS = 1100;

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [parentOpen, setParentOpen] = useState(false);
  const [stickersOpen, setStickersOpen] = useState(false);
  const [holdingParent, setHoldingParent] = useState(false);
  const [holdHint, setHoldHint] = useState(false);
  const [mascotCheering, setMascotCheering] = useState(false);

  const holdTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const mascotTimerRef = useRef<number | null>(null);
  const starsRef = useRef(progress.stars);
  starsRef.current = progress.stars;

  useEffect(() => {
    // Re-unlock iOS Safari AudioContext if the phone was locked or interrupted mid-session.
    const handleWake = () => unlockAudio();
    window.addEventListener('pointerdown', handleWake, { passive: true });
    return () => window.removeEventListener('pointerdown', handleWake);
  }, []);

  useEffect(() => {
    if (progress.settings.useNeuralVoice) {
      preloadPhrases([...PRAISE_PHRASES, ...Object.values(UI_PHRASES)]);
    }
  }, [progress.settings.useNeuralVoice]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      if (mascotTimerRef.current !== null) window.clearTimeout(mascotTimerRef.current);
    };
  }, []);

  const handleEarnStar = useCallback((): StickerReward | null => {
    const nextStars = starsRef.current + 1;
    starsRef.current = nextStars;
    setProgress((prev) => ({ ...prev, stars: nextStars }));
    return STICKERS.find((s) => s.starsRequired === nextStars) ?? null;
  }, []);

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleResetStars = () => {
    setProgress((prev) => ({ ...prev, stars: 0 }));
  };

  const handleOpenScreen = (next: Screen) => {
    unlockAudio();
    playTapSound(progress.settings.soundEffects);
    stopSpeaking();
    setScreen(next);
  };

  const handleMascotTap = () => {
    unlockAudio();
    playTapSound(progress.settings.soundEffects);
    setMascotCheering(true);
    speakPolish(UI_PHRASES.welcome, {
      useNeuralVoice: progress.settings.useNeuralVoice,
      voiceURI: progress.settings.voiceURI,
      rate: progress.settings.speechRate,
    });
    if (mascotTimerRef.current !== null) window.clearTimeout(mascotTimerRef.current);
    mascotTimerRef.current = window.setTimeout(() => setMascotCheering(false), 1200);
  };

  const startParentHold = () => {
    unlockAudio();
    setHoldingParent(true);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setHoldingParent(false);
      setParentOpen(true);
    }, HOLD_TO_OPEN_MS);
  };

  const cancelParentHold = (showTip: boolean) => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
      if (showTip) {
        setHoldHint(true);
        if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = window.setTimeout(() => setHoldHint(false), 2200);
      }
    }
    setHoldingParent(false);
  };

  if (screen === 'find') {
    return (
      <FindGame
        settings={progress.settings}
        totalStars={progress.stars}
        onEarnStar={handleEarnStar}
        onBack={() => handleOpenScreen('home')}
      />
    );
  }

  if (screen === 'letters') {
    return (
      <LettersMode
        settings={progress.settings}
        totalStars={progress.stars}
        onEarnStar={handleEarnStar}
        onBack={() => handleOpenScreen('home')}
      />
    );
  }

  if (screen === 'pairs') {
    return (
      <PairsGame
        settings={progress.settings}
        totalStars={progress.stars}
        onEarnStar={handleEarnStar}
        onBack={() => handleOpenScreen('home')}
      />
    );
  }

  if (screen === 'explore') {
    return (
      <ExploreMode
        settings={progress.settings}
        onBack={() => handleOpenScreen('home')}
      />
    );
  }

  if (screen === 'sentences') {
    return (
      <SentenceBuilder
        settings={progress.settings}
        totalStars={progress.stars}
        onEarnStar={handleEarnStar}
        onBack={() => handleOpenScreen('home')}
      />
    );
  }

  const unlockedCount = STICKERS.filter((s) => progress.stars >= s.starsRequired).length;

  return (
    <div className="screen-container home-screen">
      <header className="home-top-bar">
        <button
          type="button"
          className="star-album-btn"
          onClick={() => {
            unlockAudio();
            playTapSound(progress.settings.soundEffects);
            setStickersOpen(true);
          }}
        >
          <span className="star-album-icon">⭐</span>
          <span className="star-album-count">{progress.stars}</span>
          <span className="star-album-sub">Naklejki ({unlockedCount}/{STICKERS.length})</span>
        </button>

        <button
          type="button"
          className={holdingParent ? 'parent-hold-btn parent-hold-active' : 'parent-hold-btn'}
          aria-label="Przytrzymaj, aby otworzyć ustawienia rodzica"
          onPointerDown={startParentHold}
          onPointerUp={() => cancelParentHold(true)}
          onPointerLeave={() => cancelParentHold(false)}
          onPointerCancel={() => cancelParentHold(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <SettingsIcon />
        </button>
      </header>

      {holdHint && (
        <div className="hold-toast" role="status">
          Przytrzymaj ikonę koła zębatego (Rodzice)
        </div>
      )}

      <section className="home-hero">
        <button
          type="button"
          className="mascot-tap-area"
          onClick={handleMascotTap}
          aria-label="Sówka — stuknij, aby posłuchać powitania"
        >
          <SowkaMascot size={98} cheering={mascotCheering} />
        </button>
        <div className="home-title-block">
          <h1 className="app-logo">
            S<span className="logo-accent">łó</span>wka
          </h1>
          <p className="home-tagline">Posłuchaj, znajdź i baw się po polsku!</p>
        </div>
      </section>

      <nav className="mode-grid" aria-label="Wybierz zabawę">
        <button
          type="button"
          className="mode-tile mode-tile-find"
          onClick={() => handleOpenScreen('find')}
        >
          <span className="mode-tile-badge">🎯</span>
          <span className="mode-tile-title">Znajdź!</span>
          <span className="mode-tile-desc">Posłuchaj i wybierz obrazek</span>
        </button>

        <button
          type="button"
          className="mode-tile mode-tile-letters"
          onClick={() => handleOpenScreen('letters')}
        >
          <span className="mode-tile-badge mode-tile-letters-badge">Ż ą ś</span>
          <span className="mode-tile-title">Literki</span>
          <span className="mode-tile-desc">ą ć ę ł ń ó ś ź ż i alfabet</span>
        </button>

        <button
          type="button"
          className="mode-tile mode-tile-pairs"
          onClick={() => handleOpenScreen('pairs')}
        >
          <span className="mode-tile-badge">🃏</span>
          <span className="mode-tile-title">Pary!</span>
          <span className="mode-tile-desc">Odkryj pasujące obrazki</span>
        </button>

        <button
          type="button"
          className="mode-tile mode-tile-explore"
          onClick={() => handleOpenScreen('explore')}
        >
          <span className="mode-tile-badge">🗣️</span>
          <span className="mode-tile-title">Słowa</span>
          <span className="mode-tile-desc">Obrazki, dźwięki i zdania</span>
        </button>

        <button
          type="button"
          className="mode-tile mode-tile-sentences"
          onClick={() => handleOpenScreen('sentences')}
        >
          <span className="mode-tile-badge">🧩</span>
          <div className="mode-tile-wide-text">
            <span className="mode-tile-title">Zdania!</span>
            <span className="mode-tile-desc">Posłuchaj i ułóż słowa w zdanie</span>
          </div>
        </button>
      </nav>

      {stickersOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Album naklejek"
          onClick={() => setStickersOpen(false)}
        >
          <div className="stickers-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <div>
                <h2 className="sheet-title">Twoje Naklejki ⭐</h2>
                <p className="sheet-subtitle">Masz już {progress.stars} gwiazdek!</p>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setStickersOpen(false)}
                aria-label="Zamknij"
              >
                ✕
              </button>
            </div>

            <div className="stickers-grid">
              {STICKERS.map((sticker) => {
                const unlocked = progress.stars >= sticker.starsRequired;
                return (
                  <button
                    key={sticker.id}
                    type="button"
                    className={unlocked ? 'sticker-cell sticker-unlocked' : 'sticker-cell sticker-locked'}
                    onClick={() => {
                      if (!unlocked) return;
                      playTapSound(progress.settings.soundEffects);
                      speakPolish(sticker.title, {
                        useNeuralVoice: progress.settings.useNeuralVoice,
                        voiceURI: progress.settings.voiceURI,
                        rate: progress.settings.speechRate,
                      });
                    }}
                  >
                    <span className="sticker-emoji">{unlocked ? sticker.emoji : '🔒'}</span>
                    <span className="sticker-title">
                      {unlocked ? sticker.title : `${sticker.starsRequired} ⭐`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <ParentSheet
        open={parentOpen}
        settings={progress.settings}
        stars={progress.stars}
        onUpdateSettings={handleUpdateSettings}
        onResetStars={handleResetStars}
        onClose={() => setParentOpen(false)}
      />
    </div>
  );
}
