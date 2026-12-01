// ローカル開発用 DB（compose.yaml の TiDB）にスキーマを適用する。
// 使い方: pnpm db:migrate
// 接続先は常に mysql://root@127.0.0.1:<LOCAL_DB_PORT>/azki_song_db（LOCAL_DB_PORT の既定は 4000）。
// .env* の DATABASE_URL は使わないので、本番の DB には接続しない。
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const prismaCli = path.join(
  path.dirname(require.resolve("prisma/package.json")),
  "build",
  "index.js",
);

// prisma/local/bootstrap.sql もこの DB 名で作成する。
const DATABASE_NAME = "azki_song_db";
const MAX_ATTEMPTS = 30;
const RETRY_DELAY_MS = 2000;

const runPrisma = (args, databaseUrl, { quiet = false } = {}) => {
  const result = spawnSync(process.execPath, [prismaCli, ...args], {
    // 親プロセスの環境を引き継ぎつつ、接続先だけローカル DB に固定する。
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: quiet ? "pipe" : "inherit",
    encoding: "utf8",
  });
  return {
    ok: result.status === 0,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`,
  };
};

// 起動直後の TiDB に接続できないときだけ再試行する（P1001: Can't reach database server）。
const isConnectionError = (output) =>
  /P1001|Can't reach database server|ECONNREFUSED|ECONNRESET/i.test(output);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const main = async () => {
  const port = process.env.LOCAL_DB_PORT || "4000";
  if (!/^\d+$/.test(port)) {
    console.error("LOCAL_DB_PORT must be a port number.");
    process.exit(1);
  }
  const databaseUrl = `mysql://root@127.0.0.1:${port}/${DATABASE_NAME}`;
  console.log(`Local database: 127.0.0.1:${port}/${DATABASE_NAME}`);

  // DB の作成と、マイグレーション以前から存在するテーブルの作成を行う。
  // TiDB が最初から持つ test DB に接続して実行する（mysql DB は Prisma が拒否する）。
  const bootstrapUrl = `mysql://root@127.0.0.1:${port}/test`;
  const bootstrapFile = path.join("prisma", "local", "bootstrap.sql");
  for (let attempt = 1; ; attempt += 1) {
    const result = runPrisma(
      ["db", "execute", "--file", bootstrapFile],
      bootstrapUrl,
      { quiet: true },
    );
    if (result.ok) break;
    if (!isConnectionError(result.output) || attempt >= MAX_ATTEMPTS) {
      console.error(result.output.trim());
      console.error(
        isConnectionError(result.output)
          ? "Could not connect to the local database. Run `pnpm db:up` and check `docker compose ps`."
          : "Failed to bootstrap the local database.",
      );
      process.exit(1);
    }
    if (attempt === 1) {
      console.log("Waiting for the local database to accept connections...");
    }
    await sleep(RETRY_DELAY_MS);
  }

  if (!runPrisma(["migrate", "deploy"], databaseUrl).ok) {
    process.exit(1);
  }
};

await main();
