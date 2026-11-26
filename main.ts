// Funniest Cat Voicemail Greeting
// make.fun bounty: u-eager-stork-81-9647-funniest-cat-voicemail-greeting-8eaad443
//
// The program writes one voicemail greeting, as if recorded by a
// cat, to /output/entry.txt. The gate requires UTF-8 text of 1 to
// 120 characters, not only whitespace, a single line. The judge
// compares entries two at a time, weighing first that the line
// reads as a cat's voicemail greeting and lands a laugh, then
// that the joke is specific to cats (naps, boxes, knocking things
// off shelves, demanding food at four in the morning), then that
// the cat has a voice and attitude of its own, then that it works
// spoken aloud with the punch arriving quickly, then freshness.
// A generic joke with the word cat dropped in loses, so every
// candidate below is built from real cat behaviour.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const MAX_CHARS = 120;

// Each candidate is scored on the judge's own criteria, most
// important first. Scores are small integers so the ranking is
// transparent and the pick is deterministic: ties break toward
// the earlier candidate, never by chance.
interface Candidate {
  line: string;
  voicemail: number; // reads as a cat's voicemail greeting, lands a laugh
  specific: number; // joke comes from something specific to cats
  voice: number; // the cat has a clear voice and attitude of its own
  spoken: number; // works spoken aloud, punch arrives quickly
  fresh: number; // fresh and surprising, not a stock pun or catchphrase
}

const CANDIDATES: Candidate[] = [
  {
    // Miso, asleep in the box at 4 a.m., demanding food and
    // threatening to knock something off. The 4 a.m. food demand
    // is named in the judge's own list of cat-specific jokes, the
    // box nap and the knock-off threat are the other two, and the
    // greeting-plus-beep frame makes it unmistakably a voicemail.
    // The demand ("It's 4 a.m.") gives the cat attitude the
    // first draft lacked: this is a cat issuing orders, not
    // reporting its nap.
    line: "Hi, you've reached Miso. I'm asleep in the box. It's 4 a.m. — leave food at the beep, or something gets knocked off.",
    voicemail: 5,
    specific: 5,
    voice: 5,
    spoken: 4,
    fresh: 5,
  },
  {
    // Biscuit asleep on the keyboard, blaming the caller for the
    // empty bowl. Strong attitude ("somehow your fault"), but the
    // beep instruction is weaker and the keyboard nap is a
    // familiar image.
    line: "You've reached Biscuit. I'm asleep on your keyboard and the bowl is empty — somehow your fault. Talk after the beep.",
    voicemail: 4,
    specific: 4,
    voice: 5,
    spoken: 4,
    fresh: 4,
  },
  {
    // Chairman Meow refuses to leave the box. Short and punchy
    // with a deadpan sign-off ("Meeting adjourned" instead of the
    // flat "That is all"), but the joke is only the box — thinner
    // on cat-specific behaviour than the others.
    line: "Meow — you've reached Chairman Meow. I'm in a box and not coming out. Leave tuna after the beep. Meeting adjourned.",
    voicemail: 5,
    specific: 3,
    voice: 5,
    spoken: 5,
    fresh: 5,
  },
  {
    // Pickles knocked the glass off and is not sorry. The
    // attitude is great, but knocking things off shelves is the
    // single most common cat joke, so it scores lowest on fresh.
    line: "You've reached Pickles. I knocked your glass off and I'm not sorry. Leave a message after the beep.",
    voicemail: 4,
    specific: 5,
    voice: 5,
    spoken: 4,
    fresh: 3,
  },
];

// Weight the criteria the way the judge brief orders them:
// voicemail first, then cat-specific, then voice, then spoken,
// then fresh. A candidate that is not one line, or that breaks
// the 120-character cap, is disqualified from the pick outright
// instead of merely losing points: the gate would refuse it, so
// no score can save it.
function isEligible(c: Candidate): boolean {
  return (
    c.line.length >= 1 &&
    c.line.length <= MAX_CHARS &&
    c.line.trim().length > 0 &&
    !c.line.includes("\n") &&
    !c.line.includes("\r")
  );
}

function score(c: Candidate): number {
  return (
    c.voicemail * 5 + c.specific * 4 + c.voice * 3 + c.spoken * 2 + c.fresh * 1
  );
}

function pickBest(candidates: Candidate[]): string {
  const eligible = candidates.filter(isEligible);
  if (eligible.length === 0) {
    throw new Error("no candidate passes the gate");
  }
  let best = eligible[0];
  let bestScore = score(best);
  for (const c of eligible.slice(1)) {
    const s = score(c);
    if (s > bestScore) {
      best = c;
      bestScore = s;
    }
  }
  return best.line;
}

const GREETING = pickBest(CANDIDATES);

// The gate the sealed scorer applies: UTF-8 text of 1 to 120
// characters, not only whitespace, a single line. Check the text
// before writing it, then read the file back and check what landed.
function assertGateOk(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`greeting is ${text.length} chars, must be 1-120`);
  }
  if (text.trim().length === 0) {
    throw new Error("greeting must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("greeting must be a single line");
  }
}

assertGateOk(GREETING);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, GREETING, "utf8");

const written = readFileSync(`${outDir}/entry.txt`, "utf8");
assertGateOk(written);
if (written !== GREETING) {
  throw new Error("entry.txt does not match the greeting");
}
console.log(`wrote ${written.length} chars to ${outDir}/entry.txt`);
console.log(written);
