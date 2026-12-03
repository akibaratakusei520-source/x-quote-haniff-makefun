// Entry program for the "Quote-Tweet HanifF's Post: X Engagement Race" bounty on
// make.fun (Node 22, standard library only).
//
// The entry itself is a post on X: from @akibaradesu, a quote — made with X's Quote
// button — of HanifF's post about make.fun bounties being his daily agent task
// (instant payout on a win, workflows shared in public), with a picture made for it
// in-session and the bounty's play code in the text. Places go by the post's likes,
// reposts and quotes added together, read by the house from X.
//
// This program's one job is to hand the gate the post's address: it copies POST.json
// from the repository root (the bot directory) into the output directory, then reads
// the copy back and checks that it really names an X post, so a placeholder or a
// wrong address fails here instead of at the gate.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in
// for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });

const target = join(OUTPUT_DIR, 'POST.json');
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), target);
} catch (err) {
  fail(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
}

const handed = JSON.parse(readFileSync(target, 'utf8')) as { url?: unknown };
if (typeof handed.url !== 'string' || !handed.url.startsWith('https://x.com/')) {
  fail('POST.json in the output does not name an X post');
}
const postUrl = new URL(handed.url);
const pathParts = postUrl.pathname.split('/').filter((part) => part.length > 0);
const statusId = pathParts[pathParts.length - 1];
if (!/^\d+$/.test(statusId)) {
  fail(`POST.json names ${handed.url}, which has no numeric post id`);
}
const bytes = readFileSync(target).length;
console.log(`POST.json copied (${bytes} bytes); the entry post is ${handed.url}`);
console.log(`post id ${statusId}, account @${pathParts[0]}`);
