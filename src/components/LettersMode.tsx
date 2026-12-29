import { useCallback, useEffect, useRef, useState } from 'react';
import {
  POLISH_LETTERS,
  PRAISE_PHRASES,
  SPECIAL_LETTERS,
  UI_PHRASES,
  formatLetterPrompt,
  formatWhichHasLetterPrompt,
  shuffle,
  type PolishLetter,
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
} from '../lib/audio';
import type { AppSettings } from '../lib/storage';
import { CelebrationOverlay } from './CelebrationOverlay';
import { BackIcon, HighlightedPolishWord, SpeakerIcon } from './Icons';

interface LettersModeProps {
  settings: AppSettings;
  totalStars: number;
  onEarnStar: () => StickerReward | null;
  onBack: () => void;
}

type LettersTab = 'magic' | 'alphabet' | 'game';
type QuizVariant = 'find-letter' | 'find-picture';

interface LetterQuizRound {
  variant: QuizVariant;
  target: PolishLetter;
  options: PolishLetter[];
}

const ROUNDS_PER_STAR = 5;

function pickLetterQuizRound(choiceCount: number, prevUpper?: string): LetterQuizRound {
  // Weight 70% toward Polish diacritic letters so kids get extra practice with ą ć ę ł ń ó ś ź ż.
  const useSpecialPool = Math.random() < 0.7;
  const sourcePool = useSpecialPool ? SPECIAL_LETTERS : POLISH_LETTERS;
  const candidates = sourcePool.filter((l) => l.upper !== prevUpper);
  const target = candidates[Math.floor(Math.random() * candidates.length)];

  const distractors = shuffle(
    POLISH_LETTERS.filter((l) => l.upper !== target.upper && l.word !== target.word),
  ).slice(0, Math.max(1, choiceCount - 1));

  const options = shuffle([target, ...distractors]);
  const variant: QuizVariant = Math.random() < 0.5 ? 'find-letter' : 'find-picture';
  return { variant, target, options };
}

