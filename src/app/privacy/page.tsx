import type { Metadata } from "next";
import { CONTACT_EMAIL, LegalPage } from "@/src/components/landing/Marketing";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
    return (
        <LegalPage title="Privacy Policy" updated="12 December 2026">
            <p>
                TaskTrove (&quot;we&quot;) is a free task manager that brings your tasks from other apps into one place. This policy explains what we
                collect, why, and the choices you have.
            </p>

            <h2>What we collect</h2>
            <ul>
                <li>
                    <strong>Account details</strong> from Google Sign-In: your name, email address and profile picture.
                </li>
                <li>
                    <strong>Your tasks</strong>: tasks, collections, tags, notes, links and due dates you create in TaskTrove, plus your timezone and
                    reminder preference.
                </li>
                <li>
                    <strong>Tasks from apps you connect</strong>: when you connect Google Tasks, Microsoft To Do or Notion, we read your task lists and
                    tasks (titles, notes, due dates, completion status, subtasks or steps, and links back to the original). For Notion, we only see the
                    pages and databases you choose to share during connection, and of those we import databases that look like task lists.
                </li>
                <li>
                    <strong>Access tokens</strong> for connected apps, stored encrypted, so we can keep syncing in the background.
                </li>
            </ul>

            <h2>How we use it</h2>
            <ul>
                <li>To show your tasks, dashboard, calendar and analytics, and to send the daily reminder email if you have it turned on.</li>
                <li>To keep imported tasks in sync with the app they came from.</li>
            </ul>
            <p>
                We do not sell your data, use it for advertising, or use it to train AI models. TaskTrove only changes something in a connected app when
                you do it yourself: editing, completing, adding or deleting a synced task in TaskTrove makes the same change in its original app. It never
                changes anything on its own, and you can connect an app read-only by declining edit access.
            </p>

            <h2>Google user data</h2>
            <p>
                TaskTrove&apos;s use and transfer of information received from Google APIs adheres to the{" "}
                <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">
                    Google API Services User Data Policy
                </a>
                , including the Limited Use requirements. Google Tasks data is used only to show and sync your tasks inside TaskTrove, is not
                transferred to others except as needed to provide that feature or as required by law, and is never read by humans except with your
                permission, for security purposes or to comply with the law.
            </p>

            <h2>Who processes data for us</h2>
            <p>
                We rely on infrastructure providers to run the service: our hosting provider, our database provider, and our email delivery provider for
                reminder emails. They process data only on our behalf. Google, Microsoft and Notion receive requests from us only when you connect their
                service.
            </p>

            <h2>Your choices</h2>
            <ul>
                <li>Export all your data as CSV or JSON from Settings at any time.</li>
                <li>Disconnect any app from the Integrations page, keeping or removing its imported tasks. You can also revoke access in that app&apos;s own settings.</li>
                <li>Turn reminder emails off in Settings.</li>
                <li>Ask us to delete your account and all its data{CONTACT_EMAIL ? <> by emailing <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></> : ""}.</li>
            </ul>

            <h2>Security and retention</h2>
            <p>
                Data is sent over HTTPS. Access tokens for connected apps are encrypted at rest. We keep your data while your account exists and delete it
                when you ask us to delete your account.
            </p>

            <h2>Changes</h2>
            <p>If we change this policy in a way that matters, we&apos;ll update the date above and let you know in the app.</p>
        </LegalPage>
    );
}
