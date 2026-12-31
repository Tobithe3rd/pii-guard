// Pure detection: text in, types and positions out. No DOM, no logging.

export type PiiType = "email" | "phone" | "card" | "bvn" | "nin" | "apiKey";
export type Level = "none" | "yellow" | "red";

/** `text.slice(start, end)` is the matched value. */
export interface Match {
  type: PiiType;
  start: number;
  end: number;
}

// Display order in the summary.
const TYPES: Record<PiiType, { level: Level; one: string; many: string }> = {
  email: { level: "yellow", one: "email", many: "emails" },
  phone: { level: "yellow", one: "phone number", many: "phone numbers" },
  card: { level: "red", one: "card", many: "cards" },
  bvn: { level: "red", one: "BVN", many: "BVNs" },
  nin: { level: "red", one: "NIN", many: "NINs" },
  apiKey: { level: "red", one: "API key", many: "API keys" },
};

const SEP = "[ \\u00a0-]"; // space, non-breaking space or hyphen

const BVN = "(?<![a-z])(?:bvn|bank verification (?:number|no))(?![a-z])";
const NIN = "(?<![a-z])(?:nin|national (?:identification|identity) (?:number|no))(?![a-z])";
const ID = `(\\d(?:${SEP}?\\d){10})(?!\\d)`;
// Up to 25 characters between label and number, staying in the same clause and
// not crossing a word that says the number is something else.
const GAP =
  "(?:no\\.|(?!\\b(?:bvn|nin|phone|mobile|tel|call|whatsapp|order|ref|account|acct|card)\\b)[^\\d,;.!?]){0,25}";

// "BVN: 222..."
const labelBefore = (label: string) => new RegExp(label + GAP + ID, "dgi");
// "222... is my BVN" or "222... (BVN)", unless the label introduces a later number.
const labelAfter = (label: string) =>
  new RegExp(
    `(?<!\\d)${ID}[ \\t]*(?:is[ \\t]+)?(?:(?:my|his|her|their|the)[ \\t]+)?[(\\[-]?[ \\t]*${label}(?![^\\w,;.\\n]*\\d|\\s*[:=])`,
    "dgi",
  );

const API_KEY = new RegExp(
  "(?<![\\w-])(?:" +
    [
      "sk-(?=[\\w-]*\\d)[\\w-]{20,}", // OpenAI, Anthropic and others
      "[sr]k_(?:live|test)_[A-Za-z0-9]{16,}", // Stripe, Paystack
      "FLWSECK(?:_TEST)?-[\\w-]{10,}", // Flutterwave
      "(?:AKIA|ASIA)[A-Z0-9]{16}(?!\\w)", // AWS
      "AIza[\\w-]{35}", // Google
      "gh[pousr]_\\w{36,}", // GitHub
      "github_pat_\\w{22,}",
      "glpat-[\\w-]{20,}", // GitLab
      "xox[abeoprs]-[\\w-]{10,}", // Slack
      "npm_[A-Za-z0-9]{36}",
      "hf_[A-Za-z0-9]{30,}", // Hugging Face
      "SG\\.[\\w-]{16,}\\.[\\w-]{16,}", // SendGrid
    ].join("|") +
    ")",
  "dg",
);

const cardPattern = (digits: string) => new RegExp(`(?<!\\d|\\d\\.)${digits}(?!\\d)`, "dg");

// Earlier rules win where matches overlap. A capture group, if any, is the value.
const RULES: { type: PiiType; pattern: RegExp; valid?: (value: string) => boolean }[] = [
  { type: "apiKey", pattern: API_KEY },
  { type: "card", pattern: cardPattern("\\d{13,19}"), valid: isCard },
  // 4-4-4-4 is tried before 4-4-4-4-3 so a CVV after the number doesn't hide it.
  { type: "card", pattern: cardPattern(`\\d{4}(?:${SEP}\\d{4}){3}`), valid: isCard },
  { type: "card", pattern: cardPattern(`\\d{4}(?:${SEP}\\d{4}){3}${SEP}\\d{2,3}`), valid: isCard },
  { type: "card", pattern: cardPattern(`\\d{4}${SEP}\\d{6}${SEP}\\d{4,5}`), valid: isCard },
  { type: "bvn", pattern: labelAfter(BVN) },
  { type: "nin", pattern: labelAfter(NIN) },
  { type: "bvn", pattern: labelBefore(BVN) },
  { type: "nin", pattern: labelBefore(NIN) },
  {
    // Not "git@host" remotes or "logo@2x.png" file names.
    type: "email",
    pattern:
      /(?<![\w.%+-])(?!git@)[\w.%+-]+@(?!\dx\.)(?:[a-z0-9-]+\.)+[a-z]{2,}/dgi,
  },
  {
    // Nigerian mobile prefixes only (070/071, 080/081, 090/091), so that other
    // 11-digit numbers starting with 0 aren't flagged.
    type: "phone",
    pattern: new RegExp(
      `(?<!\\w|\\d[.-])(?:\\+?234${SEP}?(?:\\(0\\)${SEP}?|0)?|0)[789][01](?:${SEP}?\\d){8}(?!\\d)`,
      "dg",
    ),
  },
];

// Known issuer prefixes and lengths. One random number in ten passes Luhn, so
// Luhn alone would flag too many order numbers.
const CARD_SHAPE =
  /^(?:4(?:\d{12}|\d{15}|\d{18})|2[2-7]\d{14}|3[47]\d{13}|3[068]\d{12}|35\d{14}|[56]\d{15,18})$/;

function isCard(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  if (!CARD_SHAPE.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1 && (d *= 2) > 9) d -= 9;
    sum += d;
  }
  return sum % 10 === 0;
}

/** Non-overlapping matches, in text order. */
export function detect(text: string): Match[] {
  const found: Match[] = [];
  for (const { type, pattern, valid } of RULES) {
    pattern.lastIndex = 0;
    for (let m; (m = pattern.exec(text)); ) {
      const [start, end] = m.indices![1] ?? m.indices![0]!;
      if (valid && !valid(text.slice(start, end))) {
        // A real card may start inside the rejected digits ("1234 4111 1111 ...").
        pattern.lastIndex = m.index + 1;
        continue;
      }
      if (!found.some((f) => start < f.end && f.start < end)) found.push({ type, start, end });
    }
  }
  return found.sort((a, b) => a.start - b.start);
}

const LIST = new Intl.ListFormat("en", { type: "conjunction" });

/**
 * Highest level, a label such as "2 emails, 1 card", and the same as a list
 * with the most sensitive first: "1 card and 2 emails". Never includes values.
 */
export function summarize(matches: Match[]): { level: Level; label: string; list: string } {
  let level: Level = "none";
  const parts: string[] = [];
  for (const [type, info] of Object.entries(TYPES)) {
    const count = matches.filter((m) => m.type === type).length;
    if (count === 0) continue;
    if (level !== "red") level = info.level;
    parts.push(`${count} ${count === 1 ? info.one : info.many}`);
  }
  return { level, label: parts.join(", "), list: LIST.format([...parts].reverse()) };
}
