// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { FINDINGS, OPEN_COUNT, VERIFIED } from './src/data/findings.mjs';

// Only read the public log. The site owns its explanations and illustrations.
const log = await readFile(new URL('../docs/findings.md', import.meta.url), 'utf8');
const ids = Array.from(log.matchAll(/^\| (F\d+) \|/gm), match => match[1]);
const questions = log.split(/^## Open\s*$/m)[1]?.match(/^\| (?!Question \|).+ \| .+ \|\s*$/gm);
const updated = log.match(/^\| Last verified \| (.+?) \|/m)?.[1];
assert.deepEqual(FINDINGS.map(f => f.id).sort(), ids.sort(), 'Check finding IDs against docs/findings.md');
assert.equal(OPEN_COUNT, questions?.length, 'Check the research roadmap against docs/findings.md');
assert.equal(VERIFIED, updated, 'Review the site against the latest findings log');
