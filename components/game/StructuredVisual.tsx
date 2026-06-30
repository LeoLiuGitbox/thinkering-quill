"use client";

import React from "react";

type TableVisual = {
  type: "data_table";
  title?: string;
  columns: string[];
  rows: Array<Array<string | number>>;
};

type BarChartVisual = {
  type: "bar_chart";
  title?: string;
  unit?: string;
  data: Array<{ label: string; value: number }>;
};

type TimelineVisual = {
  type: "timeline";
  title?: string;
  events: Array<{ label: string; detail: string }>;
};

type OpinionGridVisual = {
  type: "opinion_grid";
  title?: string;
  opinions: Array<{ speaker: string; position: string; concern?: string }>;
};

export type StructuredVisualData =
  | TableVisual
  | BarChartVisual
  | TimelineVisual
  | OpinionGridVisual;

type Props = {
  data?: unknown;
  className?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function parseVisual(data: unknown): StructuredVisualData | null {
  if (!isRecord(data) || typeof data.type !== "string") return null;

  if (data.type === "data_table" && Array.isArray(data.columns) && Array.isArray(data.rows)) {
    return {
      type: "data_table",
      title: text(data.title),
      columns: data.columns.map(text).filter(Boolean),
      rows: data.rows
        .filter(Array.isArray)
        .map((row) => row.map(text)),
    };
  }

  if (data.type === "bar_chart" && Array.isArray(data.data)) {
    return {
      type: "bar_chart",
      title: text(data.title),
      unit: text(data.unit),
      data: data.data
        .filter(isRecord)
        .map((item) => ({ label: text(item.label), value: Number(item.value) }))
        .filter((item) => item.label && Number.isFinite(item.value)),
    };
  }

  if (data.type === "timeline" && Array.isArray(data.events)) {
    return {
      type: "timeline",
      title: text(data.title),
      events: data.events
        .filter(isRecord)
        .map((item) => ({ label: text(item.label), detail: text(item.detail) }))
        .filter((item) => item.label || item.detail),
    };
  }

  if (data.type === "opinion_grid" && Array.isArray(data.opinions)) {
    return {
      type: "opinion_grid",
      title: text(data.title),
      opinions: data.opinions
        .filter(isRecord)
        .map((item) => ({
          speaker: text(item.speaker),
          position: text(item.position),
          concern: text(item.concern),
        }))
        .filter((item) => item.speaker && item.position),
    };
  }

  return null;
}

function VisualTitle({ title }: { title?: string }) {
  if (!title) return null;
  return (
    <h3 className="mb-3 text-base font-bold" style={{ color: "#1A2545" }}>
      {title}
    </h3>
  );
}

export default function StructuredVisual({ data, className }: Props) {
  const visual = parseVisual(data);
  if (!visual) return null;

  if (visual.type === "data_table") {
    return (
      <section className={className} aria-label={visual.title || "Data table"}>
        <VisualTitle title={visual.title} />
        <div className="overflow-x-auto rounded-md border" style={{ borderColor: "rgba(26,37,69,0.18)" }}>
          <table className="w-full border-collapse text-sm" style={{ color: "#1A2545" }}>
            <thead>
              <tr style={{ background: "rgba(26,37,69,0.08)" }}>
                {visual.columns.map((column) => (
                  <th key={column} className="border px-3 py-2 text-left font-semibold" style={{ borderColor: "rgba(26,37,69,0.18)" }}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visual.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {visual.columns.map((_, columnIndex) => (
                    <td key={`${rowIndex}-${columnIndex}`} className="border px-3 py-2" style={{ borderColor: "rgba(26,37,69,0.14)" }}>
                      {row[columnIndex] ?? ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  if (visual.type === "bar_chart") {
    const maxValue = Math.max(1, ...visual.data.map((item) => item.value));
    return (
      <section className={className} aria-label={visual.title || "Bar chart"}>
        <VisualTitle title={visual.title} />
        <div className="space-y-3">
          {visual.data.map((item) => (
            <div key={item.label}>
              <div className="mb-1 flex justify-between gap-4 text-sm" style={{ color: "#1A2545" }}>
                <span>{item.label}</span>
                <strong>{item.value}{visual.unit ? ` ${visual.unit}` : ""}</strong>
              </div>
              <div className="h-4 overflow-hidden rounded-sm" style={{ background: "rgba(26,37,69,0.12)" }}>
                <div
                  className="h-full rounded-sm"
                  style={{
                    width: `${Math.max(8, (item.value / maxValue) * 100)}%`,
                    background: "#2E7890",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (visual.type === "timeline") {
    return (
      <section className={className} aria-label={visual.title || "Timeline"}>
        <VisualTitle title={visual.title} />
        <ol className="space-y-3 border-l pl-4" style={{ borderColor: "rgba(46,120,144,0.45)" }}>
          {visual.events.map((event, index) => (
            <li key={`${event.label}-${index}`} className="relative">
              <span className="absolute -left-[1.35rem] top-1 h-3 w-3 rounded-full" style={{ background: "#2E7890" }} />
              <p className="text-sm font-bold" style={{ color: "#1A2545" }}>{event.label}</p>
              <p className="text-sm leading-6" style={{ color: "rgba(26,37,69,0.82)" }}>{event.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section className={className} aria-label={visual.title || "Opinion grid"}>
      <VisualTitle title={visual.title} />
      <div className="grid gap-3 md:grid-cols-2">
        {visual.opinions.map((opinion) => (
          <article key={opinion.speaker} className="rounded-md border p-3" style={{ borderColor: "rgba(26,37,69,0.16)", background: "rgba(255,255,255,0.36)" }}>
            <p className="text-sm font-bold" style={{ color: "#1A2545" }}>{opinion.speaker}</p>
            <p className="mt-1 text-sm leading-6" style={{ color: "rgba(26,37,69,0.86)" }}>{opinion.position}</p>
            {opinion.concern && (
              <p className="mt-2 text-xs uppercase" style={{ color: "#2E7890", letterSpacing: "0.08em" }}>
                {opinion.concern}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