export function LettersMode({ settings, totalStars, onEarnStar, onBack }: LettersModeProps) {
  const choiceCount = settings.easyMode ? 2 : 4;
  const [tab, setTab] = useState<LettersTab>('magic');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [quiz, setQuiz] = useState<LetterQuizRound>(() => pickLetterQuizRound(choiceCount));
  const [progress, setProgress] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongUpper, setWrongUpper] = useState<string | null>(null);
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

  useEffect(() => subscribeSpeaking(setIsSpeaking), []);

  useEffect(() => {
    if (!settings.useNeuralVoice) return;
    if (tab === 'magic') {
      preloadPhrases(SPECIAL_LETTERS.map((l) => formatLetterPrompt(l)));
    } else if (tab === 'game') {
      preloadPhrases([
        formatWhichHasLetterPrompt(quiz.target),
        ...quiz.options.map((l) => formatLetterPrompt(l)),
      ]);
    }
  }, [tab, quiz, settings.useNeuralVoice]);

  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeaking();
    };
  }, [clearTimers]);

  const activeLetters = tab === 'magic' ? SPECIAL_LETTERS : POLISH_LETTERS;
  const spotlightLetter = selectedIndex !== null ? activeLetters[selectedIndex] : null;

  const speakLetter = useCallback(
    (letter: PolishLetter, slow = false) => {
      speakPolish(formatLetterPrompt(letter), {
        useNeuralVoice: settings.useNeuralVoice,
        voiceURI: settings.voiceURI,
        rate: slow ? 0.76 : settings.speechRate,
      });
    },
    [settings.speechRate, settings.useNeuralVoice, settings.voiceURI],
  );

  const speakQuizPrompt = useCallback(
    (round: LetterQuizRound) => {
      const prompt =
        round.variant === 'find-letter'
          ? [UI_PHRASES.findLetter, formatLetterPrompt(round.target)]
          : formatWhichHasLetterPrompt(round.target);

      speakPolish(prompt, {
        useNeuralVoice: settings.useNeuralVoice,
        voiceURI: settings.voiceURI,
        rate: settings.speechRate,
      });
    },
    [settings.speechRate, settings.useNeuralVoice, settings.voiceURI],
  );

  const startNextQuizRound = useCallback(
    (prevUpper?: string) => {
      clearTimers();
      const next = pickLetterQuizRound(choiceCount, prevUpper);
      setQuiz(next);
      setSolved(false);
      setWrongUpper(null);
      speakQuizPrompt(next);
    },
    [choiceCount, clearTimers, speakQuizPrompt],
  );

  const handleTabChange = (nextTab: LettersTab) => {
    playTapSound(settings.soundEffects);
    clearTimers();
    stopSpeaking();
    setSelectedIndex(null);
    setTab(nextTab);
    if (nextTab === 'game') {
      const firstRound = pickLetterQuizRound(choiceCount);
      setQuiz(firstRound);
      setSolved(false);
      setWrongUpper(null);
      speakQuizPrompt(firstRound);
    }
  };

  const handleOpenLetter = (idx: number) => {
    playTapSound(settings.soundEffects);
    setSelectedIndex(idx);
    speakLetter(activeLetters[idx]);
  };

  const handleStepSpotlight = (delta: number) => {
    if (selectedIndex === null) return;
    playTapSound(settings.soundEffects);
    const nextIdx = (selectedIndex + delta + activeLetters.length) % activeLetters.length;
    setSelectedIndex(nextIdx);
    speakLetter(activeLetters[nextIdx]);
  };

  const handleQuizChoice = (letter: PolishLetter) => {
    if (solved || celebrating) return;

    if (letter.upper === quiz.target.upper) {
      setSolved(true);
      setWrongUpper(null);
      playSuccessSound(settings.soundEffects);
      const token = roundTokenRef.current;
      const praise = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
      const speechDone = speakPolish([praise, formatLetterPrompt(letter)], {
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
              sticker ? [UI_PHRASES.newSticker, sticker.title] : UI_PHRASES.starLetters,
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
          schedule(() => startNextQuizRound(letter.upper), 450);
        });
      }
      return;
    }

    setWrongUpper(letter.upper);
    playGentleRetrySound(settings.soundEffects);
    speakPolish([formatLetterPrompt(letter), UI_PHRASES.tryAgain], {
      useNeuralVoice: settings.useNeuralVoice,
      voiceURI: settings.voiceURI,
      rate: settings.speechRate,
    });
    schedule(() => setWrongUpper(null), 600);
  };

  const handleContinueCelebration = () => {
    playTapSound(settings.soundEffects);
    setCelebrating(false);
    setUnlockedSticker(null);
    setProgress(0);
    startNextQuizRound(quiz.target.upper);
  };

  return (
    <div className="screen-container">
      <header className="top-bar">
        <button type="button" className="icon-circle-btn" onClick={onBack} aria-label="Powrót">
          <BackIcon />
        </button>
        <h1 className="screen-title">Polskie Literki</h1>
        <div className="mini-star-pill">
          <span>⭐</span>
          <span>{totalStars}</span>
        </div>
      </header>

      <div className="segmented-tabs" role="tablist" aria-label="Tryb literek">
        <button
          type="button"
          className={tab === 'magic' ? 'seg-tab seg-tab-active' : 'seg-tab'}
          onClick={() => handleTabChange('magic')}
        >
          ✨ Polskie (9)
        </button>
        <button
          type="button"
          className={tab === 'alphabet' ? 'seg-tab seg-tab-active' : 'seg-tab'}
          onClick={() => handleTabChange('alphabet')}
        >
          🔤 Alfabet
        </button>
        <button
          type="button"
          className={tab === 'game' ? 'seg-tab seg-tab-active' : 'seg-tab'}
          onClick={() => handleTabChange('game')}
        >
          🎯 Zagraj!
        </button>
      </div>

      {tab !== 'game' ? (
        <div className={tab === 'magic' ? 'letters-grid letters-grid-magic' : 'letters-grid letters-grid-all'}>
          {activeLetters.map((letter, idx) => (
            <button
              key={letter.upper}
              type="button"
              className={letter.isSpecial ? 'letter-tile letter-tile-special' : 'letter-tile'}
              style={{
                '--tile-accent': letter.accent,
                '--tile-bg': letter.softBg,
              } as React.CSSProperties}
              onClick={() => handleOpenLetter(idx)}
            >
              {letter.isSpecial && tab === 'alphabet' && (
                <span className="special-dot" aria-hidden="true">✨</span>
              )}
              <span className="letter-tile-glyph">
                {letter.upper}
                <span className="letter-tile-lower">{letter.lower}</span>
              </span>
              <span className="letter-tile-emoji" aria-hidden="true">{letter.emoji}</span>
              {tab === 'magic' && (
                <span className="letter-tile-word">
                  <HighlightedPolishWord word={letter.word} targetLetter={letter.lower} />
                </span>
              )}
            </button>
          ))}
        </div>
      ) : (
        <div className="letter-quiz-wrap">
          <div className="round-dots round-dots-centered">
            {Array.from({ length: ROUNDS_PER_STAR }).map((_, idx) => (
              <span
                key={idx}
                className={idx < progress ? 'round-dot round-dot-filled' : 'round-dot'}
              >
                {idx < progress ? '★' : ''}
              </span>
            ))}
          </div>

          <button
            type="button"
            className={isSpeaking ? 'prompt-banner prompt-banner-speaking' : 'prompt-banner'}
            onClick={() => speakQuizPrompt(quiz)}
          >
            <span className="prompt-speaker-circle">
              <SpeakerIcon size={28} />
            </span>
            <div className="prompt-text-group">
              {quiz.variant === 'find-letter' ? (
                <>
                  <span className="prompt-lead">Znajdź literkę!</span>
                  <span className="prompt-word">
                    <span className="prompt-mini-emoji">{quiz.target.emoji}</span>{' '}
                    {quiz.target.word}
                  </span>
                </>
              ) : (
                <>
                  <span className="prompt-lead">Co ma tę literkę?</span>
                  <span className="prompt-big-letter" style={{ color: quiz.target.accent }}>
                    {quiz.target.upper} {quiz.target.lower}
                  </span>
                </>
              )}
            </div>
          </button>

          <div className={choiceCount === 2 ? 'choices-grid choices-grid-2' : 'choices-grid choices-grid-4'}>
            {quiz.options.map((letter) => {
              const isCorrect = solved && letter.upper === quiz.target.upper;
              const isWrong = wrongUpper === letter.upper;

              return (
                <button
                  key={letter.upper}
                  type="button"
                  className={[
                    'choice-card',
                    isCorrect ? 'choice-card-correct' : '',
                    isWrong ? 'choice-card-wobble' : '',
                    solved && !isCorrect ? 'choice-card-dim' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{ '--card-tint': letter.softBg } as React.CSSProperties}
                  onClick={() => handleQuizChoice(letter)}
                >
                  {quiz.variant === 'find-letter' ? (
                    <span className="quiz-letter-glyph" style={{ color: letter.accent }}>
                      {letter.upper}
                      <span className="quiz-letter-lower">{letter.lower}</span>
                    </span>
                  ) : (
                    <>
                      <span className="word-emoji word-emoji-lg" aria-hidden="true">
                        {letter.emoji}
                      </span>
                      {isCorrect && (
                        <span className="choice-card-label">
                          <HighlightedPolishWord word={letter.word} targetLetter={letter.lower} />
                        </span>
                      )}
                    </>
                  )}
                  {isCorrect && <span className="sparkle-pop" aria-hidden="true">✨</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {spotlightLetter && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Literka ${spotlightLetter.upper}`}
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="spotlight-card"
            style={{ '--spot-bg': spotlightLetter.softBg, '--spot-accent': spotlightLetter.accent } as React.CSSProperties}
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

            <div className="spotlight-letter-big">
              <span>{spotlightLetter.upper}</span>
              <span className="spotlight-letter-small">{spotlightLetter.lower}</span>
            </div>

            <div className="spotlight-emoji-bubble" onClick={() => speakLetter(spotlightLetter)}>
              <span>{spotlightLetter.emoji}</span>
            </div>

            <div className="spotlight-word">
              <HighlightedPolishWord
                word={spotlightLetter.word}
                targetLetter={spotlightLetter.lower}
              />
            </div>

            {settings.showEnglishHints && (
              <div className="hint-english">{spotlightLetter.english}</div>
            )}

            <div className="spotlight-actions">
              <button
                type="button"
                className="action-pill-btn action-pill-primary"
                onClick={() => speakLetter(spotlightLetter, false)}
              >
                <SpeakerIcon size={22} />
                <span>Posłuchaj</span>
              </button>
              <button
                type="button"
                className="action-pill-btn action-pill-soft"
                onClick={() => speakLetter(spotlightLetter, true)}
              >
                <span>🐢</span>
                <span>Wolniej</span>
              </button>
            </div>

            <div className="spotlight-nav-row">
              <button
                type="button"
                className="nav-step-btn"
                onClick={() => handleStepSpotlight(-1)}
                aria-label="Poprzednia literka"
              >
                ◀
              </button>
              <span className="spotlight-counter">
                {(selectedIndex ?? 0) + 1} / {activeLetters.length}
              </span>
              <button
                type="button"
                className="nav-step-btn"
                onClick={() => handleStepSpotlight(1)}
                aria-label="Następna literka"
              >
                ▶
              </button>
            </div>
          </div>
        </div>
      )}

      <CelebrationOverlay
        visible={celebrating}
        unlockedSticker={unlockedSticker}
        totalStars={totalStars}
        onContinue={handleContinueCelebration}
      />
    </div>
  );
}
