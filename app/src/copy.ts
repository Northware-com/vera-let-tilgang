export type Lang = "da" | "en";

export const copy = {
  da: {
    banner: "Demo. Tallene og aftalerne er opdigtede. Ikke den rigtige Vera.",
    lang: "English",
    tagline: "Spørg om dit hjem",
    ask: "Skriv dit spørgsmål",
    send: "Spørg",
    nav: [
      ["/", "Snak"],
      ["/uge", "Uge"],
      ["/kalender", "Kalender"],
      ["/hjaelp", "Hjælp"],
      ["/bolig", "Bolig"],
    ],
    starters: [
      "Hvad har jeg brugt strøm for i denne uge?",
      "Hvornår er strømmen billigst i dag?",
      "Hvornår skal fyret tilses?",
      "Hvem kan hjælpe med en dryppende hane?",
      "Hvordan forbinder jeg min strøm?",
    ],
    weekTitle: "Din uge",
    weekLead: "186 kWh. 11 mindre end ugen før.",
    calTitle: "Det der skal gøres",
    helpTitle: "Hjælp i nærheden",
    homeTitle: "Dit hjem",
    connect: "Forbind strøm",
    more: "Vis mere",
    foot: "Penge-tal er kun strømprisen. Skatter, afgifter og nettarif er ikke med.",
  },
  en: {
    banner: "Demo. Numbers and bookings are made up. Not the real Vera.",
    lang: "Dansk",
    tagline: "Ask about your home",
    ask: "Type your question",
    send: "Ask",
    nav: [
      ["/", "Chat"],
      ["/uge", "Week"],
      ["/kalender", "Calendar"],
      ["/hjaelp", "Help"],
      ["/bolig", "Home"],
    ],
    starters: [
      "What did I use this week?",
      "When is electricity cheapest today?",
      "When is the boiler due?",
      "Who can help with a dripping tap?",
      "How do I connect my electricity?",
    ],
    weekTitle: "Your week",
    weekLead: "186 kWh. 11 less than the week before.",
    calTitle: "What needs doing",
    helpTitle: "Help nearby",
    homeTitle: "Your home",
    connect: "Connect electricity",
    more: "Show more",
    foot: "Money figures are the power price only. Taxes, fees and grid charges are not included.",
  },
} as const;

export function answer(lang: Lang, text: string): string[] {
  const t = text.toLowerCase();
  const da = lang === "da";
  if (/uge|week|brugt|used|kwh/.test(t)) {
    return da
      ? ["Du har brugt 186 kWh i denne uge.", "Det er 11 kWh mindre end ugen før.", "Åbn Uge, hvis du vil se dagene."]
      : ["You used 186 kWh this week.", "That is 11 kWh less than the week before.", "Open Week to see the days."];
  }
  if (/billig|cheap|pris|price/.test(t)) {
    return da
      ? ["Strømmen er billigst i nat mellem 02 og 05.", "Ca. 0,42 kr. per kWh. Kun selve strømprisen.", "Vask i det tidsrum, hvis det passer dig."]
      : ["Electricity is cheapest tonight between 02:00 and 05:00.", "About 0.42 DKK per kWh. The power price only.", "Wash then, if it suits you."];
  }
  if (/fyr|boiler|service|tilses|kalender|due/.test(t)) {
    return da
      ? ["Fyret skal tilses 12. januar.", "Det står i kalenderen. Intet er booket endnu.", "Sig til, hvis du vil have en påmindelse."]
      : ["The boiler is due on 12 January.", "It is on the calendar. Nothing is booked yet.", "Say if you want a reminder."];
  }
  if (/hane|tap|vvs|hjælp|help|hvem/.test(t)) {
    return da
      ? ["En VVS i nærheden kan se på en dryppende hane.", "Det er et eksempel, ikke en rigtig aftale.", "Åbn Hjælp for at se hvem."]
      : ["A nearby plumber can look at a dripping tap.", "That is an example, not a real booking.", "Open Help to see who."];
  }
  if (/forbind|connect|elsel|meter/.test(t)) {
    return da
      ? ["Forbind data fra dit elselskab, så Vera kan læse forbruget.", "Vera ændrer ikke noget. Den læser kun.", "Knappen ligger under Bolig."]
      : ["Connect data from your electricity company so Vera can read your use.", "Vera does not change anything. It only reads.", "The button is under Home."];
  }
  if (/regn|bill/.test(t)) {
    return da
      ? ["Jeg kan ikke se din fulde regning.", "Jeg kan se strømprisen, ikke skatter og afgifter.", "Forbind dit elselskab, så bliver svaret bedre."]
      : ["I cannot see your full bill.", "I can see the power price, not taxes and fees.", "Connect your electricity company for a better answer."];
  }
  return da
    ? ["Jeg kan hjælpe med strøm, fyret, og hvem der kan komme forbi.", "Jeg finder ikke på tal eller aftaler.", "Vælg et stort spørgsmål, eller spørg med dine egne ord."]
    : ["I can help with electricity, the boiler, and who can come by.", "I will not invent numbers or bookings.", "Pick a large question, or ask in your own words."];
}
