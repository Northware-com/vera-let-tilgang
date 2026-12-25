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
      ["/projekter", "Projekter"],
      ["/kalender", "Kalender"],
      ["/hjaelp", "Hjælp"],
      ["/bolig", "Bolig"],
    ] as const,
    starters: [
      "Hvad har jeg brugt strøm for i denne uge?",
      "Hvornår er strømmen billigst i dag?",
      "Hvornår skal fyret tilses?",
      "Hvem kan hjælpe med en dryppende hane?",
      "Hvilke store projekter kan jeg tage fat på?",
    ],
    weekTitle: "Din uge",
    weekLead: "186 kWh. 11 mindre end ugen før.",
    calTitle: "Det der skal gøres",
    helpTitle: "Hjælp i nærheden",
    projectTitle: "Store projekter",
    homeTitle: "Dit hjem",
    connect: "Forbind strøm",
    done: "Det er klaret",
    foot: "Penge-tal er kun strømprisen. Skatter, afgifter og nettarif er ikke med.",
    rules: "Vera svarer kort. Ét tal, kun hvis det står her. Ingen gættet regning.",
  },
  en: {
    banner: "Demo. Numbers and bookings are made up. Not the real Vera.",
    lang: "Dansk",
    tagline: "Ask about your home",
    ask: "Type your question",
    send: "Ask",
    nav: [
      ["/", "Chat"],
      ["/projekter", "Projects"],
      ["/kalender", "Calendar"],
      ["/hjaelp", "Help"],
      ["/bolig", "Home"],
    ] as const,
    starters: [
      "What did I use this week?",
      "When is electricity cheapest today?",
      "When is the boiler due?",
      "Who can help with a dripping tap?",
      "Which big projects should I look at?",
    ],
    weekTitle: "Your week",
    weekLead: "186 kWh. 11 less than the week before.",
    calTitle: "What needs doing",
    helpTitle: "Help nearby",
    projectTitle: "Big projects",
    homeTitle: "Your home",
    connect: "Connect electricity",
    done: "Mark done",
    foot: "Money figures are the power price only. Taxes, fees and grid charges are not included.",
    rules: "Vera answers short. One number, only if it is on this page. No guessed bill.",
  },
} as const;

export type Reply = { lines: string[]; to?: string; action?: string };

function jobPath(lang: Lang, t: string): string {
  if (lang === "da") {
    if (/tag/.test(t) && !/varmepumpe/.test(t)) return "/projekter?job=Tag";
    if (/vindue/.test(t)) return "/projekter?job=Vinduer";
    if (/isol/.test(t)) return "/projekter?job=Isolering";
    if (/batteri/.test(t)) return "/projekter?job=Batteri";
    if (/varmepumpe/.test(t)) return "/projekter?job=Varmepumpe";
    return "/projekter";
  }
  if (/roof/.test(t)) return "/projekter?job=Roof";
  if (/window/.test(t)) return "/projekter?job=Windows";
  if (/insul/.test(t)) return "/projekter?job=Insulation";
  if (/battery/.test(t)) return "/projekter?job=Battery";
  if (/heat pump/.test(t)) return "/projekter?job=Heat%20pump";
  return "/projekter";
}

