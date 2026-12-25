import { useEffect, useState, type ReactNode } from "react";
import { NavLink, Route, Routes, useNavigate, useSearchParams } from "react-router-dom";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { answer, copy, type Lang } from "./copy";

const days = [
  { d: "Man", kwh: 24 },
  { d: "Tir", kwh: 31 },
  { d: "Ons", kwh: 22 },
  { d: "Tor", kwh: 28 },
  { d: "Fre", kwh: 35 },
  { d: "Lør", kwh: 26 },
  { d: "Søn", kwh: 20 },
];

const jobs = {
  da: [
    ["12. jan", "Fyr, årligt eftersyn"],
    ["3. feb", "Røgalarm, batteri"],
    ["18. mar", "Tagrender"],
  ],
  en: [
    ["12 Jan", "Boiler, yearly check"],
    ["3 Feb", "Smoke alarm battery"],
    ["18 Mar", "Gutters"],
  ],
};

const people = {
  da: [
    ["VVS eksempel", "Dryppende hane. Ikke en rigtig virksomhed."],
    ["Elektriker eksempel", "Stikkontakt. Ikke en rigtig virksomhed."],
  ],
  en: [
    ["Plumber example", "Dripping tap. Not a real company."],
    ["Electrician example", "Socket. Not a real company."],
  ],
};

