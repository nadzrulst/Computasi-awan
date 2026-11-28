"use client";

import { useState } from "react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { MetricsPoint } from "@/types";

interface MetricsChartProps {
  points: MetricsPoint[];
}

const CHART_WIDTH = 1000;
const CHART_TOP = 24;
const CHART_BOTTOM = 196;
const CHART_LEFT = 56;
const CHART_RIGHT = 976;

function buildSmoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0].x},${coords[0].y}`;
  let d = `M ${coords[0].x},${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx},${p0.y} ${cx},${p1.y} ${p1.x},${p1.y}`;
  }
  return d;
}

export function MetricsChart({ points }: MetricsChartProps) {
  const defaultIdx = Math.max(
    0,
    points.findIndex((p) => p.isPeak),
  );
  const [selectedIdx, setSelectedIdx] = useState<number>(defaultIdx);
  const [showBandwidth, setShowBandwidth] = useState(true);
  const [showVisitors, setShowVisitors] = useState(true);

  const safeIdx = Math.min(selectedIdx, Math.max(0, points.length - 1));
  const activePoint = points[safeIdx] ?? points[0];

  const maxBandwidth = Math.max(1.2, ...points.map((p) => p.bandwidthGb * 1.25));
  const maxVisitors = Math.max(1400, ...points.map((p) => p.visitors * 1.15));

  const spanX = CHART_RIGHT - CHART_LEFT;
  const spanY = CHART_BOTTOM - CHART_TOP;

  const bwCoords = points.map((p, idx) => {
    const x =
      points.length > 1 ? CHART_LEFT + (idx / (points.length - 1)) * spanX : CHART_LEFT + spanX / 2;
    const y = CHART_BOTTOM - (p.bandwidthGb / maxBandwidth) * spanY;
    return { x, y };
  });

  const visCoords = points.map((p, idx) => {
    const x =
      points.length > 1 ? CHART_LEFT + (idx / (points.length - 1)) * spanX : CHART_LEFT + spanX / 2;
    const y = CHART_BOTTOM - (p.visitors / maxVisitors) * spanY;
    return { x, y };
  });

  const bwLinePath = buildSmoothPath(bwCoords);
  const bwAreaPath =
    bwCoords.length > 0
      ? `${bwLinePath} L ${bwCoords[bwCoords.length - 1].x},${CHART_BOTTOM} L ${bwCoords[0].x},${CHART_BOTTOM} Z`
      : "";

  const visLinePath = buildSmoothPath(visCoords);
  const visAreaPath =
    visCoords.length > 0
      ? `${visLinePath} L ${visCoords[visCoords.length - 1].x},${CHART_BOTTOM} L ${visCoords[0].x},${CHART_BOTTOM} Z`
      : "";

  const activeX = bwCoords[safeIdx]?.x ?? CHART_LEFT;
  const activeBwY = bwCoords[safeIdx]?.y ?? CHART_BOTTOM;
  const activeVisY = visCoords[safeIdx]?.y ?? CHART_BOTTOM;
  const tooltipLeftPct = Math.min(84, Math.max(16, (activeX / CHART_WIDTH) * 100));

  const yLabels = [1, 0.75, 0.5, 0.25, 0].map((ratio) => ({
    y: CHART_BOTTOM - ratio * spanY,
    label: `${(maxBandwidth * ratio).toFixed(1)} GB`,
  }));

  return (
    <Card className="flex min-h-[340px] flex-col justify-between p-5">
      {/* Header + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Tren Bandwidth &amp; Pengunjung Harian
          </h2>
          <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
            UTC Live
          </span>
        </div>

        <div className="flex items-center gap-5 text-xs text-slate-500 select-none">
          <button
            type="button"
            onClick={() => setShowBandwidth((prev) => !prev)}
            className={cn(
              "flex items-center gap-1.5 transition",
              showBandwidth ? "opacity-100" : "opacity-40",
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="font-medium text-slate-800">Bandwidth (GB)</span>
          </button>
          <button
            type="button"
            onClick={() => setShowVisitors((prev) => !prev)}
            className={cn(
              "flex items-center gap-1.5 transition",
              showVisitors ? "opacity-100" : "opacity-40",
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
            <span className="font-medium text-slate-800">Pengunjung Unik</span>
          </button>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="relative mt-2 h-[220px] w-full">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} 220`}
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
        >
          {/* Horizontal gridlines */}
          {yLabels.map((item, idx) => (
            <g key={item.label}>
              <line
                x1={CHART_LEFT}
                x2={CHART_RIGHT}
                y1={item.y}
                y2={item.y}
                className="stroke-slate-200"
                strokeDasharray={idx === yLabels.length - 1 ? undefined : "3 3"}
                strokeWidth={1}
              />
              <text
                x={CHART_LEFT - 8}
                y={item.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-medium"
              >
                {item.label}
              </text>
            </g>
          ))}

          {/* Area & Line: Bandwidth (Amber) */}
          {showBandwidth && (
            <>
              <path d={bwAreaPath} className="fill-amber-500/15" />
              <path
                d={bwLinePath}
                fill="none"
                className="stroke-amber-500"
                strokeLinecap="round"
                strokeWidth={2.5}
              />
            </>
          )}

          {/* Area & Line: Visitors (Blue) */}
          {showVisitors && (
            <>
              <path d={visAreaPath} className="fill-blue-600/10" />
              <path
                d={visLinePath}
                fill="none"
                className="stroke-blue-600"
                strokeLinecap="round"
                strokeWidth={2.5}
              />
            </>
          )}

          {/* Active vertical guide line */}
          <line
            x1={activeX}
            x2={activeX}
            y1={CHART_TOP}
            y2={CHART_BOTTOM}
            className="stroke-slate-400"
            strokeDasharray="3 3"
            strokeOpacity={0.5}
            strokeWidth={1}
          />

          {/* Interactive hit columns & active dots */}
          {points.map((p, idx) => {
            const x = bwCoords[idx]?.x ?? CHART_LEFT;
            const isSelected = idx === safeIdx;
            return (
              <g
                key={p.dateLabel}
                className="cursor-pointer"
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={() => setSelectedIdx(idx)}
              >
                <rect
                  x={x - 35}
                  y={CHART_TOP}
                  width={70}
                  height={CHART_BOTTOM - CHART_TOP}
                  fill="transparent"
                />
                {isSelected && showBandwidth && (
                  <circle
                    cx={x}
                    cy={activeBwY}
                    r={5}
                    className="fill-amber-500 stroke-white"
                    strokeWidth={2}
                  />
                )}
                {isSelected && showVisitors && (
                  <circle
                    cx={x}
                    cy={activeVisY}
                    r={5}
                    className="fill-blue-600 stroke-white"
                    strokeWidth={2}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Tooltip */}
        {activePoint && (
          <div
            style={{ left: `${tooltipLeftPct}%` }}
            className="pointer-events-none absolute top-2 z-10 flex -translate-x-1/2 flex-col gap-1 rounded-lg bg-slate-900 px-3 py-2 text-[11px] whitespace-nowrap text-white shadow-xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-700 pb-1 font-semibold">
              <span>{activePoint.fullDate}</span>
              {activePoint.isPeak && (
                <span className="font-normal text-blue-300">Puncak Trafik</span>
              )}
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Bandwidth
              </span>
              <span className="font-bold">{Math.round(activePoint.bandwidthGb * 1024)} MB</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                Pengunjung
              </span>
              <span className="font-bold">{activePoint.visitors.toLocaleString("id-ID")}</span>
            </div>
          </div>
        )}
      </div>

      {/* X-Axis Labels */}
      <div className="flex w-full justify-between pt-2 pr-4 pl-12 text-[11px] font-medium text-slate-400 select-none">
        {points.map((p, idx) => (
          <button
            key={p.dateLabel}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={cn(
              "transition hover:text-slate-700",
              idx === safeIdx && "font-semibold text-slate-900",
            )}
          >
            {p.dateLabel}
          </button>
        ))}
      </div>
    </Card>
  );
}
