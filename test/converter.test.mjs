import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseSubtitles, resyncCues, toSrt, toVtt, toTxt } from '../src/converter.mjs';

const sampleVtt = readFileSync(new URL('../examples/sample.vtt', import.meta.url), 'utf8');

// 1. Parse WebVTT (including NOTE block & MM:SS.mmm shorthand)
const cues = parseSubtitles(sampleVtt);
assert.equal(cues.length, 3);
assert.equal(cues[0].startMs, 1200);
assert.equal(cues[0].endMs, 3850);

// 2. VTT -> SRT with UTF-8 BOM
const srt = toSrt(cues, { bom: true, stripFormatting: true });
assert.equal(srt.startsWith('\uFEFF1\n00:00:01,200 --> 00:00:03,850\n'), true);
assert.equal(srt.includes('<i>'), false);

// 3. SRT -> VTT round-trip
const reparsed = parseSubtitles(srt);
const vtt = toVtt(reparsed);
assert.equal(vtt.startsWith('WEBVTT\n\n00:00:01.200 --> 00:00:03.850\n'), true);

// 4. SRT -> TXT transcript extraction
const txt = toTxt(cues);
assert.equal(txt.includes('-->'), false);
assert.equal(txt.split('\n').filter(Boolean).length, 3);

// 5. Resync: millisecond shift & FPS drift
const shifted = resyncCues(cues, { shiftMs: 500 });
assert.equal(shifted[0].startMs, 1700);
assert.equal(shifted[0].endMs, 4350);

const rescaled = resyncCues([{ startMs: 25000, endMs: 50000, text: 'Test' }], {
  fromFps: 24,
  toFps: 25,
});
assert.equal(rescaled[0].startMs, 24000);
assert.equal(rescaled[0].endMs, 48000);

console.log('All Srtsmith converter tests passed (5/5).');
