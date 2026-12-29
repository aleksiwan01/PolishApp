import { useEffect, useState } from 'react';
import { UI_PHRASES } from '../data/polishData';
import {
  TOTAL_AUDIO_CLIPS,
  getPolishVoices,
  precacheAllAudio,
  speakPolish,
  type VoiceOption,
} from '../lib/audio';
import type { AppSettings } from '../lib/storage';

interface ParentSheetProps {
  open: boolean;
  settings: AppSettings;
  stars: number;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetStars: () => void;
  onClose: () => void;
}

const SPEED_OPTIONS = [
  { label: 'Wolniej (0.85×)', value: 0.85 },
  { label: 'Idealnie (1.0×)', value: 1.0 },
  { label: 'Szybciej (1.12×)', value: 1.12 },
];

export function ParentSheet({
  open,
  settings,
  stars,
  onUpdateSettings,
  onResetStars,
  onClose,
}: ParentSheetProps) {
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [cachingState, setCachingState] = useState<'idle' | 'working' | 'done' | 'error'>('idle');
  const [cacheProgress, setCacheProgress] = useState(0);
  const [cachedCount, setCachedCount] = useState(0);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }

    const refreshVoices = () => setVoices(getPolishVoices());
    refreshVoices();

    if ('speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', refreshVoices);
    }
  }, [open]);

  if (!open) return null;

  const testVoice = () => {
    speakPolish(UI_PHRASES.testVoice, {
      useNeuralVoice: settings.useNeuralVoice,
      voiceURI: settings.voiceURI,
      rate: settings.speechRate,
    });
  };

  const handlePrecacheAudio = async () => {
    if (cachingState === 'working') return;
    setCachingState('working');
    setCacheProgress(0);
    const saved = await precacheAllAudio((done) => setCacheProgress(done));
    setCachedCount(saved);
    setCachingState(saved === TOTAL_AUDIO_CLIPS ? 'done' : 'error');
  };

  return (
    <div className="modal-backdrop modal-backdrop-sheet" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="parent-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <div>
            <h2 className="sheet-title">Ustawienia Rodzica</h2>
            <p className="sheet-subtitle">Parent settings & offline audio pack</p>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Zamknij">
            ✕
          </button>
        </div>

        <div className="sheet-body">
          <section className="sheet-section">
            <span className="sheet-label">Polski głos</span>
            <div className="speed-pills speed-pills-2">
              <button
                type="button"
                className={settings.useNeuralVoice ? 'speed-pill speed-pill-active' : 'speed-pill'}
                onClick={() => onUpdateSettings({ useNeuralVoice: true })}
              >
                ✨ Zofia HD (Neural)
              </button>
              <button
                type="button"
                className={!settings.useNeuralVoice ? 'speed-pill speed-pill-active' : 'speed-pill'}
                onClick={() => onUpdateSettings({ useNeuralVoice: false })}
              >
                📱 Głos iOS
              </button>
            </div>

            {settings.useNeuralVoice ? (
              <div className="voice-row voice-row-spaced">
                <button type="button" className="sheet-test-btn" onClick={testVoice}>
                  🔊 Przetestuj głos Zofii
                </button>
                <button
                  type="button"
                  className="sheet-test-btn sheet-cache-btn"
                  disabled={cachingState === 'working'}
                  onClick={handlePrecacheAudio}
                >
                  {cachingState === 'working'
                    ? `Pobieranie ${cacheProgress}/${TOTAL_AUDIO_CLIPS}...`
                    : cachingState === 'done'
                      ? '✅ Zapisano offline!'
                      : cachingState === 'error'
                        ? `⚠️ Zapisano ${cachedCount}/${TOTAL_AUDIO_CLIPS} — ponów`
                        : '✈️ Zapisz wszystko offline'}
                </button>
              </div>
            ) : voices.length > 0 ? (
              <div className="voice-row voice-row-spaced">
                <select
                  id="polish-voice-select"
                  className="sheet-select"
                  value={settings.voiceURI}
                  onChange={(e) => onUpdateSettings({ voiceURI: e.target.value })}
                >
                  <option value="">Automatyczny ({voices[0].name})</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <button type="button" className="sheet-test-btn" onClick={testVoice}>
                  🔊 Test
                </button>
              </div>
            ) : (
              <div className="sheet-notice">
                <strong>Brak systemowego głosu pl-PL na tym urządzeniu.</strong> Przełącz na{' '}
                <strong>Zofia HD (Neural)</strong> powyżej — działa wszędzie bez dodatkowych ustawień!
              </div>
            )}
          </section>

          <section className="sheet-section">
            <span className="sheet-label">Tempo mówienia (Speech speed)</span>
            <div className="speed-pills">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={
                    Math.abs(settings.speechRate - opt.value) < 0.02
                      ? 'speed-pill speed-pill-active'
                      : 'speed-pill'
                  }
                  onClick={() => onUpdateSettings({ speechRate: opt.value })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <section className="sheet-section sheet-toggles">
            <label className="toggle-row">
              <div>
                <div className="toggle-title">Tryb malucha (2 duże karty)</div>
                <div className="toggle-desc">Pokaż 2 zamiast 4 obrazków w grach Znajdź i Literki</div>
              </div>
              <input
                type="checkbox"
                checked={settings.easyMode}
                onChange={(e) => onUpdateSettings({ easyMode: e.target.checked })}
              />
            </label>

            <label className="toggle-row">
              <div>
                <div className="toggle-title">Dźwięki i melodyjki</div>
                <div className="toggle-desc">Delikatne dzwonki przy klikaniu i wygranej</div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEffects}
                onChange={(e) => onUpdateSettings({ soundEffects: e.target.checked })}
              />
            </label>

            <label className="toggle-row">
              <div>
                <div className="toggle-title">Podpowiedzi po angielsku</div>
                <div className="toggle-desc">Małe angielskie tłumaczenie pod polskim słowem</div>
              </div>
              <input
                type="checkbox"
                checked={settings.showEnglishHints}
                onChange={(e) => onUpdateSettings({ showEnglishHints: e.target.checked })}
              />
            </label>
          </section>

          <section className="sheet-section sheet-guide">
            <div className="guide-title">📱 iPhone / iPad — tryb offline</div>
            <ol className="guide-list">
              <li>
                <strong>Ikona na ekranie głównym:</strong> Otwórz w Safari → stuknij{' '}
                <strong>Udostępnij (⬆)</strong> → <strong>Dodaj do ekranu początkowego</strong>.
              </li>
              <li>
                <strong>Przed podróżą bez internetu:</strong> Stuknij{' '}
                <strong>✈️ Zapisz wszystko offline</strong> powyżej, aby pobrać wszystkie nagrania Zofii HD na telefon.
              </li>
              <li>
                <strong>Dźwięk:</strong> Upewnij się, że przełącznik wyciszenia na boku iPhone’a nie jest włączony.
              </li>
            </ol>
          </section>

          <section className="sheet-section sheet-danger">
            {!confirmReset ? (
              <button
                type="button"
                className="reset-btn"
                disabled={stars === 0}
                onClick={() => setConfirmReset(true)}
              >
                Wyzeruj gwiazdki i naklejki ({stars} ⭐)
              </button>
            ) : (
              <div className="reset-confirm-row">
                <span>Na pewno wyzerować?</span>
                <button
                  type="button"
                  className="reset-confirm-yes"
                  onClick={() => {
                    onResetStars();
                    setConfirmReset(false);
                  }}
                >
                  Tak, wyzeruj
                </button>
                <button
                  type="button"
                  className="reset-confirm-no"
                  onClick={() => setConfirmReset(false)}
                >
                  Anuluj
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
