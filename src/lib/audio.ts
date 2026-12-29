import { ALL_AUDIO_URLS, AUDIO_CLIPS } from '../data/audioManifest';

export interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

export interface SpeakOptions {
  useNeuralVoice?: boolean;
  voiceURI?: string;
  rate?: number;
  pitch?: number;
}

type SpeakingListener = (isSpeaking: boolean) => void;

const FETCH_TIMEOUT_MS = 3500;
const speakingListeners = new Set<SpeakingListener>();
const bufferCache = new Map<string, AudioBuffer>();
const inflightDecodes = new Map<string, Promise<AudioBuffer | null>>();

let audioCtx: AudioContext | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let sharedAudioEl: HTMLAudioElement | null = null;
let cancelActiveElement: (() => void) | null = null;
let fallbackEndTimer: number | null = null;
let isCurrentlySpeaking = false;
let currentSpeechId = 0;

function setSpeaking(active: boolean) {
  if (isCurrentlySpeaking === active) return;
  isCurrentlySpeaking = active;
  speakingListeners.forEach((listener) => listener(active));
}

export function subscribeSpeaking(listener: SpeakingListener): () => void {
  speakingListeners.add(listener);
  listener(isCurrentlySpeaking);
  return () => speakingListeners.delete(listener);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtor();
  }
  return audioCtx;
}

async function ensureAudioRunning(): Promise<AudioContext | null> {
  const ctx = getAudioContext();
  if (!ctx) return null;
  // iOS Safari uses both 'suspended' and a proprietary 'interrupted' state after screen lock.
  if (ctx.state !== 'running') {
    try {
      await ctx.resume();
    } catch {
      return null;
    }
  }
  return ctx.state === 'running' ? ctx : null;
}

function getSharedAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.preload = 'auto';
  }
  return sharedAudioEl;
}

// iOS Safari requires resuming AudioContext and playing a silent sample inside a direct tap.
export function unlockAudio() {
  const ctx = getAudioContext();
  if (ctx && ctx.state !== 'running') {
    ctx.resume().catch(() => {});
    try {
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
    }
  }
  getSharedAudioElement();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
  }
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.14,
  type: OscillatorType = 'sine',
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state !== 'running') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTapSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0, 0.09, 0.1, 'triangle');
}

export function playSuccessSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0, 0.14, 0.14, 'triangle');
  playTone(659.25, 0.09, 0.16, 0.14, 'triangle');
  playTone(783.99, 0.18, 0.24, 0.16, 'triangle');
}

export function playGentleRetrySound(enabled: boolean) {
  if (!enabled) return;
  playTone(349.23, 0, 0.12, 0.09, 'sine');
  playTone(293.66, 0.1, 0.16, 0.08, 'sine');
}

export function playCelebrationSound(enabled: boolean) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, idx) => {
    playTone(freq, idx * 0.085, 0.26, 0.15, 'triangle');
  });
}

function scorePolishVoice(voice: SpeechSynthesisVoice): number {
  let score = 0;
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  if (lang === 'pl-pl' || lang === 'pl_pl') score += 40;
  if (name.includes('enhanced') || name.includes('premium') || name.includes('natural')) score += 35;
  if (name.includes('zosia') || name.includes('paulina') || name.includes('ewa')) score += 25;
  if (voice.localService) score += 10;
  return score;
}

export function getPolishVoices(): VoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((voice) => voice.lang.toLowerCase().startsWith('pl'))
    .sort((a, b) => scorePolishVoice(b) - scorePolishVoice(a))
    .map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
      localService: v.localService,
    }));
}

function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function stopActiveMedia() {
  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {
    }
    activeBufferSource = null;
  }

  if (cancelActiveElement) {
    cancelActiveElement();
    cancelActiveElement = null;
  }

  if (sharedAudioEl) {
    sharedAudioEl.onended = null;
    sharedAudioEl.onerror = null;
    sharedAudioEl.pause();
  }

  if (fallbackEndTimer !== null) {
    window.clearTimeout(fallbackEndTimer);
    fallbackEndTimer = null;
  }

  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function stopSpeaking() {
  currentSpeechId += 1;
  stopActiveMedia();
  setSpeaking(false);
}

