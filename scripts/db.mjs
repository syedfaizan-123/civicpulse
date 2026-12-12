import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";

const pg = new EmbeddedPostgres({
  databaseDir: ".pgdata",
  user: "postgres",
  password: "postgres",
  port: 55433,
  persistent: true,
  autoRehydrateSymlinks: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: (message) => {
    if (/ready to accept connections|shut down|FATAL/.test(message)) console.log(message);
  },
});

// initdb only runs on an empty data directory, so skip it on later starts.
if (!existsSync(".pgdata")) {
  console.log("Initialising local Postgres cluster...");
  await pg.initialise();
}

await pg.start();

try {
  await pg.createDatabase("civicpulse");
  console.log("Created database civicpulse");
} catch {
  console.log("Database civicpulse already exists");
}

console.log("PostgreSQL ready on postgresql://postgres:postgres@localhost:55433/civicpulse");
console.log("Press Ctrl+C to stop.");

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  await pg.stop().catch(() => {});
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

await new Promise(() => {});
