"use client";

import {
    Bar,
    BarChart,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    TooltipProps,
    XAxis,
    YAxis,
} from "recharts";

/*
 * Chart conventions (see dataviz skill): series colors come from CSS roles (--series-1/2, with
 * selected dark steps in globals.css); thin marks, 4px rounded bar ends, 2px lines, solid hairline
 * grid, recessive axes, a hover tooltip on every chart, and text in text colors, never series colors.
 */

const axisTick = { fill: "var(--chart-axis)", fontSize: 11 };
const grid = <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeWidth={1} />;

function ChartTooltip({ active, payload, label, unit }: TooltipProps<number, string> & { unit?: string }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-xs shadow-md dark:border-neutral-700 dark:bg-neutral-900">
            <div className="mb-1 font-medium text-neutral-900 dark:text-neutral-100">{label}</div>
            {payload.map((p) => (
                <div key={String(p.dataKey)} className="flex items-center gap-2 text-neutral-700 dark:text-neutral-300">
                    <span className="h-2 w-2 rounded-full" style={{ background: p.color }} aria-hidden />
                    <span className="flex-1">{p.name}</span>
                    <span className="font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
                        {p.value}
                        {unit}
                    </span>
                </div>
            ))}
        </div>
    );
}

export function Legend({ items }: { items: { label: string; color: string; value?: string | number }[] }) {
    return (
        <div className="mb-2 flex flex-wrap gap-4 text-xs text-neutral-600 dark:text-neutral-400">
            {items.map((i) => (
                <span key={i.label} className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: i.color }} aria-hidden />
                    {i.label}
                    {i.value !== undefined && <span className="font-medium tabular-nums text-neutral-900 dark:text-neutral-100">{i.value}</span>}
                </span>
            ))}
        </div>
    );
}

/** One series of daily counts as thin bars. */
export function DailyBars({
    data,
    dataKey,
    name,
    height = 140,
}: {
    data: { label: string; [k: string]: string | number }[];
    dataKey: string;
    name: string;
    height?: number;
}) {
    return (
        <div style={{ height }} role="img" aria-label={`${name} per day`}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -24 }} barCategoryGap={2}>
                    {grid}
                    <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
                    <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} width={48} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--chart-grid)", opacity: 0.5 }} />
                    <Bar dataKey={dataKey} name={name} fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={18} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

/** Created vs completed per day. Two series on one shared count axis. */
export function CreatedVsCompleted({ data }: { data: { label: string; created: number; completed: number }[] }) {
    const totals = data.reduce((a, d) => ({ created: a.created + d.created, completed: a.completed + d.completed }), { created: 0, completed: 0 });
    return (
        <div>
            <Legend
                items={[
                    { label: "Completed", color: "var(--series-1)", value: totals.completed },
                    { label: "Created", color: "var(--series-2)", value: totals.created },
                ]}
            />
            <div className="h-64" role="img" aria-label="Tasks created and completed per day">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                        {grid}
                        <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={32} />
                        <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} width={48} />
                        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--chart-axis)", strokeWidth: 1 }} />
                        <Line
                            type="monotone"
                            dataKey="completed"
                            name="Completed"
                            stroke="var(--series-1)"
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--chart-surface)" }}
                        />
                        <Line
                            type="monotone"
                            dataKey="created"
                            name="Created"
                            stroke="var(--series-2)"
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--chart-surface)" }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

/** Horizontal bars for a nominal breakdown. One series, so one color for every bar. */
export function CategoryBars({
    data,
    dataKey,
    categoryKey,
    name,
    unit,
    domainMax,
}: {
    data: Record<string, string | number>[];
    dataKey: string;
    categoryKey: string;
    name: string;
    unit?: string;
    domainMax?: number;
}) {
    const height = Math.max(120, data.length * 32 + 24);
    return (
        <div style={{ height }} role="img" aria-label={name}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barCategoryGap={8}>
                    <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
                    <XAxis type="number" allowDecimals={false} domain={[0, domainMax ?? "auto"]} tick={axisTick} tickLine={false} axisLine={false} unit={unit} />
                    <YAxis type="category" dataKey={categoryKey} tick={{ ...axisTick, fill: "var(--chart-text)" }} tickLine={false} axisLine={false} width={96} />
                    <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ fill: "var(--chart-grid)", opacity: 0.5 }} />
                    <Bar dataKey={dataKey} name={name} fill="var(--series-1)" radius={[0, 4, 4, 0]} maxBarSize={16} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

/** Open vs done per priority, as grouped bars on one axis. */
export function PriorityBars({ data }: { data: { priority: string; open: number; done: number }[] }) {
    return (
        <div>
            <Legend items={[{ label: "Done", color: "var(--series-1)" }, { label: "Open", color: "var(--series-2)" }]} />
            <div className="h-48" role="img" aria-label="Open and completed tasks by priority">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -24 }} barGap={2} barCategoryGap="30%">
                        {grid}
                        <XAxis dataKey="priority" tick={{ ...axisTick, fill: "var(--chart-text)" }} tickLine={false} axisLine={false} />
                        <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} width={48} />
                        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--chart-grid)", opacity: 0.5 }} />
                        <Bar dataKey="done" name="Done" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={28} />
                        <Bar dataKey="open" name="Open" fill="var(--series-2)" radius={[4, 4, 0, 0]} maxBarSize={28} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