function normalizeKey(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function speakWithWebSpeech(text: string, options: SpeakOptions, speechId: number): Promise<void> {
  return new Promise((resolve) => {
    if (!isSpeechSupported() || !text.trim() || speechId !== currentSpeechId) {
      if (speechId === currentSpeechId) setSpeaking(false);
      resolve();
      return;
    }

    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pl-PL';
    utterance.rate = Math.min(1.2, Math.max(0.55, (options.rate ?? 1.0) * 0.9));
    utterance.pitch = options.pitch ?? 1.04;

    // Query voices right before speaking because iOS Safari populates them lazily.
    const polishVoices = synth
      .getVoices()
      .filter((voice) => voice.lang.toLowerCase().startsWith('pl'))
      .sort((a, b) => scorePolishVoice(b) - scorePolishVoice(a));

    const chosenVoice = options.voiceURI
      ? polishVoices.find((voice) => voice.voiceURI === options.voiceURI) ?? polishVoices[0]
      : polishVoices[0];

    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    let settled = false;
    const finishIfCurrent = () => {
      if (settled) return;
      settled = true;
      if (speechId === currentSpeechId) {
        if (fallbackEndTimer !== null) {
          window.clearTimeout(fallbackEndTimer);
          fallbackEndTimer = null;
        }
        setSpeaking(false);
      }
      resolve();
    };

    utterance.onstart = () => {
      if (speechId === currentSpeechId) setSpeaking(true);
    };
    utterance.onend = finishIfCurrent;
    utterance.onerror = finishIfCurrent;

    setSpeaking(true);
    synth.speak(utterance);

    // Guard against a WebKit quirk where onend never fires after rapid taps.
    const estimatedMs = Math.max(2200, text.length * 140);
    fallbackEndTimer = window.setTimeout(finishIfCurrent, estimatedMs);
  });
}

async function fetchWithTimeout(url: string): Promise<Response | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res.ok ? res : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function decodeClip(url: string): Promise<AudioBuffer | null> {
  const cached = bufferCache.get(url);
  if (cached) return Promise.resolve(cached);

  const pending = inflightDecodes.get(url);
  if (pending) return pending;

  const task = (async () => {
    const ctx = getAudioContext();
    if (!ctx) return null;
    const res = await fetchWithTimeout(url);
    if (!res) return null;
    try {
      const raw = await res.arrayBuffer();
      const decoded = await ctx.decodeAudioData(raw);
      bufferCache.set(url, decoded);
      return decoded;
    } catch {
      return null;
    } finally {
      inflightDecodes.delete(url);
    }
  })();

  inflightDecodes.set(url, task);
  return task;
}

export function preloadPhrases(phrases: string[]) {
  const seen = new Set<string>();
  for (const phrase of phrases) {
    const url = AUDIO_CLIPS[normalizeKey(phrase)];
    if (!url || seen.has(url) || bufferCache.has(url)) continue;
    seen.add(url);
    decodeClip(url).catch(() => {});
  }
}

async function playBufferClip(buffer: AudioBuffer, rate: number, speechId: number): Promise<boolean> {
  if (speechId !== currentSpeechId) return false;
  const ctx = await ensureAudioRunning();
  if (!ctx || speechId !== currentSpeechId) return false;

  return new Promise((resolve) => {
    let settled = false;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.connect(ctx.destination);
    activeBufferSource = source;

    const maxMs = Math.ceil((buffer.duration / Math.max(0.5, rate)) * 1000) + 1200;
    const guard = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      if (activeBufferSource === source) activeBufferSource = null;
      resolve(false);
    }, maxMs);

    source.onended = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(guard);
      if (activeBufferSource === source) activeBufferSource = null;
      resolve(speechId === currentSpeechId);
    };

    try {
      source.start(0);
    } catch {
      window.clearTimeout(guard);
      settled = true;
      if (activeBufferSource === source) activeBufferSource = null;
      resolve(false);
    }
  });
}

