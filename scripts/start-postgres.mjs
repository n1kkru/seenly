import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createConnection } from "node:net";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const root = new URL("../", import.meta.url);
const path = relative => fileURLToPath(new URL(relative, root));

function databaseUrl(file) {
  return process.env.DATABASE_URL || (existsSync(path(file)) && parseEnv(readFileSync(path(file), "utf8")).DATABASE_URL);
}

const webUrl = databaseUrl("apps/web/.env.local");
const dbUrl = databaseUrl("packages/db/.env");
if (!webUrl || !dbUrl || webUrl !== dbUrl) {
  throw new Error("Configure the same DATABASE_URL in apps/web/.env.local and packages/db/.env.");
}

const database = new URL(dbUrl);
const host = database.hostname.replace(/^\[|\]$/g, "");
const port = Number(database.port || 5432);
if (!['localhost', '127.0.0.1', '::1'].includes(host)) {
  throw new Error("pnpm dev requires a local PostgreSQL database.");
}

function isListening() {
  return new Promise(resolve => {
    const socket = createConnection({ host, port });
    socket.setTimeout(1500);
    const done = connected => {
      socket.destroy();
      resolve(connected);
    };
    socket.once("connect", () => done(true));
    socket.once("error", () => done(false));
    socket.once("timeout", () => done(false));
  });
}

if (!await isListening()) {
  const data = path(".seenly-tools/postgres/data/");
  const pgControl = path(".seenly-tools/postgres/node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe");
  const embedded = existsSync(path(".seenly-tools/postgres/data/PG_VERSION"));
  if (embedded && !existsSync(pgControl)) {
    throw new Error("The existing local PostgreSQL cluster requires its pg_ctl executable.");
  }
  if (!embedded && port !== 5432) throw new Error("Docker Compose PostgreSQL uses port 5432.");

  const result = embedded
    ? spawnSync(pgControl, ["-D", data, "-l", path(".seenly-tools/postgres/server.log"), "-o", `-p ${port} -h localhost`, "-w", "start"], { stdio: "inherit" })
    : spawnSync("docker", ["compose", "up", "-d", "--wait", "postgres"], { cwd: path("."), stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0 || !await isListening()) throw new Error("PostgreSQL failed to start.");
}

console.log(`PostgreSQL is listening on ${host}:${port}`);
