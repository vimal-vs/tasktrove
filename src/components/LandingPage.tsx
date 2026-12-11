import Link from "next/link";
import {
    BarChartIcon,
    BellIcon,
    CalendarIcon,
    CheckboxIcon,
    DashboardIcon,
    MagnifyingGlassIcon,
} from "@radix-ui/react-icons";
import Logo from "./app/Logo";
import ThemeSwitcher from "./ThemeSwitcher";

const features = [
    { icon: DashboardIcon, title: "Dashboard", body: "Due today, overdue, up next and your streak, all at a glance." },
    { icon: CheckboxIcon, title: "Rich tasks", body: "Priorities, subtasks, tags, notes and links on every task." },
    { icon: BarChartIcon, title: "Analytics", body: "Created vs completed, on-time rate, busiest weekdays and more." },
    { icon: CalendarIcon, title: "Calendar", body: "See your month and drop new tasks straight onto a day." },
    { icon: BellIcon, title: "Daily reminders", body: "One morning email with what's due, in your own timezone." },
    { icon: MagnifyingGlassIcon, title: "Fast everywhere", body: "Search and filters, plus N and Ctrl K keyboard shortcuts." },
];

export default function LandingPage() {
    return (
        <div className="flex min-h-screen flex-col">
            <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
                <Logo />
                <div className="flex items-center gap-2">
                    <ThemeSwitcher />
                    <Link href="/auth/sign-in" className="rounded-md px-3 py-2 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-900">
                        Sign in
                    </Link>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-6 pb-20 pt-12 text-center md:pt-24">
                <span className="mb-6 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300">
                    Free to use
                </span>
                <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
                    Stay on top of every task,{" "}
                    <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">without the stress.</span>
                </h1>
                <p className="mt-5 max-w-xl text-lg text-neutral-600 dark:text-neutral-400">
                    TaskTrove brings your tasks, due dates and reminders together, and shows you how you&apos;re actually doing.
                </p>
                <Link
                    href="/auth/sign-in"
                    className="mt-8 rounded-md bg-gradient-to-r from-red-500 to-orange-500 px-6 py-3 text-base font-semibold text-white shadow-sm hover:opacity-90"
                >
                    Get started
                </Link>

                <div className="mt-20 grid w-full gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
                    {features.map(({ icon: Icon, title, body }) => (
                        <div key={title} className="rounded-lg border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/40">
                            <Icon className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                            <h2 className="mt-3 font-semibold">{title}</h2>
                            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{body}</p>
                        </div>
                    ))}
                </div>
            </main>

            <footer className="border-t border-neutral-200 py-6 text-center text-xs text-neutral-500 dark:border-neutral-800">
                © {new Date().getFullYear()} TaskTrove
            </footer>
        </div>
    );
}
