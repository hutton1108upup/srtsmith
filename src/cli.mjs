#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { parseSubtitles, resyncCues, toSrt, toVtt, toTxt } from './converter.mjs';

function printHelp() {
  console.log(`Srtsmith CLI — Lightweight Subtitle Converter (https://srtsmith.com/)

Usage:
  node src/cli.mjs <input-file> --to <srt|vtt|txt> [options]

Options:
  --to <format>       Target format: srt, vtt, or txt (required)
  -o, --out <file>    Output file path (prints to stdout if omitted)
  --shift-ms <ms>     Shift timestamps by +/- milliseconds (e.g. 1250 or -500)
  --from-fps <fps>    Original frame rate for drift resync (e.g. 23.976)
  --to-fps <fps>      Target frame rate for drift resync (e.g. 25)
  --bom               Prepend UTF-8 BOM (recommended for Premiere Pro on Windows)
  --strip-tags        Strip HTML/VTT/ASS formatting tags
  --paragraph         Join TXT transcript cues into a single paragraph
  -h, --help          Show this help message
`);
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
  printHelp();
  process.exit(0);
}

let inputPath = '';
let format = '';
let outputPath = '';
let shiftMs = 0;
let fromFps = null;
let toFps = null;
let bom = false;
let stripFormatting = false;
let paragraph = false;

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--to') {
    format = (args[++i] || '').toLowerCase();
  } else if (arg === '-o' || arg === '--out') {
    outputPath = args[++i] || '';
  } else if (arg === '--shift-ms') {
    shiftMs = Number(args[++i] || 0);
  } else if (arg === '--from-fps') {
    fromFps = Number(args[++i]);
  } else if (arg === '--to-fps') {
    toFps = Number(args[++i]);
  } else if (arg === '--bom') {
    bom = true;
  } else if (arg === '--strip-tags') {
    stripFormatting = true;
  } else if (arg === '--paragraph') {
    paragraph = true;
  } else if (!arg.startsWith('-') && !inputPath) {
    inputPath = arg;
  } else {
    console.error(`Unknown option: ${arg}`);
    process.exit(1);
  }
}

if (!inputPath || !['srt', 'vtt', 'txt'].includes(format)) {
  console.error('Error: Provide an input file and --to <srt|vtt|txt>. Use --help for usage.');
  process.exit(1);
}

const raw = readFileSync(inputPath, 'utf8');
let cues = parseSubtitles(raw);
if (shiftMs !== 0 || (fromFps && toFps)) {
  cues = resyncCues(cues, { shiftMs, fromFps, toFps });
}

let result = '';
if (format === 'srt') {
  result = toSrt(cues, { bom, stripFormatting });
} else if (format === 'vtt') {
  result = toVtt(cues, { stripFormatting });
} else if (format === 'txt') {
  result = toTxt(cues, { paragraph });
}

if (outputPath) {
  writeFileSync(outputPath, result, 'utf8');
  console.error(`Converted ${cues.length} cues -> ${outputPath}`);
} else {
  process.stdout.write(result);
}