function playElementClip(url: string, rate: number, speechId: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (speechId !== currentSpeechId) {
      resolve(false);
      return;
    }
    const audio = getSharedAudioElement();
    if (!audio) {
      resolve(false);
      return;
    }

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(guard);
      if (cancelActiveElement === abort) cancelActiveElement = null;
      resolve(ok);
    };
    const abort = () => finish(false);
    cancelActiveElement = abort;

    const guard = window.setTimeout(abort, 6000);

    audio.src = url;
    audio.playbackRate = rate;
    // Preserve natural vocal pitch when toddlers tap the slow turtle button.
    audio.preservesPitch = true;
    (audio as HTMLAudioElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;

    audio.onended = () => finish(speechId === currentSpeechId);
    audio.onerror = () => finish(false);

    audio.play().catch(() => finish(false));
  });
}

async function playClipQueue(urls: string[], rate: number, speechId: number): Promise<boolean> {
  const preferPitchPreservingElement = Math.abs(rate - 1.0) > 0.04;

  // Decode all queued clips upfront in parallel so multi-part phrases never stall mid-sentence.
  const buffers = preferPitchPreservingElement
    ? []
    : await Promise.all(urls.map((url) => decodeClip(url)));

  if (speechId !== currentSpeechId) return true;

  for (let i = 0; i < urls.length; i += 1) {
    if (speechId !== currentSpeechId) return true;
    const url = urls[i];
    let played = false;

    if (preferPitchPreservingElement) {
      played = await playElementClip(url, rate, speechId);
      if (!played && speechId === currentSpeechId) {
        const buffer = await decodeClip(url);
        if (buffer) played = await playBufferClip(buffer, rate, speechId);
      }
    } else {
      const buffer = buffers[i];
      if (buffer) {
        played = await playBufferClip(buffer, rate, speechId);
      }
      if (!played && speechId === currentSpeechId) {
        played = await playElementClip(url, rate, speechId);
      }
    }

    if (!played) return false;
  }

  return true;
}

export function speakPolish(textOrParts: string | string[], options: SpeakOptions = {}): Promise<void> {
  const parts = (Array.isArray(textOrParts) ? textOrParts : [textOrParts])
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return Promise.resolve();

  const speechId = ++currentSpeechId;
  stopActiveMedia();

  const useNeural = options.useNeuralVoice ?? true;
  const rate = options.rate ?? 1.0;

  if (useNeural) {
    const urls = parts.map((part) => AUDIO_CLIPS[normalizeKey(part)]);
    if (urls.every((url): url is string => Boolean(url))) {
      setSpeaking(true);
      return playClipQueue(urls, rate, speechId).then((ok) => {
        if (speechId !== currentSpeechId) return;
        if (ok) {
          setSpeaking(false);
          return;
        }
        return speakWithWebSpeech(parts.join(' '), options, speechId);
      });
    }
  }

  return speakWithWebSpeech(parts.join(' '), options, speechId);
}

export async function precacheAllAudio(
  onProgress?: (done: number, total: number) => void,
): Promise<number> {
  const total = ALL_AUDIO_URLS.length;
  let done = 0;
  let cachedCount = 0;
  const batchSize = 6;

  for (let i = 0; i < total; i += batchSize) {
    const batch = ALL_AUDIO_URLS.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const res = await fetch(url);
          if (res.ok) cachedCount += 1;
        } catch {
        } finally {
          done += 1;
          onProgress?.(done, total);
        }
      }),
    );
  }

  return cachedCount;
}

export const TOTAL_AUDIO_CLIPS = ALL_AUDIO_URLS.length;
