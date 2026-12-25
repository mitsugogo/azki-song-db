import "server-only";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

export const createContentEtag = (body: string) =>
  `"${createHash("sha256").update(body).digest("base64url")}"`;

/**
 * Returns JSON with an ETag computed from the body. `Last-Modified` changes
 * whenever the CDN regenerates a response, even when the data is the same; a
 * content ETag lets the CDN keep answering browsers' revalidations with 304
 * across those regenerations.
 */
export function jsonWithEtag(data: unknown, init: ResponseInit = {}) {
  const body = JSON.stringify(data);
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  headers.set("ETag", createContentEtag(body));
  return new NextResponse(body, { ...init, headers });
}
