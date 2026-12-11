import moment from "moment-timezone";

/** Start of "today" in the given IANA timezone, as a UTC Date. */
export function startOfToday(tz: string): Date {
    return moment().tz(tz).startOf("day").toDate();
}

export function startOfDayIn(date: Date, tz: string): Date {
    return moment(date).tz(tz).startOf("day").toDate();
}

export function addDays(date: Date, days: number): Date {
    return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

/** "YYYY-MM-DD" key for a date as seen in the given timezone. */
export function dayKey(date: Date, tz: string): string {
    return moment(date).tz(tz).format("YYYY-MM-DD");
}

/** Hour of day (0-23) right now in the given timezone. */
export function hourIn(tz: string): number {
    return moment().tz(tz).hour();
}

export function isValidTimezone(tz: string): boolean {
    return moment.tz.zone(tz) !== null;
}

export function greeting(tz: string): string {
    const h = hourIn(tz);
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
}

/**
 * Date pickers work in the browser's local time. These convert between a picked calendar day
 * and "midnight of that day in the user's timezone", which is how due dates are stored.
 */
export function fromPickerDate(local: Date, tz: string): Date {
    return moment.tz({ year: local.getFullYear(), month: local.getMonth(), date: local.getDate() }, tz).toDate();
}

export function toPickerDate(date: Date, tz: string): Date {
    const m = moment(date).tz(tz);
    return new Date(m.year(), m.month(), m.date());
}

export type DueState = "overdue" | "today" | "tomorrow" | "soon" | "later";

export function dueState(date: Date, tz: string): DueState {
    const d = moment(date).tz(tz).startOf("day");
    const today = moment().tz(tz).startOf("day");
    const diff = d.diff(today, "days");
    if (diff < 0) return "overdue";
    if (diff === 0) return "today";
    if (diff === 1) return "tomorrow";
    if (diff <= 7) return "soon";
    return "later";
}

export function formatDue(date: Date, tz: string): string {
    const state = dueState(date, tz);
    const m = moment(date).tz(tz);
    if (state === "today") return "Today";
    if (state === "tomorrow") return "Tomorrow";
    if (state === "soon") return m.format("ddd, D MMM");
    return m.year() === moment().tz(tz).year() ? m.format("D MMM") : m.format("D MMM YYYY");
}
