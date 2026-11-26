# Srtsmith — Free Online Subtitle Converter & Lightweight CLI

**Srtsmith** ([https://srtsmith.com/](https://srtsmith.com/)) is a free, browser-native **online subtitle converter** and timing utility built for video editors, captioners, and web developers. Every conversion runs **100% locally in your browser with zero server uploads**, no sign-up, and no watermarks.

This repository hosts a lightweight, zero-dependency Node.js CLI and JavaScript module covering core subtitle format conversion (`VTT ↔ SRT`, `SRT → TXT`), timestamp shifting, frame-rate drift resync (`23.976 ↔ 25 fps`), and UTF-8 BOM export for Adobe Premiere Pro on Windows.

> Need batch processing, live QC checks, inline cue editing, ASS/SSA & SBV conversion, or NLE export presets? Use the full web workbench at **[srtsmith.com](https://srtsmith.com/)**.

---

## Key Pages & Online Tools

| Tool / Page | URL | What It Does | Primary Keywords |
| --- | --- | --- | --- |
| **Free Subtitle Converter Online** | https://srtsmith.com/ | All-in-one browser-local converter for SRT, WebVTT (`.vtt`), ASS/SSA, SBV, and TXT with NLE presets, live QC telemetry, batch queue, and UTF-8 BOM export | `subtitle converter`, `srt converter`, `convert subtitles online` |
| **VTT to SRT Converter** | https://srtsmith.com/vtt-to-srt | Strips `WEBVTT` headers and cue settings, converts decimal dot timestamps (`.`) to SubRip commas (`,`), and outputs clean `.srt` | `vtt to srt`, `convert vtt to srt`, `webvtt to srt` |
| **SRT to TXT Converter** | https://srtsmith.com/srt-to-txt | Removes cue numbers, timecodes, and HTML/ASS tags to extract clean plain-text transcripts or readable paragraphs | `srt to txt`, `remove timestamps from srt`, `extract text from srt` |
| **SRT to VTT Converter** | https://srtsmith.com/srt-to-vtt | Prepends the `WEBVTT` header and converts SubRip comma milliseconds (`,`) to dots (`.`) for HTML5 `<track>` web players | `srt to vtt`, `convert srt to webvtt`, `html5 webvtt converter` |
| **Resync Subtitles Online** | https://srtsmith.com/resync-subtitles | Shifts early or late subtitle offsets in milliseconds and fixes progressive frame-rate drift (`23.976 ↔ 25 fps`, `24 ↔ 25 fps`) | `resync subtitles`, `shift srt timestamps`, `fix subtitle sync drift` |

### Reference & Trust Pages

- **About**: [https://srtsmith.com/about](https://srtsmith.com/about) — Architecture and privacy-first local processing overview
- **Contact**: [https://srtsmith.com/contact](https://srtsmith.com/contact) — Support and subtitle format feedback (`contact@srtsmith.com`)
- **Privacy Policy**: [https://srtsmith.com/privacy](https://srtsmith.com/privacy) — Confirms zero subtitle file uploads
- **Terms of Service**: [https://srtsmith.com/terms](https://srtsmith.com/terms)
- **AI / Crawler Index**: [https://srtsmith.com/llms.txt](https://srtsmith.com/llms.txt)

---

## Key Features & NLE Compatibility

- **100% Client-Side & Private**: Subtitle files never leave your device — safe for unreleased cuts, client NDA footage, and confidential transcripts.
- **Premiere Pro Windows UTF-8 BOM Support**: Prevents garbled accents, CJK, and Cyrillic characters when importing `.srt` files into Adobe Premiere Pro on Windows.
- **Format Coverage**:
  - **Web App (`srtsmith.com`)**: `SRT`, `WebVTT (.vtt)`, `ASS / SSA`, `SBV` (YouTube), and `TXT`, plus batch conversion, inline cue editing, line-width re-wrapping, and live CPS / overlap QC checks.
  - **Open-Source CLI (this repo)**: Zero-dependency Node.js (`>= 18`) converter for `VTT ↔ SRT`, `SRT → TXT`, millisecond offset shifting, FPS scaling, and UTF-8 BOM output.
- **Clear Scope**: Srtsmith focuses exclusively on fast, local subtitle file conversion, cleanup, and timing resync. It does not require an account and does not provide cloud AI audio transcription.

---

## Quick Start (Open-Source CLI)

Requires **Node.js 18+**. No external dependencies.

```bash
git clone https://github.com/hutton1108upup/srtsmith.git
cd srtsmith
npm test
```

### Convert VTT to SRT (with UTF-8 BOM for Premiere Pro)

```bash
node src/cli.mjs examples/sample.vtt --to srt --bom -o sample.srt
```

### Convert SRT to WebVTT (for HTML5 `<track>`)

```bash
node src/cli.mjs sample.srt --to vtt -o sample.vtt
```

### Extract Clean Transcript (SRT to TXT)

```bash
node src/cli.mjs sample.srt --to txt -o transcript.txt
```

### Shift Timestamps or Fix 23.976 → 25 FPS Drift

```bash
# Shift all cues forward by +1250 ms
node src/cli.mjs sample.srt --to srt --shift-ms 1250 -o shifted.srt

# Fix 23.976 fps -> 25 fps progressive drift
node src/cli.mjs sample.srt --to srt --from-fps 23.976 --to-fps 25 -o resynced.srt
```

---

## Programmatic Usage (ESM)

```js
import { parseSubtitles, toSrt, toVtt, toTxt, resyncCues } from './src/converter.mjs';

const vtt = `WEBVTT

00:00:01.200 --> 00:00:03.500
Hello from Srtsmith.
`;

const cues = parseSubtitles(vtt);
const shifted = resyncCues(cues, { shiftMs: 500 });

console.log(toSrt(shifted, { bom: true }));
console.log(toVtt(shifted));
console.log(toTxt(shifted));
```

---

## Repository Structure

```text
.
├── src/
│   ├── converter.mjs      # Zero-dependency SRT/VTT parser, formatter & resync engine
│   └── cli.mjs            # Command-line interface
├── examples/
│   └── sample.vtt         # Sample WebVTT fixture
├── test/
│   └── converter.test.mjs # Unit tests (node:assert)
├── package.json
├── LICENSE                # MIT License
└── README.md
```

---

## License

MIT License — see [LICENSE](./LICENSE).
Website: **[https://srtsmith.com/](https://srtsmith.com/)** · Contact: `contact@srtsmith.com`
