import {
    Body,
    Button,
    Container,
    Head,
    Hr,
    Html,
    Img,
    Preview,
    Section,
    Tailwind,
    Text,
} from "@react-email/components";
import * as React from "react";

export interface ReminderItem {
    content: string;
    collection: string;
    priority: "HIGH" | "MEDIUM" | "LOW";
    overdue: boolean;
}

const priorityLabel = { HIGH: "High", MEDIUM: "Medium", LOW: "Low" } as const;

export default function ReminderEmail({
    name,
    items,
    baseUrl,
}: {
    name: string | null;
    items: ReminderItem[];
    baseUrl: string;
}) {
    const dueToday = items.filter((i) => !i.overdue);
    const overdue = items.filter((i) => i.overdue);
    return (
        <Html>
            <Head />
            <Preview>
                {`${dueToday.length} task${dueToday.length === 1 ? "" : "s"} due today${overdue.length ? `, ${overdue.length} overdue` : ""}`}
            </Preview>
            <Tailwind>
                <Body className="bg-gray-100 py-10 font-sans">
                    <Container className="bg-white border border-gray-200 my-10 px-10 py-6 rounded-md">
                        <Img src={`${baseUrl}/logo.png`} width="64" height="64" alt="TaskTrove" className="m-auto" />
                        <Text className="text-xl font-semibold">Hi{name ? ` ${name}` : ""}, here&apos;s your day.</Text>
                        {dueToday.length > 0 && (
                            <Section>
                                <Text className="text-sm font-semibold uppercase text-gray-500 mb-1">Due today</Text>
                                {dueToday.map((i, idx) => (
                                    <Text key={idx} className="text-base my-1">
                                        • <strong>{i.content}</strong> <span className="text-gray-500">({i.collection} · {priorityLabel[i.priority]})</span>
                                    </Text>
                                ))}
                            </Section>
                        )}
                        {overdue.length > 0 && (
                            <Section>
                                <Text className="text-sm font-semibold uppercase text-red-600 mb-1 mt-4">Overdue</Text>
                                {overdue.map((i, idx) => (
                                    <Text key={idx} className="text-base my-1">
                                        • <strong>{i.content}</strong> <span className="text-gray-500">({i.collection})</span>
                                    </Text>
                                ))}
                            </Section>
                        )}
                        <Section className="text-center py-6">
                            <Button href={`${baseUrl}/dashboard`} className="bg-orange-600 rounded-md text-white text-base py-2 px-6">
                                Open TaskTrove
                            </Button>
                        </Section>
                        <Hr className="border-t border-gray-200 my-4" />
                        <Text className="text-xs text-gray-500">
                            You get this because daily reminders are on. Turn them off any time in{" "}
                            <a href={`${baseUrl}/settings`} className="text-gray-500 underline">Settings</a>.
                        </Text>
                    </Container>
                </Body>
            </Tailwind>
        </Html>
    );
}
