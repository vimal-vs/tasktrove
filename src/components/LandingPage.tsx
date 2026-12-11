import DemoButton from "./demo/DemoButton";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "@radix-ui/react-icons";
import { PROVIDERS } from "../lib/integrations/providers";
import { MarketingFooter, MarketingNav } from "./landing/Marketing";
import HeroDemo from "./landing/HeroDemo";
import ScrollStory from "./landing/ScrollStory";
import FeatureBento from "./landing/FeatureBento";
import { CountOnView, Reveal, RotatingWord, ScrollProgress } from "./landing/motion";

const faqs = [
    { q: "Is it really free?", a: "Yes. Every feature, every integration, no card, no trial." },
    { q: "Will it change things in my other apps?", a: "Only what you change. Edit, complete, add or delete a synced task here and the same happens there. Nothing on its own." },
    { q: "How often does it sync?", a: "Every 15 minutes while you use it, daily in the background, and whenever you press Sync now." },
    { q: "What if I disconnect?", a: "Keep the imported tasks or remove them, your choice. Export everything as CSV or JSON any time." },
];

const DOT: Record<string, string> = {
    google_tasks: "bg-sky-500",
    microsoft_todo: "bg-blue-600",
    notion: "bg-neutral-500",
    todoist: "bg-red-500",
    github: "bg-neutral-700 dark:bg-neutral-300",
    ical: "bg-emerald-500",
};

function Marquee() {
    const items = PROVIDERS.map((p) => ({ key: p.key, name: p.name, soon: p.status !== "available" }));
    const extras = ["Subtasks", "Due dates", "Priorities", "Notes", "Streaks", "Calendar", "Analytics", "Reminders"];
    const row = (
        <>
            {items.map((p) => (
                <span
                    key={p.key}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
                >
                    <span className={`h-2 w-2 rounded-full ${DOT[p.key] ?? "bg-orange-500"}`} />
                    {p.name}
                    {p.soon ? (
                        <span className="rounded-full bg-neutral-100 px-1.5 text-[10px] font-medium text-neutral-500 dark:bg-neutral-800">soon</span>
                    ) : (
                        <span className="rounded-full bg-emerald-50 px-1.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">live</span>
                    )}
                </span>
            ))}
            {extras.map((e) => (
                <span key={e} className="inline-flex shrink-0 items-center px-2 text-sm font-medium text-neutral-400">
                    {e}
                </span>
            ))}
        </>
    );
    return (
        <div className="group relative overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="flex w-max gap-3 motion-safe:animate-marquee group-hover:[animation-play-state:paused]">
                <div className="flex gap-3">{row}</div>
                <div className="flex gap-3" aria-hidden>
                    {row}
                </div>
            </div>
        </div>
    );
}

