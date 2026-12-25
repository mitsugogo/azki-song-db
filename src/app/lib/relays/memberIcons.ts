import type { ChannelEntry } from "@/app/types/api/yt/channels";

/** 「フワワ・アビスガード」と「フワワアビスガード」のような表記ゆれをそろえる。 */
export function normalizeMemberName(name: string): string {
  return name.replace(/[・･\s　]/gu, "").trim();
}

/** channels シートの行から、タレント名・アーティスト名 → アイコンURL の対応を作る。 */
export function buildMemberIconMap(
  channels: ChannelEntry[],
): Map<string, string> {
  const map = new Map<string, string>();
  for (const channel of channels) {
    if (!channel.iconUrl) continue;
    for (const name of [channel.talentName, channel.artistName]) {
      const key = normalizeMemberName(name ?? "");
      if (key && !map.has(key)) map.set(key, channel.iconUrl);
    }
  }
  return map;
}

export function findMemberIcon(
  map: Map<string, string>,
  member: string | undefined,
): string {
  if (!member) return "";
  return map.get(normalizeMemberName(member)) ?? "";
}
