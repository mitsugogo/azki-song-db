// 本番 DB にマイグレーションを適用する。
// 使い方:
//   pnpm db:migrate:prod           適用状況を表示し、確認のうえ migrate deploy を実行
//   pnpm db:migrate:prod --status  適用状況の表示だけ行う
//   pnpm db:migrate:prod --yes     確認を省略する（CI 用）
// 接続先は DATABASE_URL_PRD（シェル > .env.local > .env の順に探す）。
// DATABASE_URL は使わないので、ローカル DB の設定と取り違えない。
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { parse } from "dotenv";

const require = createRequire(import.meta.url);
const prismaCli = path.join(
  path.dirname(require.resolve("prisma/package.json")),
  "build",
  "index.js",
);

const VARIABLE = "DATABASE_URL_PRD";
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

const args = new Set(process.argv.slice(2));
const statusOnly = args.has("--status");
const assumeYes = args.has("--yes");

const resolveProductionUrl = () => {
  if (process.env[VARIABLE])
    return { value: process.env[VARIABLE], from: "shell" };
  for (const file of [".env.local", ".env"]) {
    if (!existsSync(file)) continue;
    const value = parse(readFileSync(file))[VARIABLE];
    if (value) return { value, from: file };
  }
  return null;
};

const runPrisma = (prismaArgs, databaseUrl) =>
  spawnSync(process.execPath, [prismaCli, ...prismaArgs], {
    // 親プロセスの環境を引き継ぎつつ、接続先だけ本番 DB に固定する。
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: "inherit",
  }).status;

const confirm = async (target) => {
  if (assumeYes) return true;
  if (!process.stdin.isTTY) {
    console.error(
      "Not a terminal. Pass --yes to apply migrations without a prompt.",
    );
    return false;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(
    `Apply pending migrations to ${target}? Type "deploy" to continue: `,
  );
  rl.close();
  return answer.trim() === "deploy";
};

const main = async () => {
  const resolved = resolveProductionUrl();
  if (!resolved) {
    console.error(
      `${VARIABLE} is not set. Set it in the shell, .env.local, or .env.`,
    );
    process.exit(1);
  }
  let url;
  try {
    url = new URL(resolved.value);
  } catch {
    console.error(`${VARIABLE} is not a valid URL.`);
    process.exit(1);
  }
  // 末尾のドット（localhost. など）も同じホストとして扱う。
  if (LOOPBACK_HOSTS.has(url.hostname.toLowerCase().replace(/\.$/, ""))) {
    console.error(
      `${VARIABLE} points to a local host. Use pnpm db:migrate for the local database.`,
    );
    process.exit(1);
  }
  // 接続文字列は表示せず、ホストと DB 名だけを出す。
  const target = `${url.hostname}${url.pathname}`;
  console.log(
    `Production database: ${target} (${VARIABLE} from ${resolved.from})`,
  );

  // 適用待ちがあると migrate status は 0 以外で終わるため、ここでは止めない。
  const statusCode = runPrisma(["migrate", "status"], resolved.value);
  if (statusOnly) process.exit(statusCode ?? 1);

  if (!(await confirm(target))) {
    console.log("Canceled.");
    process.exit(1);
  }
  process.exit(runPrisma(["migrate", "deploy"], resolved.value) ?? 1);
};

await main();
