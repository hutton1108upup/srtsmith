/**
 * Srtsmith Core — Zero-dependency subtitle parser, converter, and resync engine.
 * Online workbench (with ASS/SBV, batch queue, QC & NLE presets): https://srtsmith.com/
 */

const TIMECODE_LINE =
  /^(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})(?:[^\r\n]*)?$/;

/**
 * Parse a timestamp into total milliseconds.
 */
export function toMs(hours, minutes, seconds, millis) {
  return (
    (Number(hours || 0) * 3600 + Number(minutes) * 60 + Number(seconds)) * 1000 +
    Number(millis)
  );
}

/**
 * Format milliseconds into HH:MM:SS,mmm (SRT) or HH:MM:SS.mmm (WebVTT).
 */
export function formatTime(ms, separator = ',') {
  const safe = Math.max(0, Math.round(ms));
  const hours = Math.floor(safe / 3_600_000);
  const minutes = Math.floor((safe % 3_600_000) / 60_000);
  const seconds = Math.floor((safe % 60_000) / 1000);
  const millis = safe % 1000;
  return (
    String(hours).padStart(2, '0') +
    ':' +
    String(minutes).padStart(2, '0') +
    ':' +
    String(seconds).padStart(2, '0') +
    separator +
    String(millis).padStart(3, '0')
  );
}

/**
 * Strip inline HTML / WebVTT / ASS style tags from cue text.
 */
export function stripTags(text) {
  return text
    .replace(/\{\\[^}]+\}/g, '')
    .replace(/<\/?[^>]+>/g, '')
    .trim();
}

/**
 * Parse SRT or WebVTT content into normalized cue objects:
 * [{ startMs: number, endMs: number, text: string }]
 */
export function parseSubtitles(input) {
  const normalized = String(input)
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .trim();

  if (!normalized) return [];

  const blocks = normalized.split(/\n{2,}/);
  const cues = [];

  for (const rawBlock of blocks) {
    const lines = rawBlock.split('\n').map((line) => line.trimEnd());
    if (lines.length === 0) continue;

    // Skip WebVTT header, NOTE, STYLE, and REGION blocks
    const first = lines[0].trim();
    if (
      /^WEBVTT\b/i.test(first) ||
      /^NOTE\b/i.test(first) ||
      /^STYLE\b/i.test(first) ||
      /^REGION\b/i.test(first)
    ) {
      continue;
    }

    const tcIndex = lines.findIndex((line) => TIMECODE_LINE.test(line.trim()));
    if (tcIndex === -1) continue;

    const match = lines[tcIndex].trim().match(TIMECODE_LINE);
    if (!match) continue;

    const startMs = toMs(match[1], match[2], match[3], match[4]);
    const endMs = toMs(match[5], match[6], match[7], match[8]);
    const text = lines
      .slice(tcIndex + 1)
      .join('\n')
      .trim();

    if (!text) continue;
    cues.push({ startMs, endMs, text });
  }

  return cues;
}

/**
 * Shift subtitle timestamps by a constant offset (ms) and/or rescale frame rate drift.
 */
export function resyncCues(cues, { shiftMs = 0, fromFps = null, toFps = null } = {}) {
  const ratio =
    fromFps && toFps && Number(fromFps) > 0 && Number(toFps) > 0
      ? Number(fromFps) / Number(toFps)
      : 1;
  const offset = Number(shiftMs) || 0;

  return cues.map((cue) => {
    const startMs = Math.max(0, Math.round(cue.startMs * ratio + offset));
    const endMs = Math.max(startMs, Math.round(cue.endMs * ratio + offset));
    return { ...cue, startMs, endMs };
  });
}

/**
 * Serialize cues to SubRip (.srt).
 * Pass { bom: true } to prepend UTF-8 BOM for Adobe Premiere Pro on Windows.
 */
export function toSrt(cues, { bom = false, stripFormatting = false } = {}) {
  const body = cues
    .map((cue, index) => {
      const content = stripFormatting ? stripTags(cue.text) : cue.text;
      return `${index + 1}\n${formatTime(cue.startMs, ',')} --> ${formatTime(cue.endMs, ',')}\n${content}`;
    })
    .join('\n\n');

  return (bom ? '\uFEFF' : '') + body + (body ? '\n' : '');
}

/**
 * Serialize cues to WebVTT (.vtt) for HTML5 <track> web players.
 */
export function toVtt(cues, { stripFormatting = false } = {}) {
  const body = cues
    .map((cue) => {
      const content = stripFormatting ? stripTags(cue.text) : cue.text;
      return `${formatTime(cue.startMs, '.')} --> ${formatTime(cue.endMs, '.')}\n${content}`;
    })
    .join('\n\n');

  return `WEBVTT\n\n${body}${body ? '\n' : ''}`;
}

/**
 * Extract clean plain-text transcript (.txt) with sequence numbers and timestamps removed.
 */
export function toTxt(cues, { paragraph = false } = {}) {
  const lines = cues
    .map((cue) => stripTags(cue.text).replace(/\n+/g, ' ').trim())
    .filter(Boolean);

  if (paragraph) {
    return lines.join(' ') + (lines.length ? '\n' : '');
  }
  return lines.join('\n') + (lines.length ? '\n' : '');
}