export function answer(lang: Lang, text: string, memory?: string | null): Reply {
  const t = text.toLowerCase();
  const da = lang === "da";
  if (memory && /næste|next|mit projekt|my project|hvad nu|what now|husker|remember/.test(t)) {
    return {
      lines: da
        ? [`Jeg husker: ${memory}.`, "Næste skridt er et rigtigt besøg.", "Jeg giver ikke en pris, og jeg bestiller ikke noget."]
        : [`I remember: ${memory}.`, "The next step is a real visit.", "I will not give a price, and I will not order anything."],
      to: "/projekter",
      action: da ? "Se projekterne" : "See the projects",
    };
  }
  if (/uge|week|brugt|used|kwh/.test(t)) {
    return {
      lines: da
        ? ["Du har brugt 186 kWh i denne uge.", "Det er 11 kWh mindre end ugen før.", "Det er et demotal."]
        : ["You used 186 kWh this week.", "That is 11 kWh less than the week before.", "That is a demo number."],
      to: "/uge",
      action: da ? "Se ugen" : "See the week",
    };
  }
  if (/billig|cheap|vask|wash|pris|price/.test(t) && !/varmepumpe|heat pump|tag|roof|vindue|window|isolering|insulation|batteri|battery|projekt|project/.test(t)) {
    return {
      lines: da
        ? ["Strømmen er billigst i nat mellem 02 og 05.", "Ca. 0,42 kr. per kWh. Kun selve strømprisen.", "Vask i det tidsrum, hvis det passer dig."]
        : ["Electricity is cheapest tonight between 02:00 and 05:00.", "About 0.42 DKK per kWh. The power price only.", "Wash then, if it suits you."],
    };
  }
  if (/tagrende|gutter/.test(t)) {
    return {
      lines: da
        ? ["Tagrenderne st\u00e5r til 18. marts.", "Intet er booket. Det er et eksempel.", "Det er ikke et nyt tag."]
        : ["The gutters are due on 18 March.", "Nothing is booked. This is an example.", "This is not a new roof."],
      to: "/kalender",
      action: da ? "\u00c5bn kalenderen" : "Open the calendar",
    };
  }
  if (/varmepumpe|heat pump|tag|roof|vindue|window|isolering|insulation|batteri|battery|projekt|project/.test(t)) {
    return {
      lines: da
        ? ["De store projekter er varmepumpe, tag, vinduer, isolering og batteri.", "Jeg giver ikke en pris. En pris kræver et rigtigt tilbud.", "Intet bliver bestilt her."]
        : ["The big projects are a heat pump, roof, windows, insulation and a battery.", "I will not give a price. A price needs a real quote.", "Nothing is ordered here."],
      to: jobPath(lang, t),
      action: da ? "Start samtalen" : "Start the conversation",
    };
  }
  if (/fyr|boiler|service|tilses|kalender|due|røg|smoke|tagrende|gutter/.test(t)) {
    return {
      lines: da
        ? ["Fyret skal tilses 12. januar.", "Røgalarmen 3. februar. Tagrenderne 18. marts.", "Intet er booket. Det er eksempler."]
        : ["The boiler is due on 12 January.", "The smoke alarm on 3 February. The gutters on 18 March.", "Nothing is booked. These are examples."],
      to: "/kalender",
      action: da ? "Åbn kalenderen" : "Open the calendar",
    };
  }
  if (/hane|tap|vvs|hjælp|help|hvem|elektriker|plumber|stik|socket/.test(t)) {
    return {
      lines: da
        ? ["En VVS kan se på en dryppende hane. En elektriker på en stikkontakt.", "Det er eksempler, ikke rigtige firmaer.", "Ingen aftale bliver lavet her."]
        : ["A plumber can look at a dripping tap. An electrician at a socket.", "These are examples, not real companies.", "No booking is made here."],
      to: "/hjaelp",
      action: da ? "Se hjælp" : "See help",
    };
  }
  if (/forbind|connect|elsel|meter|bolig|adresse|address/.test(t)) {
    return {
      lines: da
        ? ["Forbind data fra dit elselskab, så Vera kan læse forbruget.", "Vera ændrer ikke noget. Den læser kun.", "I demoen sker der ikke et rigtigt login."]
        : ["Connect data from your electricity company so Vera can read your use.", "Vera does not change anything. It only reads.", "This demo does not do a real login."],
      to: "/bolig",
      action: da ? "Gå til boligen" : "Go to the home",
    };
  }
  if (/regn|bill|spare|save|penge|money/.test(t)) {
    return {
      lines: da
        ? ["Jeg kan ikke se din fulde regning.", "Jeg kan se strømprisen, ikke skatter og afgifter.", "Jeg gætter ikke på en besparelse."]
        : ["I cannot see your full bill.", "I can see the power price, not taxes and fees.", "I will not guess a saving."],
      to: "/bolig",
      action: da ? "Forbind strøm" : "Connect electricity",
    };
  }
  return {
    lines: da
      ? ["Jeg kan hjælpe med strøm, fyret, og hvem der kan komme forbi.", "Jeg finder ikke på tal eller aftaler.", "Spørg med dine egne ord, eller tryk på et stort spørgsmål."]
      : ["I can help with electricity, the boiler, and who can come by.", "I will not invent numbers or bookings.", "Ask in your own words, or tap a large question."],
  };
}
