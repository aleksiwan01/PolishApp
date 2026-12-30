import asyncio
import json
import subprocess
import sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
MANIFEST_TS = ROOT / "src" / "data" / "audioManifest.ts"
VOICE = "pl-PL-ZofiaNeural"
RATE = "-8%"

EXTRACT_SCRIPT = """
import {
  WORDS,
  POLISH_LETTERS,
  PRAISE_PHRASES,
  STICKERS,
  SENTENCES,
  UI_PHRASES,
  formatWherePrompt,
  formatThatIsPrompt,
  formatLetterPrompt,
  formatWhichHasLetterPrompt,
  formatSentenceText,
} from './src/data/polishData.ts';

const items = [];
const seen = new Set();
const add = (id, text) => {
  const key = text.trim().toLowerCase().replace(/\\s+/g, ' ');
  if (seen.has(key)) return;
  seen.add(key);
  items.push({ id, text });
};

const slug = (text) =>
  text
    .toLowerCase()
    .replaceAll('ą', 'a')
    .replaceAll('ć', 'c')
    .replaceAll('ę', 'e')
    .replaceAll('ł', 'l')
    .replaceAll('ń', 'n')
    .replaceAll('ó', 'o')
    .replaceAll('ś', 's')
    .replaceAll('ź', 'z')
    .replaceAll('ż', 'z')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

for (const w of WORDS) {
  add(`w_${w.id}`, w.word);
  add(`q_${w.id}`, formatWherePrompt(w));
  add(`a_${w.id}`, formatThatIsPrompt(w));
  add(`s_${w.id}`, w.sentence);
}

POLISH_LETTERS.forEach((l, i) => {
  add(`l_${i}`, formatLetterPrompt(l));
  add(`lq_${i}`, formatWhichHasLetterPrompt(l));
});

SENTENCES.forEach((s) => {
  add(`sb_${s.id}`, formatSentenceText(s));
  s.words.forEach((word) => add(`sbw_${slug(word)}`, word.toLowerCase()));
});

PRAISE_PHRASES.forEach((p, i) => add(`p_${i}`, p));
STICKERS.forEach((s) => add(`st_${s.id}`, s.title));
Object.entries(UI_PHRASES).forEach(([k, v]) => add(`ui_${k}`, v));

console.log(JSON.stringify(items));
"""


def load_phrases():
    proc = subprocess.run(
        ["node", "--experimental-strip-types", "-e", EXTRACT_SCRIPT],
        cwd=ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(proc.stdout)


async def generate_one(sem: asyncio.Semaphore, clip_id: str, text: str) -> bool:
    out_path = AUDIO_DIR / f"{clip_id}.mp3"
    if out_path.exists() and out_path.stat().st_size > 256:
        return False

    async with sem:
        for attempt in range(1, 4):
            try:
                comm = edge_tts.Communicate(text, voice=VOICE, rate=RATE)
                await comm.save(str(out_path))
                if out_path.stat().st_size > 256:
                    return True
            except Exception as err:
                if attempt == 3:
                    raise RuntimeError(f"Failed {clip_id} ({text}): {err}") from err
                await asyncio.sleep(0.8 * attempt)
    return False


def write_manifest(items):
    entries = {}
    for item in items:
        key = " ".join(item["text"].strip().lower().split())
        entries[key] = f"./audio/{item['id']}.mp3"

    lines = [
        "export const AUDIO_CLIPS: Record<string, string> = {",
    ]
    for key, path in entries.items():
        lines.append(f"  {json.dumps(key, ensure_ascii=False)}: {json.dumps(path)},")
    lines.append("};")
    lines.append("")
    lines.append("export const ALL_AUDIO_URLS: string[] = Object.values(AUDIO_CLIPS);")
    lines.append("")
    MANIFEST_TS.write_text("\n".join(lines), encoding="utf-8")


async def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    items = load_phrases()
    sem = asyncio.Semaphore(6)
    results = await asyncio.gather(*(generate_one(sem, it["id"], it["text"]) for it in items))
    generated = sum(1 for r in results if r)
    total_bytes = sum((AUDIO_DIR / f"{it['id']}.mp3").stat().st_size for it in items)
    write_manifest(items)
    print(f"Ready: {len(items)} clips ({generated} newly generated), total {total_bytes / 1024 / 1024:.2f} MB")


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
