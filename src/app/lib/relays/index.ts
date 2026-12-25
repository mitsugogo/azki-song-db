import type { RelayEvent } from "@/app/types/relay";
import { holoXmasRelay2026 } from "./data/holoXmas2026";

const relayEvents: RelayEvent[] = [holoXmasRelay2026];

export function getRelayEvent(slug: string): RelayEvent | null {
  return relayEvents.find((event) => event.slug === slug) ?? null;
}

export function getRelayEventSlugs(): string[] {
  return relayEvents.map((event) => event.slug);
}
