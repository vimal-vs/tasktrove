import Link from "next/link";
import {
    BarChartIcon,
    BellIcon,
    CalendarIcon,
    CheckIcon,
    CheckboxIcon,
    DashboardIcon,
    LightningBoltIcon,
    LockClosedIcon,
    MixIcon,
    UpdateIcon,
} from "@radix-ui/react-icons";
import { PROVIDERS } from "../lib/integrations/providers";
import { MarketingFooter, MarketingNav } from "./landing/Marketing";

const features = [
    { icon: MixIcon, title: "One inbox for every app", body: "Google Tasks, Microsoft To Do and Notion flow into one list, with a badge showing where each task came from." },
    { icon: DashboardIcon, title: "A dashboard that tells you what's next", body: "Due today, overdue, up next, your streak and a progress ring for the day." },
    { icon: CheckboxIcon, title: "Rich tasks", body: "Priorities, subtasks, tags, notes and links, on your own tasks and imported ones." },
    { icon: CalendarIcon, title: "Calendar", body: "Every due date from every app on one month view. Drop new tasks straight onto a day." },
    { icon: BarChartIcon, title: "Analytics", body: "Created vs completed, on-time rate, busiest weekdays and completion by project." },
    { icon: BellIcon, title: "One morning email", body: "A single digest of what's due today across all your apps, in your timezone." },
    { icon: LightningBoltIcon, title: "Fast", body: "Search everything, press N for a new task and Ctrl K to jump anywhere." },
    { icon: LockClosedIcon, title: "Two-way and private", body: "Tick off or edit a task here and it updates in the app it came from. Tokens are encrypted, and you can export or disconnect any time." },
];

const steps = [
    { title: "Sign in with Google", body: "One click. No password to remember, no credit card." },
    { title: "Connect your apps", body: "Pick Google Tasks, Microsoft To Do or Notion. Your lists arrive in seconds." },
    { title: "Plan from one place", body: "See everything due, add your own tasks and track how you're doing." },
];

const faqs = [
    { q: "Is it really free?", a: "Yes. Every feature, every integration, no credit card and no trial clock." },
    { q: "Will TaskTrove change anything in my other apps?", a: "Only what you change yourself. When you edit, complete, add or delete a synced task in TaskTrove, the same change is made in Google Tasks, Microsoft To Do or Notion. TaskTrove never changes anything on its own." },
    { q: "How often does it sync?", a: "Every 15 minutes while you're using TaskTrove, once a day in the background, and whenever you press Sync now." },
    { q: "What happens to my data if I disconnect?", a: "You choose: keep the imported tasks as regular TaskTrove tasks, or remove them. You can export everything as CSV or JSON from Settings at any time." },
    { q: "Which apps are next?", a: "Todoist, GitHub Issues and a calendar feed you can subscribe to from Google Calendar, Outlook or Apple Calendar." },
];

