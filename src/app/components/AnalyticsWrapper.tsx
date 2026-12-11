"use client";

import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Each Speed Insights report is a CDN request. A quarter of page views is
// enough to follow Web Vitals trends at this site's traffic.
const speedInsightsSampleRate = 0.25;

export function AnalyticsWrapper() {
  return (
    <>
      <Analytics />
      <SpeedInsights sampleRate={speedInsightsSampleRate} />
    </>
  );
}
