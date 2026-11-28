import type { MetricsDomainSnapshot, MetricsRangeKey } from "@/types";

export const METRICS_DOMAINS = ["mygram.my.id", "portal-klien.my.id", "promo2026.net"] as const;

export const METRICS_RANGE_OPTIONS: { value: MetricsRangeKey; label: string }[] = [
  { value: "7d", label: "7 Hari Terakhir" },
  { value: "30d", label: "30 Hari Terakhir" },
  { value: "90d", label: "90 Hari Terakhir" },
];

const BASE_SNAPSHOTS: Record<string, MetricsDomainSnapshot> = {
  "mygram.my.id": {
    domain: "mygram.my.id",
    uniqueVisitors: "24.810",
    visitorsDelta: "+12,4%",
    visitorsPrevNote: "vs. 22.080 periode sebelumnya",
    bandwidthGb: 18.42,
    bandwidthQuotaGb: 100,
    httpRequests: "412.950",
    httpSuccessRate: "99,8% 2xx",
    httpAnomalyNote: "826 4xx • 41 5xx anomali",
    avgResponseMs: 142,
    responseDeltaMs: "-8 ms",
    latencyBreakdown: "TTFB: 48ms • SSL Handshake: 19ms",
    points: [
      { dateLabel: "01 Nov", fullDate: "Sab, 01 Nov", bandwidthGb: 0.14, visitors: 210 },
      { dateLabel: "04 Nov", fullDate: "Sel, 04 Nov", bandwidthGb: 0.28, visitors: 420 },
      { dateLabel: "07 Nov", fullDate: "Jum, 07 Nov", bandwidthGb: 0.45, visitors: 615 },
      { dateLabel: "10 Nov", fullDate: "Sen, 10 Nov", bandwidthGb: 0.41, visitors: 580 },
      { dateLabel: "13 Nov", fullDate: "Kam, 13 Nov", bandwidthGb: 0.68, visitors: 890 },
      {
        dateLabel: "16 Nov",
        fullDate: "Min, 16 Nov",
        bandwidthGb: 0.86,
        visitors: 1240,
        isPeak: true,
      },
      { dateLabel: "19 Nov", fullDate: "Rab, 19 Nov", bandwidthGb: 0.59, visitors: 810 },
      { dateLabel: "22 Nov", fullDate: "Sab, 22 Nov", bandwidthGb: 0.74, visitors: 980 },
      { dateLabel: "24 Nov", fullDate: "Sen, 24 Nov", bandwidthGb: 0.52, visitors: 730 },
    ],
  },
  "portal-klien.my.id": {
    domain: "portal-klien.my.id",
    uniqueVisitors: "11.420",
    visitorsDelta: "+6,8%",
    visitorsPrevNote: "vs. 10.690 periode sebelumnya",
    bandwidthGb: 9.15,
    bandwidthQuotaGb: 100,
    httpRequests: "198.340",
    httpSuccessRate: "99,9% 2xx",
    httpAnomalyNote: "184 4xx • 6 5xx anomali",
    avgResponseMs: 118,
    responseDeltaMs: "-12 ms",
    latencyBreakdown: "TTFB: 39ms • SSL Handshake: 16ms",
    points: [
      { dateLabel: "01 Nov", fullDate: "Sab, 01 Nov", bandwidthGb: 0.1, visitors: 160 },
      { dateLabel: "04 Nov", fullDate: "Sel, 04 Nov", bandwidthGb: 0.22, visitors: 280 },
      { dateLabel: "07 Nov", fullDate: "Jum, 07 Nov", bandwidthGb: 0.31, visitors: 370 },
      { dateLabel: "10 Nov", fullDate: "Sen, 10 Nov", bandwidthGb: 0.36, visitors: 410 },
      { dateLabel: "13 Nov", fullDate: "Kam, 13 Nov", bandwidthGb: 0.48, visitors: 540 },
      {
        dateLabel: "16 Nov",
        fullDate: "Min, 16 Nov",
        bandwidthGb: 0.62,
        visitors: 720,
        isPeak: true,
      },
      { dateLabel: "19 Nov", fullDate: "Rab, 19 Nov", bandwidthGb: 0.44, visitors: 510 },
      { dateLabel: "22 Nov", fullDate: "Sab, 22 Nov", bandwidthGb: 0.49, visitors: 590 },
      { dateLabel: "24 Nov", fullDate: "Sen, 24 Nov", bandwidthGb: 0.38, visitors: 460 },
    ],
  },
  "promo2026.net": {
    domain: "promo2026.net",
    uniqueVisitors: "4.290",
    visitorsDelta: "+24,1%",
    visitorsPrevNote: "vs. 3.455 periode sebelumnya",
    bandwidthGb: 3.12,
    bandwidthQuotaGb: 100,
    httpRequests: "64.120",
    httpSuccessRate: "99,6% 2xx",
    httpAnomalyNote: "212 4xx • 12 5xx anomali",
    avgResponseMs: 156,
    responseDeltaMs: "-4 ms",
    latencyBreakdown: "TTFB: 54ms • SSL Handshake: 21ms",
    points: [
      { dateLabel: "01 Nov", fullDate: "Sab, 01 Nov", bandwidthGb: 0.05, visitors: 70 },
      { dateLabel: "04 Nov", fullDate: "Sel, 04 Nov", bandwidthGb: 0.09, visitors: 120 },
      { dateLabel: "07 Nov", fullDate: "Jum, 07 Nov", bandwidthGb: 0.14, visitors: 185 },
      { dateLabel: "10 Nov", fullDate: "Sen, 10 Nov", bandwidthGb: 0.19, visitors: 240 },
      { dateLabel: "13 Nov", fullDate: "Kam, 13 Nov", bandwidthGb: 0.24, visitors: 310 },
      {
        dateLabel: "16 Nov",
        fullDate: "Min, 16 Nov",
        bandwidthGb: 0.39,
        visitors: 480,
        isPeak: true,
      },
      { dateLabel: "19 Nov", fullDate: "Rab, 19 Nov", bandwidthGb: 0.27, visitors: 350 },
      { dateLabel: "22 Nov", fullDate: "Sab, 22 Nov", bandwidthGb: 0.21, visitors: 270 },
      { dateLabel: "24 Nov", fullDate: "Sen, 24 Nov", bandwidthGb: 0.18, visitors: 225 },
    ],
  },
};

export function getMetricsSnapshot(domain: string, range: MetricsRangeKey): MetricsDomainSnapshot {
  const base = BASE_SNAPSHOTS[domain] ?? BASE_SNAPSHOTS["mygram.my.id"];
  if (range === "7d") {
    return {
      ...base,
      bandwidthGb: Number((base.bandwidthGb * 0.28).toFixed(2)),
      points: base.points.slice(-5),
    };
  }
  if (range === "90d") {
    return {
      ...base,
      bandwidthGb: Number(Math.min(base.bandwidthQuotaGb, base.bandwidthGb * 2.65).toFixed(2)),
    };
  }
  return base;
}

export function buildMetricsCsv(snapshot: MetricsDomainSnapshot): string {
  const header = "Tanggal,Bandwidth (GB),Pengunjung Unik";
  const rows = snapshot.points.map(
    (p) => `${p.fullDate},${p.bandwidthGb.toFixed(2)},${p.visitors}`,
  );
  return [header, ...rows].join("\n");
}