export default function LandingPage() {
    const live = PROVIDERS.filter((p) => p.status === "available");

    return (
        <div className="flex min-h-screen flex-col">
            <ScrollProgress />
            <MarketingNav />

            <main className="flex-1 overflow-x-clip">
                <section id="demo" className="app-glow relative">
                    <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-6 pb-16 pt-12 text-center md:pt-20">
                        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700 motion-safe:animate-fade-up dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-orange-500 motion-safe:animate-pulse" />
                            Free forever · Two-way sync
                        </span>
                        <h1 className="max-w-4xl text-5xl font-bold tracking-tight motion-safe:animate-fade-up md:text-7xl" style={{ animationDelay: "60ms" }}>
                            All your tasks.
                            <br />
                            <span className="text-brand">One place.</span>
                        </h1>
                        <p className="mt-6 text-lg text-neutral-600 motion-safe:animate-fade-up dark:text-neutral-400 md:text-xl" style={{ animationDelay: "120ms" }}>
                            Pulls in{" "}
                            <RotatingWord words={live.map((p) => p.name)} className="font-semibold text-neutral-900 dark:text-white" />
                            <br className="sm:hidden" /> and syncs back.
                        </p>
                        <div className="mt-8 flex flex-col items-center gap-3 motion-safe:animate-fade-up sm:flex-row" style={{ animationDelay: "180ms" }}>
                            <Link
                                href="/auth/sign-in"
                                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:shadow-glow hover:brightness-110 active:scale-[0.98]"
                            >
                                Start free with Google
                                <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
                            </Link>
                            <DemoButton className="rounded-xl px-6 py-3 text-base font-medium text-neutral-700 ring-1 ring-inset ring-neutral-200 transition hover:bg-neutral-100 dark:text-neutral-300 dark:ring-neutral-800 dark:hover:bg-neutral-900">
                                Try the live demo
                            </DemoButton>
                        </div>
                        <HeroDemo />
                    </div>
                </section>

                <section id="integrations" className="scroll-mt-20 border-y border-neutral-200/70 py-6 dark:border-neutral-800/70">
                    <Marquee />
                </section>

                <section id="how" className="scroll-mt-20 mx-auto w-full max-w-6xl px-6 py-20 md:py-10">
                    <Reveal className="md:pt-10">
                        <SectionHeading eyebrow="How it works" title="Under a minute to set up" />
                    </Reveal>
                    <div className="mt-10 md:mt-0">
                        <ScrollStory />
                    </div>
                </section>

                <section id="features" className="scroll-mt-20 border-t border-neutral-200/70 bg-white/50 dark:border-neutral-800/70 dark:bg-neutral-900/20">
                    <div className="mx-auto w-full max-w-6xl px-6 py-20">
                        <Reveal>
                            <SectionHeading eyebrow="Features" title="Everything for your day" />
                        </Reveal>
                        <div className="mt-12">
                            <FeatureBento />
                        </div>
                    </div>
                </section>

                <section className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-6 px-6 py-16 text-center md:grid-cols-4">
                    {[
                        { v: 3, label: "apps, live today" },
                        { v: 1, label: "list for all of it" },
                        { v: 15, suffix: " min", label: "between syncs" },
                        { v: 0, prefix: "$", label: "forever" },
                    ].map((s, i) => (
                        <Reveal key={s.label} delay={i * 90}>
                            <div className="text-4xl font-bold tracking-tight md:text-5xl">
                                <span className="text-brand">
                                    <CountOnView value={s.v} prefix={s.prefix} suffix={s.suffix} />
                                </span>
                            </div>
                            <div className="mt-1 text-sm text-neutral-500">{s.label}</div>
                        </Reveal>
                    ))}
                </section>

                <section id="pricing" className="scroll-mt-20 mx-auto w-full max-w-4xl px-6 pb-20">
                    <Reveal>
                        <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-red-500 p-px shadow-xl shadow-orange-500/20">
                            <div className="flex flex-col items-center gap-6 rounded-[calc(1.5rem-1px)] bg-white p-8 text-center dark:bg-neutral-950 md:flex-row md:text-left">
                                <div className="shrink-0">
                                    <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">Pricing</div>
                                    <div className="mt-1 flex items-baseline gap-2">
                                        <span className="text-6xl font-bold tracking-tight">$0</span>
                                        <span className="text-neutral-500">forever</span>
                                    </div>
                                </div>
                                <ul className="flex flex-1 flex-wrap justify-center gap-2 md:justify-start">
                                    {["Unlimited tasks", "All integrations", "Two-way sync", "Calendar & analytics", "Daily email", "Full export"].map((f) => (
                                        <li key={f} className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-sm text-orange-800 dark:bg-orange-950/50 dark:text-orange-200">
                                            <CheckIcon className="h-3.5 w-3.5" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href="/auth/sign-in"
                                    className="shrink-0 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 font-semibold text-white transition hover:shadow-glow hover:brightness-110"
                                >
                                    Get started
                                </Link>
                            </div>
                        </div>
                    </Reveal>
                </section>

                <section id="faq" className="scroll-mt-20 mx-auto w-full max-w-3xl px-6 pb-20">
                    <Reveal>
                        <SectionHeading eyebrow="FAQ" title="Quick answers" />
                    </Reveal>
                    <div className="mt-10 grid gap-2">
                        {faqs.map((f, i) => (
                            <Reveal key={f.q} delay={i * 60}>
                                <details className="group rounded-xl border border-neutral-200 bg-white px-5 py-4 transition-colors open:border-orange-200 dark:border-neutral-800 dark:bg-neutral-900 dark:open:border-orange-900">
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                                        {f.q}
                                        <span className="text-xl leading-none text-neutral-400 transition-transform duration-200 group-open:rotate-45">+</span>
                                    </summary>
                                    <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{f.a}</p>
                                </details>
                            </Reveal>
                        ))}
                    </div>
                </section>

                <section className="mx-auto w-full max-w-6xl px-6 pb-24">
                    <Reveal>
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-red-500 to-orange-500 bg-[length:200%_auto] px-8 py-16 text-center text-white motion-safe:animate-gradient-x">
                            <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Stop app-hopping.</h2>
                            <p className="mx-auto mt-3 max-w-xl text-lg text-white/85">One list. Every app. Free.</p>
                            <Link
                                href="/auth/sign-in"
                                className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-red-600 shadow-lg transition hover:scale-[1.03]"
                            >
                                Get started free
                                <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        </div>
                    </Reveal>
                </section>
            </main>

            <MarketingFooter />
        </div>
    );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
    return (
        <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">{eyebrow}</span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
        </div>
    );
}
