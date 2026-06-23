"use client";

import { useState, useRef, useEffect } from "react";
import {
  QrCode,
  CreditCard,
  Edit3,
  MessageCircle,
  Mail,
  CheckCircle,
  Flame,
  Thermometer,
  Snowflake,
  ArrowRight,
  LayoutList,
  Clock,
  RotateCcw,
  Zap,
} from "lucide-react";

type IntentLevel = "hot" | "warm" | "cold";
type ScanMode = "qr" | "card" | "manual";
type Channel = "whatsapp" | "email";
type AppView = "capture" | "pipeline";

interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  intent: IntentLevel;
  interests: string[];
  notes: string;
  capturedAt: Date;
  channel: Channel;
}

const INTEREST_TAGS = [
  "Product Demo",
  "Pricing",
  "Partnership",
  "Enterprise",
  "Integration",
  "Support",
  "Investment",
  "Recruitment",
];

const QUICK_NOTES = [
  "Needs demo ASAP",
  "Budget approved",
  "Comparing vendors",
  "Follow up Q3",
  "Decision maker",
  "Referred by partner",
];

const INTENT = {
  hot: {
    label: "HOT",
    Icon: Flame,
    text: "text-red-500",
    bg: "bg-red-50",
    activeBg: "bg-red-500",
    border: "border-red-200",
    activeBorder: "border-red-500",
    dot: "bg-red-500",
    pill: "bg-red-100 text-red-600",
  },
  warm: {
    label: "WARM",
    Icon: Thermometer,
    text: "text-amber-500",
    bg: "bg-amber-50",
    activeBg: "bg-amber-500",
    border: "border-amber-200",
    activeBorder: "border-amber-500",
    dot: "bg-amber-500",
    pill: "bg-amber-100 text-amber-700",
  },
  cold: {
    label: "COLD",
    Icon: Snowflake,
    text: "text-blue-500",
    bg: "bg-blue-50",
    activeBg: "bg-blue-500",
    border: "border-blue-200",
    activeBorder: "border-blue-500",
    dot: "bg-blue-500",
    pill: "bg-blue-100 text-blue-600",
  },
};

function buildMessage(lead: Lead, channel: Channel): string {
  const first = lead.name.split(" ")[0] || "there";
  const topics =
    lead.interests.length > 0
      ? lead.interests.slice(0, 2).join(" & ")
      : "our solutions";
  if (channel === "whatsapp") {
    const cta =
      lead.intent === "hot"
        ? "Can we get a demo on the calendar this week?"
        : lead.intent === "warm"
          ? "Happy to send over more info — what works for a quick call?"
          : "I will send over some resources and check back in soon.";
    return `Hi ${first}! Great connecting at the event today. Based on your interest in ${topics} — ${cta}\n\n— [Your Name]`;
  }
  return `Hi ${first},\n\nReally enjoyed our conversation at [Event Name] today. I wanted to follow up on ${topics}${lead.notes ? ` — and especially what you mentioned: "${lead.notes}"` : ""}.\n\nWould love to set up a short call. What does your schedule look like this week?\n\nBest,\n[Your Name]`;
}

const SEED_LEADS: Lead[] = [
  {
    id: "1",
    name: "Sarah Chen",
    company: "Nexus Technologies",
    email: "s.chen@nexustech.io",
    phone: "+1 415 555 0182",
    intent: "hot",
    interests: ["Enterprise", "Integration"],
    notes: "CTO, needs demo before Friday",
    capturedAt: new Date(Date.now() - 8 * 60000),
    channel: "whatsapp",
  },
  {
    id: "2",
    name: "Marcus Webb",
    company: "Orbital Systems",
    email: "m.webb@orbital.com",
    phone: "+44 20 7946 0923",
    intent: "warm",
    interests: ["Pricing", "Product Demo"],
    notes: "Comparing 3 vendors",
    capturedAt: new Date(Date.now() - 22 * 60000),
    channel: "email",
  },
  {
    id: "3",
    name: "Priya Nair",
    company: "Fieldwork Analytics",
    email: "priya@fieldwork.ai",
    phone: "+91 98765 43210",
    intent: "cold",
    interests: ["Partnership"],
    notes: "",
    capturedAt: new Date(Date.now() - 41 * 60000),
    channel: "email",
  },
];

