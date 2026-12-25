import { useEffect, useState } from "react";

export type BuildInfo = {
  buildDate: string;
  version: string;
};

const unknownBuildInfo: BuildInfo = { buildDate: "N/A", version: "N/A" };

let buildInfoRequest: Promise<BuildInfo> | null = null;

const requestBuildInfo = async (): Promise<BuildInfo> => {
  const response = await fetch("/build-info.json");
  if (!response.ok) {
    throw new Error(`Failed to fetch build info: ${response.status}`);
  }
  const text = await response.text();
  let data: Partial<BuildInfo> = {};
  try {
    data = JSON.parse(text);
  } catch {
    // Treat a malformed file as missing values.
  }
  return {
    buildDate: data.buildDate ?? "N/A",
    version: data.version ?? "N/A",
  };
};

/**
 * Fetches `/build-info.json` once per page session and shares the result
 * between every component that shows the build date or version.
 */
const loadBuildInfo = () => {
  buildInfoRequest ??= requestBuildInfo().catch((error) => {
    buildInfoRequest = null;
    console.warn("Failed to fetch build info:", error);
    if (process.env.NODE_ENV === "development") {
      return { buildDate: new Date().toISOString(), version: "dev" };
    }
    return unknownBuildInfo;
  });
  return buildInfoRequest;
};

export function useBuildInfo(): BuildInfo {
  const [buildInfo, setBuildInfo] = useState(unknownBuildInfo);

  useEffect(() => {
    let active = true;
    void loadBuildInfo().then((info) => {
      if (active) setBuildInfo(info);
    });
    return () => {
      active = false;
    };
  }, []);

  return buildInfo;
}

export function resetBuildInfoForTests() {
  buildInfoRequest = null;
}
