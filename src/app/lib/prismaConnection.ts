const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

export const isLoopbackHost = (hostname: string) =>
  LOOPBACK_HOSTS.has(hostname.toLowerCase());

/**
 * DATABASE_URL を MariaDB アダプターの接続設定に変換する。
 * ローカル開発用 DB（ループバック）は TLS を使わず、それ以外は TLS を必須にする。
 */
export const buildMariaDbConnectionOptions = (databaseUrl: string) => {
  const url = new URL(databaseUrl);
  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: url.username,
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    ...(isLoopbackHost(url.hostname)
      ? {}
      : { ssl: { minVersion: "TLSv1.2" as const, rejectUnauthorized: true } }),
  };
};