function HeroPreview() {
    const rows = [
        { t: "Send Q4 report to finance", src: "To Do", cls: "bg-blue-50 text-blue-800 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-900", due: "Today", hot: true },
        { t: "Review launch checklist", src: "Notion", cls: "bg-neutral-100 text-neutral-800 ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-neutral-700", due: "Today", hot: true },
        { t: "Book dentist appointment", src: "Google", cls: "bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-900", due: "Tomorrow" },
        { t: "Plan weekend trip", src: null, cls: "", due: "Sat", done: true },
    ];
    return (
        <div className="relative mx-auto mt-14 w-full max-w-3xl motion-safe:animate-fade-up" style={{ animationDelay: "200ms" }}>
            <div className="absolute -inset-x-10 -inset-y-8 -z-10 rounded-[3rem] bg-gradient-to-r from-orange-400/25 via-red-400/20 to-amber-300/25 blur-3xl dark:from-orange-500/15 dark:via-red-500/10 dark:to-amber-400/10" />
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white/90 text-left shadow-2xl shadow-orange-900/10 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/90">
                <div className="flex items-center gap-1.5 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-3 text-xs text-neutral-500">TaskTrove · Today</span>
                </div>
                <div className="grid gap-4 p-5 sm:grid-cols-[auto_1fr]">
                    <div className="flex items-center gap-4 sm:flex-col sm:justify-center sm:border-r sm:border-neutral-200 sm:pr-6 dark:sm:border-neutral-800">
                        <div className="relative h-20 w-20">
                            <svg viewBox="0 0 80 80" className="-rotate-90" aria-hidden>
                                <defs>
                                    <linearGradient id="hero-ring" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#fb923c" />
                                        <stop offset="100%" stopColor="#ef4444" />
                                    </linearGradient>
                                </defs>
                                <circle cx="40" cy="40" r="34" fill="none" strokeWidth="8" className="stroke-neutral-200 dark:stroke-neutral-800" />
                                <circle cx="40" cy="40" r="34" fill="none" strokeWidth="8" stroke="url(#hero-ring)" strokeLinecap="round" strokeDasharray="213.6" strokeDashoffset="53.4" />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold">75%</span>
                        </div>
                        <div className="text-sm">
                            <div className="font-semibold">3 of 4 done</div>
                            <div className="text-neutral-500">🔥 12-day streak</div>
                        </div>
                    </div>
                    <ul className="grid gap-1">
                        {rows.map((r) => (
                            <li key={r.t} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-orange-50/60 dark:hover:bg-neutral-800/50">
                                <span
                                    className={
                                        r.done
                                            ? "flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-white"
                                            : "h-[18px] w-[18px] rounded-full border border-neutral-400 dark:border-neutral-600"
                                    }
                                >
                                    {r.done && <CheckIcon className="h-3.5 w-3.5" />}
                                </span>
                                <span className={`flex-1 text-sm font-medium ${r.done ? "text-neutral-400 line-through decoration-orange-500/70" : ""}`}>{r.t}</span>
                                {r.src && <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${r.cls}`}>{r.src}</span>}
                                <span className={`w-16 text-right text-xs ${r.hot ? "font-medium text-orange-600 dark:text-orange-400" : "text-neutral-500"}`}>{r.due}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default function LandingPage() {
    const live = PROVIDERS.filter((p) => p.status === "available");
    const soon = PROVIDERS.filter((p) => p.status === "soon");

    return (
        <div className="flex min-h-screen flex-col">
            <MarketingNav />

            <main className="flex-1">
                <section className="app-glow relative overflow-hidden">
                    <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-6 pb-20 pt-14 text-center md:pt-24">
                        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700 motion-safe:animate-fade-up dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-orange-500 motion-safe:animate-pulse" />
                            Free forever · No credit card
                        </span>
                        <h1 className="max-w-4xl text-4xl font-bold tracking-tight motion-safe:animate-fade-up sm:text-5xl md:text-7xl" style={{ animationDelay: "60ms" }}>
                            All your tasks.
                            <br />
                            <span className="text-brand">One place.</span>
                        </h1>
                        <p className="mt-6 max-w-2xl text-lg text-neutral-600 motion-safe:animate-fade-up dark:text-neutral-400" style={{ animationDelay: "120ms" }}>
                            TaskTrove pulls in your tasks from Google Tasks, Microsoft To Do and Notion, sits them next to your own, and shows you what to do
                            next. Stop checking four apps to plan one day.
                        </p>
                        <div className="mt-8 flex flex-col items-center gap-3 motion-safe:animate-fade-up sm:flex-row" style={{ animationDelay: "180ms" }}>
                            <Link
                                href="/auth/sign-in"
                                className="rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:shadow-glow hover:brightness-110 active:scale-[0.98]"
                            >
                                Start free with Google
                            </Link>
                            <Link href="#how" className="rounded-lg px-6 py-3 text-base font-medium text-neutral-700 transition hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900">
                                See how it works →
                            </Link>
                        </div>
                        <HeroPreview />

                        <div className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-neutral-500">
                            <span className="text-xs font-medium uppercase tracking-wider">Works with</span>
                            {live.map((p) => (
                                <span key={p.key} className="font-semibold text-neutral-700 dark:text-neutral-300">{p.name}</span>
                            ))}
                            <span>+ more coming</span>
                        </div>
                    </div>
                </section>

                <section id="how" className="scroll-mt-20 border-y border-neutral-200 bg-white/60 dark:border-neutral-800 dark:bg-neutral-900/30">
                    <div className="mx-auto w-full max-w-6xl px-6 py-20">
                        <SectionHeading eyebrow="How it works" title="Set up in under a minute" />
                        <ol className="mt-12 grid gap-6 md:grid-cols-3">
                            {steps.map((s, i) => (
                                <li key={s.title} className="card-lift relative rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-sm font-bold text-white">{i + 1}</span>
                                    <h3 className="mt-4 font-semibold">{s.title}</h3>
                                    <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{s.body}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section id="features" className="scroll-mt-20 mx-auto w-full max-w-6xl px-6 py-20">
                    <SectionHeading eyebrow="Features" title="Everything you need to run your day" sub="Your own tasks and imported ones get the same treatment everywhere." />
                    <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {features.map(({ icon: Icon, title, body }) => (
                            <div key={title} className="card-lift rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400">
                                    <Icon className="h-4 w-4" />
                                </span>
                                <h3 className="mt-4 font-semibold">{title}</h3>
                                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{body}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section id="integrations" className="scroll-mt-20 border-y border-neutral-200 bg-white/60 dark:border-neutral-800 dark:bg-neutral-900/30">
                    <div className="mx-auto w-full max-w-6xl px-6 py-20">
                        <SectionHeading eyebrow="Integrations" title="Bring your tasks with you" sub="Connect once. TaskTrove keeps everything in sync in the background." />
                        <div className="mt-12 grid gap-4 md:grid-cols-3">
                            {live.map((p) => (
                                <div key={p.key} className="card-lift rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-semibold">{p.name}</h3>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                                            <UpdateIcon className="h-3 w-3" /> Live
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{p.description}</p>
                                </div>
                            ))}
                        </div>
                        <p className="mt-6 text-center text-sm text-neutral-500">
                            Coming next: {soon.map((p) => p.name).join(", ")}.
                        </p>
                    </div>
                </section>

                <section id="pricing" className="scroll-mt-20 mx-auto w-full max-w-6xl px-6 py-20">
                    <SectionHeading eyebrow="Pricing" title="Free. Really." sub="No tiers, no trial, no feature gates." />
                    <div className="mx-auto mt-12 max-w-md rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 p-px shadow-xl shadow-orange-500/20">
                        <div className="rounded-[calc(1rem-1px)] bg-white p-8 dark:bg-neutral-950">
                            <div className="flex items-baseline gap-2">
                                <span className="text-5xl font-bold tracking-tight">$0</span>
                                <span className="text-neutral-500">forever</span>
                            </div>
                            <ul className="mt-6 grid gap-3 text-sm">
                                {[
                                    "Unlimited tasks and collections",
                                    "Google Tasks, Microsoft To Do and Notion sync",
                                    "Dashboard, calendar and analytics",
                                    "Daily reminder email",
                                    "CSV and JSON export of all your data",
                                ].map((f) => (
                                    <li key={f} className="flex items-start gap-2">
                                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" /> {f}
                                    </li>
                                ))}
                            </ul>
                            <Link
                                href="/auth/sign-in"
                                className="mt-8 block rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 text-center font-semibold text-white transition hover:shadow-glow hover:brightness-110"
                            >
                                Get started free
                            </Link>
                        </div>
                    </div>
                </section>

                <section id="faq" className="scroll-mt-20 mx-auto w-full max-w-3xl px-6 pb-20">
                    <SectionHeading eyebrow="FAQ" title="Questions, answered" />
                    <div className="mt-10 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
                        {faqs.map((f) => (
                            <details key={f.q} className="group px-5 py-4">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                                    {f.q}
                                    <span className="text-xl leading-none text-neutral-400 transition-transform duration-200 group-open:rotate-45">+</span>
                                </summary>
                                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{f.a}</p>
                            </details>
                        ))}
                    </div>
                </section>

                <section className="mx-auto w-full max-w-6xl px-6 pb-24">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-red-500 to-orange-500 bg-[length:200%_auto] px-8 py-14 text-center text-white motion-safe:animate-gradient-x">
                        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Stop app-hopping. Start finishing.</h2>
                        <p className="mx-auto mt-3 max-w-xl text-white/85">Bring every task into one place in under a minute. Free, forever.</p>
                        <Link href="/auth/sign-in" className="mt-8 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-red-600 shadow-lg transition hover:scale-[1.03]">
                            Get started free
                        </Link>
                    </div>
                </section>
            </main>

            <MarketingFooter />
        </div>
    );
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
    return (
        <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">{eyebrow}</span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
            {sub && <p className="mt-3 text-neutral-600 dark:text-neutral-400">{sub}</p>}
        </div>
    );
}
