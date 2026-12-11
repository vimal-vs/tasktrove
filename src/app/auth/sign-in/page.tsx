import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUserEmail } from "@/src/lib/session";
import Logo from "@/src/components/app/Logo";
import GoogleSignInButton from "@/src/components/GetStartedButton";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: { callbackUrl?: string; error?: string } }) {
    const cb = searchParams.callbackUrl;
    const callbackUrl = cb && cb.startsWith("/") && !cb.startsWith("//") ? cb : "/dashboard";
    if (await getUserEmail()) redirect(callbackUrl);

    return (
        <div className="app-glow flex min-h-screen items-center justify-center px-4">
            <div className="w-full max-w-sm rounded-2xl border shadow-xl shadow-orange-900/5 motion-safe:animate-scale-in border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/60">
                <div className="mb-6 flex justify-center"><Logo /></div>
                <h1 className="text-center text-xl font-semibold">Welcome</h1>
                <p className="mb-6 mt-1 text-center text-sm text-neutral-500">Sign in to continue to your tasks.</p>
                {searchParams.error && (
                    <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-center text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
                        Sign-in failed. Please try again.
                    </p>
                )}
                <GoogleSignInButton callbackUrl={callbackUrl} />
                <p className="mt-6 text-center text-xs text-neutral-500">
                    New here? Signing in creates your free account. By continuing you agree to the{" "}
                    <Link href="/terms" className="underline hover:text-neutral-800 dark:hover:text-neutral-200">Terms</Link> and{" "}
                    <Link href="/privacy" className="underline hover:text-neutral-800 dark:hover:text-neutral-200">Privacy Policy</Link>.
                </p>
            </div>
        </div>
    );
}