function Shell({
  lang,
  setLang,
  children,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  children: ReactNode;
}) {
  const c = copy[lang];
  const [big, setBig] = useState(() => localStorage.getItem("vera-big") === "1");
  const [contrast, setContrast] = useState(() => localStorage.getItem("vera-contrast") === "1");
  return (
    <div className={`mx-auto min-h-screen max-w-3xl px-4 pb-28 pt-4 ${contrast ? "bg-black text-white" : "bg-[#f4f1e8] text-[#14211c]"} ${big ? "text-2xl" : ""}`}>
      <p className="mb-3 rounded-2xl bg-[#fff4df] px-4 py-3 text-base text-[#8a4b12]">{c.banner}</p>
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-4xl">Vera</h1>
          <p className="text-lg text-[#3d5248]">{c.tagline}</p>
        </div>
        <div className="flex gap-2">
          <button
            className="min-h-12 rounded-full border border-[#e2dccf] bg-white px-4 text-[#14211c]"
            onClick={() => {
              const next = !contrast;
              setContrast(next);
              localStorage.setItem("vera-contrast", next ? "1" : "0");
            }}
          >
            {lang === "da" ? "Kontrast" : "Contrast"}
          </button>
          <button
            className="min-h-12 rounded-full border border-[#e2dccf] bg-white px-4 text-[#14211c]"
            onClick={() => {
              const next = !big;
              setBig(next);
              localStorage.setItem("vera-big", next ? "1" : "0");
            }}
          >
            {lang === "da" ? "Større" : "Larger"}
          </button>
          <button
            className="min-h-12 rounded-full border border-[#e2dccf] bg-white px-4"
            onClick={() => setLang(lang === "da" ? "en" : "da")}
          >
            {c.lang}
          </button>
        </div>
      </header>
      {children}
      <nav className="fixed inset-x-0 bottom-0 border-t border-[#e2dccf] bg-[#fffdf8]/95">
        <div className="mx-auto grid max-w-3xl grid-cols-5">
          {c.nav.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex min-h-16 items-center justify-center text-center text-sm font-semibold ${isActive ? "text-[#0f5c3e]" : "text-[#3d5248]"}`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

function Chat({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const nav = useNavigate();
  const [items, setItems] = useState<{ who: "me" | "vera"; text: string; to?: string; action?: string }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("vera-chat") || "[]");
    } catch {
      return [];
    }
  });
  const [text, setText] = useState("");
  const remembered = typeof localStorage !== "undefined" ? localStorage.getItem("vera-project") : null;
  function ask(q: string) {
    if (/start forfra|start over|slet alt|clear all/.test(q.toLowerCase())) {
      localStorage.removeItem("vera-visits");
      localStorage.removeItem("vera-project");
      const cleared = [{
        who: "vera" as const,
        text: lang === "da" ? "Samtalen er slettet på denne telefon. Intet er sendt." : "The chat is deleted on this phone. Nothing was sent.",
      }];
      localStorage.setItem("vera-chat", JSON.stringify(cleared));
      setItems(cleared);
      return;
    }
    if (/besøg|visit|ønske|wish/.test(q.toLowerCase())) {
      let visits: { project: string }[] = [];
      try { visits = JSON.parse(localStorage.getItem("vera-visits") || "[]"); } catch { visits = []; }
      const reply = visits.length
        ? {
            lines: [
              lang === "da" ? `Jeg har ${visits.length} ønske gemt på denne telefon.` : `I have ${visits.length} wish saved on this phone.`,
              visits.map((v) => v.project).join(", "),
              lang === "da" ? "Det er ikke sendt." : "It has not been sent.",
            ],
            to: "/bolig",
            action: lang === "da" ? "Se boligen" : "See the home",
          }
        : {
            lines: lang === "da"
              ? ["Jeg har ikke et gemt ønske om besøg.", "Vælg et projekt først.", "Intet bliver sendt."]
              : ["I do not have a saved visit wish.", "Pick a project first.", "Nothing is sent."],
            to: "/projekter",
            action: lang === "da" ? "Se projekterne" : "See the projects",
          };
      setItems((prev) => {
        const next = [...prev, { who: "me" as const, text: q }, { who: "vera" as const, text: reply.lines.join(" "), to: reply.to, action: reply.action }];
        localStorage.setItem("vera-chat", JSON.stringify(next.slice(-40)));
        return next.slice(-40);
      });
      return;
    }
    const reply = answer(lang, q, remembered);
    setItems((prev) => {
      const next = [
        ...prev,
        { who: "me" as const, text: q },
        { who: "vera" as const, text: reply.lines.join(" "), to: reply.to, action: reply.action },
      ];
      localStorage.setItem("vera-chat", JSON.stringify(next.slice(-40)));
      return next.slice(-40);
    });
  }
  return (
    <section>
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-[#0f5c3e]">{c.weekTitle}</p>
        <p className="mt-1 font-serif text-3xl leading-tight">{c.weekLead}</p>
        {remembered && (
          <button className="mt-3 min-h-14 w-full rounded-2xl bg-[#f7fbf8] px-4 text-left text-lg text-[#0f5c3e]" onClick={() => ask(lang === "da" ? "Hvad er næste skridt?" : "What is the next step?")}>
            {remembered}
          </button>
        )}
        <div className="mt-4 grid gap-2">
          {c.starters.map((q) => (
            <button key={q} className="min-h-14 rounded-2xl bg-[#f7fbf8] px-4 text-left" onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-3">
        {items.map((item, i) => (
          <div
            key={i}
            className={`rounded-2xl px-4 py-3 text-xl leading-snug ${item.who === "me" ? "ml-10 bg-[#0f5c3e] text-white" : "bg-white"}`}
          >
            <p>{item.text}</p>
            {item.who === "vera" && (
              <button
                className="mt-3 min-h-12 rounded-xl border px-4 text-base"
                onClick={() => {
                  window.speechSynthesis.cancel();
                  const utter = new SpeechSynthesisUtterance(item.text);
                  utter.lang = lang === "da" ? "da-DK" : "en-GB";
                  window.speechSynthesis.speak(utter);
                }}
              >
                {lang === "da" ? "Læs op" : "Read aloud"}
              </button>
            )}
            {item.to && item.action && (
              <button className="mt-3 min-h-12 rounded-xl bg-[#0f5c3e] px-4 text-base font-bold text-white" onClick={() => nav(item.to!)}>
                {item.action}
              </button>
            )}
          </div>
        ))}
      </div>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          ask(text.trim());
          setText("");
        }}
      >
        <input
          className="min-h-14 flex-1 rounded-2xl border border-[#e2dccf] bg-white px-4"
          placeholder={c.ask}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="min-h-14 rounded-2xl bg-[#0f5c3e] px-5 font-bold text-white">{c.send}</button>
      </form>
      {items.length > 0 && (
        <button
          className="mt-3 min-h-12 text-[#8a4b12]"
          onClick={() => {
            localStorage.removeItem("vera-chat");
            setItems([]);
          }}
        >
          {lang === "da" ? "Slet samtalen på denne telefon" : "Delete the chat on this phone"}
        </button>
      )}
      <p className="mt-3 text-sm text-[#3d5248]">{c.rules}</p>
      <p className="mt-1 text-sm text-[#8a4b12]">{c.foot}</p>
    </section>
  );
}

function Week({ lang }: { lang: Lang }) {
  const c = copy[lang];
  return (
    <section className="rounded-3xl bg-white p-5">
      <h2 className="font-serif text-3xl">{c.weekTitle}</h2>
      <p className="mt-2 text-xl">{c.weekLead}</p>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={days}>
            <XAxis dataKey="d" />
            <YAxis />
            <Bar dataKey="kwh" fill="#1f8f62" radius={8} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-sm text-[#8a4b12]">{c.foot}</p>
    </section>
  );
}

function Calendar({ lang }: { lang: Lang }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  return (
    <section className="grid gap-3">
      <h2 className="font-serif text-3xl">{copy[lang].calTitle}</h2>
      {jobs[lang].map(([when, what]) => (
        <article key={when} className="rounded-2xl bg-white p-4">
          <p className="text-sm font-bold text-[#0f5c3e]">{when}</p>
          <p className={`text-2xl ${done[when] ? "line-through opacity-50" : ""}`}>{what}</p>
          <button
            className="mt-3 min-h-12 rounded-xl border px-4"
            onClick={() => setDone((prev) => ({ ...prev, [when]: !prev[when] }))}
          >
            {copy[lang].done}
          </button>
        </article>
      ))}
    </section>
  );
}

const projects = {
  da: [
    ["Varmepumpe", "Skift fra fyr, hvis huset egner sig. Kræver et rigtigt tilbud."],
    ["Tag", "Reparation eller nyt tag. Ingen pris her."],
    ["Vinduer", "Tætte vinduer. En håndværker skal se dem."],
    ["Isolering", "Loft eller væg. Ikke et gæt på besparelsen."],
    ["Batteri", "Kun hvis strømmen allerede er forbundet. Ikke et køb."],
  ],
  en: [
    ["Heat pump", "Replace the boiler if the house suits it. Needs a real quote."],
    ["Roof", "Repair or a new roof. No price here."],
    ["Windows", "Draught-proof windows. A tradesperson has to see them."],
    ["Insulation", "Loft or walls. Not a guessed saving."],
    ["Battery", "Only if electricity is already connected. Not a purchase."],
  ],
};

const questions: Record<Lang, Record<string, [string, string[]][]>> = {
  da: {
    Varmepumpe: [
      ["Hvad varmer du med i dag?", ["Fyr", "Fjernvarme", "El"]],
      ["Bor du i hus?", ["Ja, hus", "Nej, lejlighed"]],
      ["Hvornår?", ["I år", "Jeg kigger bare"]],
    ],
    Tag: [
      ["Hvad er der galt?", ["Det drypper", "Det er gammelt", "Jeg ved det ikke"]],
      ["Hvor højt er huset?", ["En etage", "To etager eller mere"]],
      ["Hvornår?", ["I år", "Jeg kigger bare"]],
    ],
    Vinduer: [
      ["Hvad mærker du?", ["Det trækker", "De er i stykker", "Jeg ved det ikke"]],
      ["Hvor mange?", ["Få", "Mange"]],
      ["Hvornår?", ["I år", "Jeg kigger bare"]],
    ],
    Isolering: [
      ["Hvor er det koldt?", ["Loftet", "Væggene", "Jeg ved det ikke"]],
      ["Har du et loft, man kan gå på?", ["Ja", "Nej"]],
      ["Hvornår?", ["I år", "Jeg kigger bare"]],
    ],
    Batteri: [
      ["Har du solceller?", ["Ja", "Nej", "Jeg ved det ikke"]],
      ["Er strømmen forbundet i Vera?", ["Ja", "Nej"]],
      ["Hvornår?", ["I år", "Jeg kigger bare"]],
    ],
  },
  en: {
    "Heat pump": [
      ["What heats the home today?", ["Boiler", "District heat", "Electric"]],
      ["Do you live in a house?", ["Yes, a house", "No, a flat"]],
      ["When?", ["This year", "Just looking"]],
    ],
    Roof: [
      ["What is wrong?", ["It leaks", "It is old", "I do not know"]],
      ["How tall is the house?", ["One storey", "Two or more"]],
      ["When?", ["This year", "Just looking"]],
    ],
    Windows: [
      ["What do you notice?", ["A draught", "They are broken", "I do not know"]],
      ["How many?", ["A few", "Many"]],
      ["When?", ["This year", "Just looking"]],
    ],
    Insulation: [
      ["Where is it cold?", ["The loft", "The walls", "I do not know"]],
      ["Can you walk in the loft?", ["Yes", "No"]],
      ["When?", ["This year", "Just looking"]],
    ],
    Battery: [
      ["Do you have solar panels?", ["Yes", "No", "I do not know"]],
      ["Is electricity connected in Vera?", ["Yes", "No"]],
      ["When?", ["This year", "Just looking"]],
    ],
  },
};

function VisitAsk({ lang, project }: { lang: Lang; project: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="mt-4 grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim() || !phone.trim()) return;
        const visits = JSON.parse(localStorage.getItem("vera-visits") || "[]");
        visits.push({ project, name: name.trim(), phone: phone.trim(), at: new Date().toISOString() });
        localStorage.setItem("vera-visits", JSON.stringify(visits));
        setSaved(true);
      }}
    >
      <p className="text-lg text-[#8a4b12]">
        {lang === "da" ? "Ikke sendt. Dette bliver kun på denne telefon." : "Not sent. This stays on this phone only."}
      </p>
      <input className="min-h-14 rounded-2xl border px-4" placeholder={lang === "da" ? "Dit navn" : "Your name"} value={name} onChange={(e) => setName(e.target.value)} />
      <input className="min-h-14 rounded-2xl border px-4" placeholder={lang === "da" ? "Telefon" : "Phone"} value={phone} onChange={(e) => setPhone(e.target.value)} />
      <button className="min-h-14 rounded-2xl border font-bold" type="submit">
        {saved ? (lang === "da" ? "Gemt her" : "Saved here") : (lang === "da" ? "Gem ønske om besøg" : "Save a visit request")}
      </button>
    </form>
  );
}

function Projects({ lang }: { lang: Lang }) {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const job = params.get("job");
  const [picked, setPicked] = useState<string | null>(job);
  useEffect(() => {
    if (job) {
      setPicked(job);
      setStep(0);
      setAnswers([]);
    }
  }, [job]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const set = questions[lang][picked ?? ""] ?? [];
  const q = set[step];
  if (!picked) {
    return (
      <section className="grid gap-3">
        <h2 className="font-serif text-3xl">{copy[lang].projectTitle}</h2>
        <p className="text-lg text-[#3d5248]">{copy[lang].rules}</p>
        {projects[lang].map(([name, note]) => (
          <button key={name} className="rounded-2xl bg-white p-4 text-left" onClick={() => setPicked(name)}>
            <p className="text-2xl">{name}</p>
            <p className="text-[#3d5248]">{note}</p>
          </button>
        ))}
      </section>
    );
  }
  if (picked && step >= (questions[lang][picked]?.length ?? 0)) {
    const summary = `${picked}: ${answers.join(", ")}`;
    localStorage.setItem("vera-project", summary);
    return (
      <section className="rounded-3xl bg-white p-5">
        <h2 className="font-serif text-3xl">{picked}</h2>
        <p className="mt-3 text-xl">{answers.join(". ")}.</p>
        <p className="mt-3 text-xl">
          {lang === "da"
            ? "N\u00e6ste skridt er et rigtigt bes\u00f8g. Jeg giver ikke en pris, og jeg bestiller ikke noget."
            : "The next step is a real visit. I will not give a price, and I will not order anything."}
        </p>
        <ul className="mt-4 grid gap-2 text-xl">
          {(lang === "da"
            ? ["En person kommer og ser på det.", "Du får et skriftligt tilbud bagefter.", "Vera sætter ikke prisen."]
            : ["A person comes and looks.", "You get a written quote afterwards.", "Vera does not set the price."]
          ).map((line) => (
            <li key={line} className="rounded-2xl bg-[#f7fbf8] p-3">{line}</li>
          ))}
        </ul>
        <VisitAsk lang={lang} project={picked} />
        <button className="mt-4 min-h-14 w-full rounded-2xl bg-[#0f5c3e] font-bold text-white" onClick={() => nav("/hjaelp")}>
          {copy[lang].helpTitle}
        </button>
        <button className="mt-3 min-h-14 w-full rounded-2xl border" onClick={() => { setPicked(null); setStep(0); setAnswers([]); }}>
          {lang === "da" ? "V\u00e6lg et andet projekt" : "Pick another project"}
        </button>
      </section>
    );
  }
  return (
    <section className="rounded-3xl bg-white p-5">
      <p className="text-sm font-bold text-[#0f5c3e]">{picked}</p>
      <h2 className="mt-1 font-serif text-3xl">{q[0]}</h2>
      <div className="mt-4 grid gap-3">
        {q[1].map((choice) => (
          <button
            key={choice}
            className="min-h-14 rounded-2xl bg-[#f7fbf8] text-xl"
            onClick={() => { setAnswers((prev) => [...prev, choice]); setStep((n) => n + 1); }}
          >
            {choice}
          </button>
        ))}
      </div>
    </section>
  );
}

function Help({ lang }: { lang: Lang }) {
  return (
    <section className="grid gap-3">
      <h2 className="font-serif text-3xl">{copy[lang].helpTitle}</h2>
      {people[lang].map(([name, note]) => (
        <article key={name} className="rounded-2xl bg-white p-4">
          <p className="text-2xl">{name}</p>
          <p className="text-[#3d5248]">{note}</p>
        </article>
      ))}
    </section>
  );
}

function Visits({ lang }: { lang: Lang }) {
  let visits: { project: string; name: string }[] = [];
  try {
    visits = JSON.parse(localStorage.getItem("vera-visits") || "[]");
  } catch {
    visits = [];
  }
  if (!visits.length) return null;
  return (
    <div className="mt-4 grid gap-2">
      <p className="font-bold">{lang === "da" ? "Gemte ønsker. Ikke sendt." : "Saved wishes. Not sent."}</p>
      {visits.map((visit, i) => (
        <p key={i} className="rounded-2xl bg-[#f7fbf8] p-3">{visit.project}. {visit.name}</p>
      ))}
    </div>
  );
}

function Home({ lang }: { lang: Lang }) {
  const nav = useNavigate();
  const c = copy[lang];
  const [step, setStep] = useState(0);
  const steps = lang === "da"
    ? ["Din adresse er gemt som eksempel: Østerbro.", "Næste skridt er data fra dit elselskab.", "I demoen forbinder vi ikke noget rigtigt."]
    : ["Your address is saved as an example: Østerbro.", "Next is data from your electricity company.", "This demo does not connect anything real."];
  return (
    <section className="rounded-3xl bg-white p-5">
      <h2 className="font-serif text-3xl">{c.homeTitle}</h2>
      <p className="mt-2 text-xl">{steps[step]}</p>
      <button
        className="mt-4 min-h-14 w-full rounded-2xl bg-[#0f5c3e] font-bold text-white"
        onClick={() => setStep((n) => Math.min(n + 1, steps.length - 1))}
      >
        {c.connect}
      </button>
      <button className="mt-3 min-h-14 w-full rounded-2xl border" onClick={() => nav("/")}>
        {c.tagline}
      </button>
      <Visits lang={lang} />
      <button
        className="mt-4 min-h-14 w-full rounded-2xl border"
        onClick={() => {
          localStorage.removeItem("vera-chat");
          localStorage.removeItem("vera-visits");
          localStorage.removeItem("vera-project");
          nav("/");
        }}
      >
        {lang === "da" ? "Start forfra på denne telefon" : "Start over on this phone"}
      </button>
    </section>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>("da");
  return (
    <Shell lang={lang} setLang={setLang}>
      <Routes>
        <Route path="/" element={<Chat lang={lang} />} />
        <Route path="/uge" element={<Week lang={lang} />} />
        <Route path="/projekter" element={<Projects lang={lang} />} />
        <Route path="/kalender" element={<Calendar lang={lang} />} />
        <Route path="/hjaelp" element={<Help lang={lang} />} />
        <Route path="/bolig" element={<Home lang={lang} />} />
      </Routes>
    </Shell>
  );
}
