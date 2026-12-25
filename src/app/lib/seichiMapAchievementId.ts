const SEICHI_MAP_ACHIEVEMENT_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;

/** バッジの ID の形式か（URL の `?badge=` や API のパスで受け取る値の確認に使う） */
export const isSeichiMapAchievementId = (value: unknown): value is string =>
  typeof value === "string" && SEICHI_MAP_ACHIEVEMENT_ID_PATTERN.test(value);
