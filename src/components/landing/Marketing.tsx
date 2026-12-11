import Link from "next/link";
import { ReactNode } from "react";
import Logo from "../app/Logo";
import ThemeSwitcher from "../ThemeSwitcher";

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || null;

export function MarketingNav() {
    return (
        <header className="sticky top-0 z-40 border-b border-transparent bg-white/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 dark:bg-neutral-950/60">
            <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
                <Logo />
                <nav className="hidden items-center gap-1 text-sm text-neutral-600 dark:text-neutral-400 md:flex">
                    {[
                        ["Features", "/#features"],
                        ["Integrations", "/#integrations"],
                        ["Pricing", "/#pricing"],
                        ["FAQ", "/#faq"],
                    ].map(([label, href]) => (
                        <Link key={href} href={href} className="rounded-md px-3 py-2 transition-colors hover:text-neutral-900 dark:hover:text-white">
                            {label}
                        </Link>
                    ))}
                </nav>
                <div className="flex items-center gap-2">
                    <ThemeSwitcher />
                    <Link href="/auth/sign-in" className="hidden rounded-md px-3 py-2 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-900 sm:block">
                        Sign in
                    </Link>
                    <Link
                        href="/auth/sign-in"
                        className="rounded-md bg-gradient-to-r from-orange-500 to-red-500 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:shadow-glow hover:brightness-110"
                    >
                        Get started free
                    </Link>
                </div>
            </div>
        </header>
    );
}

export function MarketingFooter() {
    return (
        <footer className="border-t border-neutral-200 dark:border-neutral-800">
            <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-10 text-sm sm:grid-cols-[2fr_1fr_1fr]">
                <div>
                    <Logo />
                    <p className="mt-2 max-w-xs text-neutral-500">All your tasks in one place. Free to use.</p>
                </div>
                <div className="grid content-start gap-2">
                    <span className="font-semibold">Product</span>
                    <Link href="/#features" className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white">Features</Link>
                    <Link href="/#integrations" className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white">Integrations</Link>
                    <Link href="/#pricing" className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white">Pricing</Link>
                </div>
                <div className="grid content-start gap-2">
                    <span className="font-semibold">Legal</span>
                    <Link href="/privacy" className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white">Privacy</Link>
                    <Link href="/terms" className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white">Terms</Link>
                    {CONTACT_EMAIL && (
                        <a href={`mailto:${CONTACT_EMAIL}`} className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white">Contact</a>
                    )}
                </div>
            </div>
            <div className="border-t border-neutral-200 py-5 text-center text-xs text-neutral-500 dark:border-neutral-800">
                © {new Date().getFullYear()} TaskTrove
            </div>
        </footer>
    );
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col">
            <MarketingNav />
            <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
                <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                <p className="mt-2 text-sm text-neutral-500">Last updated {updated}</p>
                <div className="mt-8 grid gap-6 text-[15px] leading-7 text-neutral-700 dark:text-neutral-300 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-neutral-900 dark:[&_h2]:text-white [&_li]:ml-5 [&_li]:list-disc [&_a]:font-medium [&_a]:text-orange-600 [&_a]:underline dark:[&_a]:text-orange-400">
                    {children}
                </div>
            </main>
            <MarketingFooter />
        </div>
    );
}