function timeAgo(d: Date) {
  const m = Math.floor((Date.now() - d.getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

export default function Page() {
  const [view, setView] = useState<AppView>("capture");
  const [leads, setLeads] = useState<Lead[]>(SEED_LEADS);
  const [scanMode, setScanMode] = useState<ScanMode>("manual");
  const [channel, setChannel] = useState<Channel>("whatsapp");
  const [dispatched, setDispatched] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  // Form
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [intent, setIntent] = useState<IntentLevel>("warm");
  const [interests, setInterests] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  const nameRef = useRef<HTMLInputElement>(null);

  // Session timer
  useEffect(() => {
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const sessionTime = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  const canDispatch = name.trim() && company.trim();

  const reset = () => {
    setName("");
    setCompany("");
    setEmail("");
    setPhone("");
    setIntent("warm");
    setInterests([]);
    setNotes("");
    setDispatched(false);
    setTimeout(() => nameRef.current?.focus(), 50);
  };

  const handleDispatch = () => {
    if (!canDispatch) return;
    const lead: Lead = {
      id: Date.now().toString(),
      name,
      company,
      email,
      phone,
      intent,
      interests,
      notes,
      capturedAt: new Date(),
      channel,
    };
    setLeads((p) => [lead, ...p]);
    setSessionCount((c) => c + 1);
    setDispatched(true);
  };

  const toggleInterest = (tag: string) =>
    setInterests((p) =>
      p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag],
    );

  const addQuickNote = (n: string) =>
    setNotes((p) => (p ? `${p}. ${n}` : n));

  const cfg = INTENT[intent];
  const recentLeads = leads.slice(0, 4);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Header ── */}
      <header className="border-b border-border bg-background px-6 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <Zap size={12} className="text-primary" />
            <span className="text-[11px] font-bold tracking-[0.2em] text-primary uppercase">
              LeadPulse
            </span>
          </div>
          <span className="text-border">│</span>
          <span className="text-[11px] text-muted-foreground tracking-wider">
            TechConnect 2026 · Hall B
          </span>
        </div>

        <div className="flex items-center gap-6">
          {/* Session stats */}
          <div className="flex items-center gap-5 text-[11px] tracking-widest">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Clock size={10} />
              {sessionTime}
            </span>
            <span className="text-muted-foreground">
              SESSION{" "}
              <span className="text-foreground font-bold">{sessionCount}</span>
            </span>
            <span className="text-muted-foreground">
              TOTAL{" "}
              <span className="text-foreground font-bold">{leads.length}</span>
            </span>
            <span className="text-muted-foreground">
              HOT{" "}
              <span className="text-red-500 font-bold">
                {leads.filter((l) => l.intent === "hot").length}
              </span>
            </span>
          </div>

          {/* View toggle */}
          <div className="flex">
            {(
              [
                { v: "capture" as AppView, label: "CAPTURE" },
                { v: "pipeline" as AppView, label: "PIPELINE" },
              ] as const
            ).map(({ v, label }) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-1.5 text-[10px] tracking-[0.15em] border transition-all ${
                  view === v
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/20"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {view === "capture" ? (
        <div className="grid grid-cols-[1fr_420px] min-h-[calc(100vh-49px)]">
          {/* ── Left: Capture + Qualify ── */}
          <div className="border-r border-border flex flex-col">
            {/* Scan mode bar */}
            <div className="border-b border-border px-6 py-3 flex items-center gap-3">
              <span className="text-[9px] tracking-[0.2em] text-muted-foreground mr-1">
                SCAN MODE
              </span>
              {(
                [
                  { mode: "qr" as ScanMode, Icon: QrCode, label: "QR Code" },
                  {
                    mode: "card" as ScanMode,
                    Icon: CreditCard,
                    label: "Business Card",
                  },
                  {
                    mode: "manual" as ScanMode,
                    Icon: Edit3,
                    label: "Manual Entry",
                  },
                ] as const
              ).map(({ mode, Icon, label }) => (
                <button
                  key={mode}
                  onClick={() => setScanMode(mode)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] tracking-wider border transition-all ${
                    scanMode === mode
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                  }`}
                >
                  <Icon size={11} />
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-1">
              {/* Scan viewport */}
              {scanMode !== "manual" && (
                <div className="w-56 border-r border-border p-5 flex flex-col gap-3">
                  <div className="relative border border-dashed border-border aspect-square flex flex-col items-center justify-center gap-2 cursor-pointer group hover:border-primary/40 transition-colors bg-secondary/50">
                    <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-primary/50" />
                    <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-primary/50" />
                    <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-primary/50" />
                    <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-primary/50" />
                    {scanMode === "qr" ? (
                      <QrCode size={36} className="text-muted-foreground" strokeWidth={1} />
                    ) : (
                      <CreditCard size={36} className="text-muted-foreground" strokeWidth={1} />
                    )}
                    <span className="text-[9px] tracking-widest text-muted-foreground text-center px-2">
                      {scanMode === "qr" ? "POINT AT QR" : "SCAN CARD"}
                    </span>
                  </div>
                  <p className="text-[9px] text-muted-foreground leading-relaxed">
                    Fields auto-fill on scan. Review before dispatching.
                  </p>
                </div>
              )}

              {/* Form */}
              <div className="flex-1 p-6 flex flex-col gap-5">
                {/* Contact fields */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      label: "FULL NAME *",
                      val: name,
                      set: setName,
                      ph: "Jane Smith",
                      ref: nameRef,
                      col: "col-span-1",
                    },
                    {
                      label: "COMPANY *",
                      val: company,
                      set: setCompany,
                      ph: "Acme Corp",
                      ref: undefined,
                      col: "col-span-1",
                    },
                    {
                      label: "EMAIL",
                      val: email,
                      set: setEmail,
                      ph: "jane@acme.com",
                      ref: undefined,
                      col: "col-span-1",
                    },
                    {
                      label: "PHONE",
                      val: phone,
                      set: setPhone,
                      ph: "+1 555 000 0000",
                      ref: undefined,
                      col: "col-span-1",
                    },
                  ].map(({ label, val, set, ph, ref, col }) => (
                    <div key={label} className={col}>
                      <label className="block text-[9px] tracking-[0.2em] text-muted-foreground mb-1.5">
                        {label}
                      </label>
                      <input
                        ref={ref}
                        value={val}
                        onChange={(e) => set(e.target.value)}
                        placeholder={ph}
                        className="w-full bg-secondary border border-border px-3 py-2.5 text-[13px] placeholder-muted-foreground/40 focus:outline-none focus:border-primary/50 transition-colors"
                      />
                    </div>
                  ))}
                </div>

                {/* Intent */}
                <div>
                  <label className="block text-[9px] tracking-[0.2em] text-muted-foreground mb-2">
                    INTENT LEVEL
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["hot", "warm", "cold"] as IntentLevel[]).map(
                      (level) => {
                        const c = INTENT[level];
                        const active = intent === level;
                        return (
                          <button
                            key={level}
                            onClick={() => setIntent(level)}
                            className={`flex items-center justify-center gap-2 py-4 border transition-all ${
                              active
                                ? `${c.activeBg} border-transparent text-white`
                                : `border-border ${c.text} hover:${c.bg} hover:${c.border}`
                            }`}
                          >
                            <c.Icon size={16} strokeWidth={active ? 2 : 1.5} />
                            <span className="text-[11px] tracking-[0.15em] font-bold">
                              {c.label}
                            </span>
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                {/* Interests */}
                <div>
                  <label className="block text-[9px] tracking-[0.2em] text-muted-foreground mb-2">
                    INTERESTS
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {INTEREST_TAGS.map((tag) => {
                      const active = interests.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() => toggleInterest(tag)}
                          className={`px-3 py-1 text-[10px] tracking-wide border transition-all ${
                            active
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                          }`}
                        >
                          {active && "✓ "}
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Notes */}
                <div className="flex-1 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] tracking-[0.2em] text-muted-foreground">
                      FIELD NOTES
                    </label>
                    <div className="flex gap-1 flex-wrap justify-end max-w-xs">
                      {QUICK_NOTES.map((n) => (
                        <button
                          key={n}
                          onClick={() => addQuickNote(n)}
                          className="text-[9px] tracking-wide text-muted-foreground hover:text-primary border border-border hover:border-primary/40 px-2 py-0.5 transition-all"
                        >
                          + {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Key context from this conversation..."
                    className="w-full min-h-[80px] bg-secondary border border-border px-3 py-2.5 text-[13px] placeholder-muted-foreground/40 focus:outline-none focus:border-primary/50 resize-none transition-colors leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Recent captures strip */}
            {recentLeads.length > 0 && (
              <div className="border-t border-border px-6 py-3">
                <div className="flex items-center gap-4 overflow-x-auto">
                  <span className="text-[9px] tracking-[0.2em] text-muted-foreground shrink-0">
                    RECENT
                  </span>
                  {recentLeads.map((l) => {
                    const c = INTENT[l.intent];
                    return (
                      <div
                        key={l.id}
                        className="flex items-center gap-2 border border-border px-3 py-1.5 shrink-0 bg-secondary"
                      >
                        <div className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                        <span className="text-[11px] text-foreground">
                          {l.name.split(" ")[0]}
                        </span>
                        <span className="text-[9px] text-muted-foreground">
                          {l.company}
                        </span>
                        <span className="text-[9px] text-muted-foreground/60">
                          {timeAgo(l.capturedAt)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── Right: Dispatch panel ── */}
          <div className="flex flex-col">
            {dispatched ? (
              /* ── Success state ── */
              <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">
                <div className="w-14 h-14 bg-primary/10 border border-primary flex items-center justify-center">
                  <CheckCircle size={28} className="text-primary" />
                </div>

                <div className="text-center">
                  <p className="text-[10px] tracking-[0.2em] text-primary mb-2">
                    DISPATCHED VIA {channel.toUpperCase()}
                  </p>
                  <p className="text-lg font-bold text-foreground">{name}</p>
                  <p className="text-[12px] text-muted-foreground">{company}</p>
                </div>

                {/* Lead summary */}
                <div
                  className={`w-full border p-4 ${INTENT[intent].border} ${INTENT[intent].bg}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className={`w-2 h-2 rounded-full ${INTENT[intent].dot}`}
                    />
                    <span
                      className={`text-[10px] tracking-widest font-bold ${INTENT[intent].text}`}
                    >
                      {INTENT[intent].label} LEAD
                    </span>
                  </div>
                  {interests.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {interests.map((i) => (
                        <span
                          key={i}
                          className={`text-[9px] px-2 py-0.5 tracking-wide ${INTENT[intent].pill}`}
                        >
                          {i}
                        </span>
                      ))}
                    </div>
                  )}
                  {notes && (
                    <p className="text-[11px] text-muted-foreground italic">
                      &ldquo;{notes}&rdquo;
                    </p>
                  )}
                </div>

                {/* Session progress */}
                <div className="w-full border border-border bg-secondary px-4 py-3 text-center">
                  <p className="text-2xl font-bold text-foreground">
                    {sessionCount}
                  </p>
                  <p className="text-[9px] tracking-[0.2em] text-muted-foreground mt-0.5">
                    LEADS THIS SESSION
                  </p>
                </div>

                {/* Next lead CTA */}
                <button
                  onClick={reset}
                  className="w-full flex items-center justify-between px-6 py-4 bg-primary text-primary-foreground hover:bg-primary/90 transition-all group"
                >
                  <span className="text-[11px] tracking-[0.2em] font-bold">
                    NEXT LEAD
                  </span>
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>

                <button
                  onClick={() => setView("pipeline")}
                  className="flex items-center gap-2 text-[10px] tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                >
                  <LayoutList size={11} />
                  VIEW PIPELINE
                </button>
              </div>
            ) : (
              /* ── Dispatch form ── */
              <div className="flex flex-col h-full p-6 gap-5">
                <span className="text-[9px] tracking-[0.2em] text-muted-foreground">
                  DISPATCH
                </span>

                {/* Channel */}
                <div>
                  <label className="block text-[9px] tracking-[0.2em] text-muted-foreground mb-2">
                    SEND VIA
                  </label>
                  <div className="grid grid-cols-2 gap-1">
                    {(
                      [
                        {
                          id: "whatsapp" as Channel,
                          Icon: MessageCircle,
                          label: "WhatsApp",
                        },
                        {
                          id: "email" as Channel,
                          Icon: Mail,
                          label: "Email",
                        },
                      ] as const
                    ).map(({ id, Icon, label }) => (
                      <button
                        key={id}
                        onClick={() => setChannel(id)}
                        className={`flex items-center justify-center gap-2 py-3 border text-[10px] tracking-wider transition-all ${
                          channel === id
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border text-muted-foreground hover:border-foreground/20"
                        }`}
                      >
                        <Icon size={12} />
                        {label.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message preview */}
                <div className="flex-1 flex flex-col gap-1.5">
                  <label className="text-[9px] tracking-[0.2em] text-muted-foreground">
                    MESSAGE PREVIEW
                  </label>
                  <div className="flex-1 bg-secondary border border-border p-4 text-[12px] leading-relaxed text-foreground overflow-y-auto min-h-[160px] whitespace-pre-line">
                    {buildMessage(
                      {
                        id: "draft",
                        name: name || "Lead",
                        company: company || "Company",
                        email,
                        phone,
                        intent,
                        interests,
                        notes,
                        capturedAt: new Date(),
                        channel,
                      },
                      channel,
                    )}
                  </div>
                  <p className="text-[9px] text-muted-foreground/60">
                    Auto-generated · updates as you fill the form
                  </p>
                </div>

                {/* Lead summary */}
                {(name || company) && (
                  <div className={`border p-3 transition-all ${cfg.border} ${cfg.bg}`}>
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                      <span
                        className={`text-[10px] tracking-widest font-bold ${cfg.text}`}
                      >
                        {cfg.label}
                      </span>
                      <span className="text-[12px] text-foreground font-medium ml-1">
                        {name || "\u2014"}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        · {company || "\u2014"}
                      </span>
                    </div>
                    {interests.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {interests.map((i) => (
                          <span key={i} className={`text-[9px] px-1.5 py-0.5 ${cfg.pill}`}>
                            {i}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Dispatch CTA */}
                <div className="flex flex-col gap-2 mt-auto">
                  <button
                    onClick={handleDispatch}
                    disabled={!canDispatch}
                    className={`flex items-center justify-between px-5 py-4 transition-all group ${
                      canDispatch
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
                        : "bg-muted text-muted-foreground cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {channel === "whatsapp" ? (
                        <MessageCircle size={14} />
                      ) : (
                        <Mail size={14} />
                      )}
                      <span className="text-[11px] tracking-[0.2em] font-bold">
                        SEND &amp; SAVE LEAD
                      </span>
                    </div>
                    <ArrowRight
                      size={14}
                      className={
                        canDispatch
                          ? "group-hover:translate-x-1 transition-transform"
                          : ""
                      }
                    />
                  </button>

                  {!canDispatch && (
                    <p className="text-[9px] tracking-wider text-muted-foreground text-center">
                      NAME &amp; COMPANY REQUIRED
                    </p>
                  )}

                  <button
                    onClick={reset}
                    className="flex items-center justify-center gap-1.5 py-2 text-[10px] tracking-wider text-muted-foreground hover:text-foreground border border-border hover:border-foreground/20 transition-all"
                  >
                    <RotateCcw size={10} />
                    CLEAR FORM
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ── Pipeline view ── */
        <div className="p-6 max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-[13px] font-bold tracking-widest uppercase">
                Lead Pipeline
              </h1>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {leads.length} total ·{" "}
                {leads.filter((l) => l.intent === "hot").length} hot ·{" "}
                {sessionCount} this session
              </p>
            </div>
            <button
              onClick={() => setView("capture")}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-[10px] tracking-[0.15em] font-bold hover:bg-primary/90 transition-colors"
            >
              ← BACK TO CAPTURE
            </button>
          </div>

          {/* Intent summary row */}
          <div className="grid grid-cols-3 gap-2 mb-5">
            {(["hot", "warm", "cold"] as IntentLevel[]).map((level) => {
              const c = INTENT[level];
              const count = leads.filter((l) => l.intent === level).length;
              return (
                <div
                  key={level}
                  className={`border p-4 flex items-center justify-between ${c.border} ${c.bg}`}
                >
                  <div className="flex items-center gap-2">
                    <c.Icon size={14} className={c.text} strokeWidth={2} />
                    <span
                      className={`text-[10px] tracking-[0.2em] font-bold ${c.text}`}
                    >
                      {c.label}
                    </span>
                  </div>
                  <span className={`text-2xl font-bold ${c.text}`}>
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Table */}
          <div className="border border-border">
            <div className="grid grid-cols-[180px_160px_1fr_100px_80px_90px_110px] gap-4 px-5 py-2.5 bg-secondary border-b border-border">
              {[
                "NAME",
                "COMPANY",
                "INTERESTS / NOTES",
                "INTENT",
                "VIA",
                "TIME",
                "STATUS",
              ].map((h) => (
                <div
                  key={h}
                  className="text-[9px] tracking-[0.2em] text-muted-foreground"
                >
                  {h}
                </div>
              ))}
            </div>

            {leads.map((lead) => {
              const c = INTENT[lead.intent];
              return (
                <div
                  key={lead.id}
                  className="grid grid-cols-[180px_160px_1fr_100px_80px_90px_110px] gap-4 px-5 py-3.5 border-b border-border last:border-b-0 hover:bg-secondary/60 transition-colors"
                >
                  <div className="text-[13px] font-medium truncate self-center">
                    {lead.name}
                  </div>
                  <div className="text-[12px] text-muted-foreground truncate self-center">
                    {lead.company}
                  </div>
                  <div className="self-center">
                    <div className="flex flex-wrap gap-1 mb-1">
                      {lead.interests.map((i) => (
                        <span
                          key={i}
                          className="text-[9px] tracking-wide border border-border px-1.5 py-0.5 text-muted-foreground"
                        >
                          {i}
                        </span>
                      ))}
                    </div>
                    {lead.notes && (
                      <p className="text-[10px] text-muted-foreground/70 italic truncate max-w-xs">
                        &ldquo;{lead.notes}&rdquo;
                      </p>
                    )}
                  </div>
                  <div
                    className={`flex items-center gap-1.5 text-[10px] font-bold tracking-widest self-center ${c.text}`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                    {c.label}
                  </div>
                  <div className="self-center">
                    {lead.channel === "whatsapp" ? (
                      <MessageCircle size={12} className="text-muted-foreground" />
                    ) : (
                      <Mail size={12} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="text-[10px] text-muted-foreground self-center">
                    {timeAgo(lead.capturedAt)}
                  </div>
                  <div className="self-center">
                    <span className="flex items-center gap-1 text-[10px] tracking-wider text-primary">
                      <CheckCircle size={10} />
                      SENT
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
