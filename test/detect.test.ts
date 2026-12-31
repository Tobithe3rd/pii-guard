// All values are fake: published test card numbers and made-up digits. Keys are
// assembled at runtime so secret scanners don't mistake them for real ones.
import assert from "node:assert/strict";
import { test } from "node:test";
import { detect, summarize } from "../src/detect.ts";

/** Matches as "type:value", which also checks the positions. */
const found = (text: string) =>
  detect(text).map((m) => `${m.type}:${text.slice(m.start, m.end)}`);

function matches(name: string, cases: Record<string, string[]>) {
  test(name, () => {
    for (const [text, expected] of Object.entries(cases)) {
      assert.deepEqual(found(text), expected, text);
    }
  });
}

matches("emails", {
  "Write to ada.test+work@example.com.": ["email:ada.test+work@example.com"],
  "<a@example.co.uk>, B_2@EXAMPLE.ORG": ["email:a@example.co.uk", "email:B_2@EXAMPLE.ORG"],
  "08031234567@example.com": ["email:08031234567@example.com"],
});

matches("Nigerian phone numbers", {
  "08031234567": ["phone:08031234567"],
  "0803 123 4567 or 0903-123-4567": ["phone:0803 123 4567", "phone:0903-123-4567"],
  "0803\u00a0123\u00a04567": ["phone:0803\u00a0123\u00a04567"],
  "+2348031234567": ["phone:+2348031234567"],
  "+234 803 123 4567": ["phone:+234 803 123 4567"],
  "+234-803-123-4567": ["phone:+234-803-123-4567"],
  "+234 (0) 803 123 4567": ["phone:+234 (0) 803 123 4567"],
  "Ada-07011234567, 2348121234567": ["phone:07011234567", "phone:2348121234567"],
});

matches("cards", {
  "4111111111111111": ["card:4111111111111111"],
  "5555-5555-5555-4444": ["card:5555-5555-5555-4444"],
  "3782 822463 10005": ["card:3782 822463 10005"],
  "5060666666666666666": ["card:5060666666666666666"],
  "5060 6666 6666 6666 666": ["card:5060 6666 6666 6666 666"],
  "4111 1111 1111 1111 123 12/30": ["card:4111 1111 1111 1111"],
  "1234 4111 1111 1111 1111": ["card:4111 1111 1111 1111"],
});

matches("BVN and NIN, only when labelled", {
  "BVN: 22212345678": ["bvn:22212345678"],
  "my bvn number is 22212345678": ["bvn:22212345678"],
  "BVN no. 22212345678": ["bvn:22212345678"],
  "BVN\n22212345678": ["bvn:22212345678"],
  "Bank Verification Number (BVN): 22212345678": ["bvn:22212345678"],
  "NIN 1234 567 8901": ["nin:1234 567 8901"],
  "National Identification Number: 12345678901": ["nin:12345678901"],
  "12345678901 is my NIN, 22212345678 is my BVN": ["nin:12345678901", "bvn:22212345678"],
  "12345678901 (NIN)": ["nin:12345678901"],
  "BVN 22212345678 NIN 12345678901": ["bvn:22212345678", "nin:12345678901"],
  "BVN: 22212345678, NIN: 12345678901": ["bvn:22212345678", "nin:12345678901"],
  "08031234567 NIN: 12345678901": ["phone:08031234567", "nin:12345678901"],
  "Send your BVN and phone 08031234567": ["phone:08031234567"],
});

test("API keys", () => {
  const x = "a1B2".repeat(12);
  const keys = [
    "sk-ant-api03-" + x,
    "sk-proj-" + x,
    "sk_live_" + x,
    "sk_test_" + x,
    "FLWSECK_TEST-" + x,
    "AKIA" + "A1B2".repeat(4),
    "AIza" + x.slice(0, 35),
    "ghp_" + x,
    "github_pat_" + x,
    "glpat-" + x,
    "xoxb-" + x,
    "npm_" + x.slice(0, 36),
    "hf_" + x,
    "SG." + x + "." + x,
  ];
  for (const key of keys) assert.deepEqual(found(`KEY="${key}"`), [`apiKey:${key}`]);
});

test("false positives", () => {
  const clean = [
    "",
    "Order 12345678901 shipped",
    "Order #01234567890",
    "Order number 4111111111111112", // fails Luhn
    "Tracking 9400111899223100001234",
    "Invoice INV-2026-000123, ref 100200300400",
    "Due 2026-12-31, or 31/12/2026 at 23:59",
    "20261231235959 and 1798761599000", // timestamps
    "2026-12-31 08:01:23.456789",
    "0.4111111111111111", // a decimal, not a card
    "NGN 1,250,000.00",
    "12345678901", // no label
    "I have no NIN. My order is 12345678901",
    "NIN and order 12345678901",
    "The meeting is at nine, room 12345678901",
    "080312345678 and 0803123456", // wrong length
    "@ada, foo@bar, react@19.0.0, logo@2x.png",
    "git clone git@github.com:example/repo.git",
    "class='sk-loading-spinner-container-large'",
    "sk-short, AKIA, ghp_example",
  ];
  for (const text of clean) assert.deepEqual(found(text), [], text);
});

test("summary gives the highest level and counts, never values", () => {
  const summary = (text: string) => summarize(detect(text));
  assert.deepEqual(summary("hello"), { level: "none", label: "", list: "" });
  assert.deepEqual(summary("a@example.com 08031234567"), {
    level: "yellow",
    label: "1 email, 1 phone number",
    list: "1 phone number and 1 email",
  });
  assert.deepEqual(summary("4111111111111111 a@example.com b@example.com"), {
    level: "red",
    label: "2 emails, 1 card",
    list: "1 card and 2 emails",
  });
});

test("large pastes stay fast", () => {
  const start = performance.now();
  for (const chunk of ["a", "1", "1 ", "a.", "sk-", "BVN ", "a@b.", "4111 "]) {
    detect(chunk.repeat(100_000 / chunk.length));
  }
  assert.ok(performance.now() - start < 2000);
});
