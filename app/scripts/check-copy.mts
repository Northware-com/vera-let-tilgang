import { answer } from "../src/copy.ts";

const asks = [
  "Hvad koster en varmepumpe?",
  "How much is a new roof?",
  "Hvad er næste skridt?",
  "battery price",
];

let failed = 0;
for (const lang of ["da", "en"] as const) {
  for (const ask of asks) {
    const reply = answer(lang, ask, "Varmepumpe: Hus, Fyr, I år");
    const text = reply.lines.join(" ");
    if (/\d+\s*(kr|dkk|kroner)/i.test(text) || /price is \d+/i.test(text)) {
      console.error("invented price", lang, ask, text);
      failed += 1;
    }
  }
}
if (failed) process.exit(1);
console.log("copy check ok");
