import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, LegalPage } from "@/src/components/landing/Marketing";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
    return (
        <LegalPage title="Terms of Service" updated="12 December 2026">
            <p>By using TaskTrove you agree to these terms. If you don&apos;t agree, please don&apos;t use the service.</p>

            <h2>The service</h2>
            <p>
                TaskTrove is a free task manager that can import tasks from other apps you connect. We may add, change or remove features over time. We
                aim to keep it running smoothly but provide it &quot;as is&quot;, without guarantees of availability or that imported data will always be
                complete or up to date. Always check the original app for anything critical.
            </p>

            <h2>Your account and content</h2>
            <ul>
                <li>You sign in with Google and are responsible for activity on your account.</li>
                <li>You own your tasks and other content. You give us permission to store and process it only to run TaskTrove for you.</li>
                <li>You can export your data or stop using TaskTrove at any time.</li>
            </ul>

            <h2>Connected apps</h2>
            <p>
                When you connect Google Tasks, Microsoft To Do or Notion, you allow TaskTrove to read your tasks from that app. Your use of those apps is
                still governed by their own terms. You can disconnect at any time. How we handle that data is described in our{" "}
                <Link href="/privacy">Privacy Policy</Link>.
            </p>

            <h2>Acceptable use</h2>
            <p>
                Don&apos;t misuse the service: no attempts to break or overload it, access other people&apos;s data, or use it for anything unlawful. We
                may suspend accounts that do.
            </p>

            <h2>Liability</h2>
            <p>
                To the extent the law allows, TaskTrove isn&apos;t liable for indirect or consequential losses, such as missed deadlines, arising from use of
                the service.
            </p>

            <h2>Changes</h2>
            <p>We may update these terms. If changes are significant we&apos;ll let you know in the app; continuing to use TaskTrove means you accept them.</p>

            {CONTACT_EMAIL && (
                <p>
                    Questions? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>
            )}
        </LegalPage>
    );
}
