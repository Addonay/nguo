import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const rootDir = resolve(import.meta.dirname, "../../..");
const localHome = resolve(rootDir, ".nguo-local");
const backendDir = resolve(import.meta.dirname, "..");
const convexBin = resolve(backendDir, "node_modules/convex/bin/main.js");

mkdirSync(localHome, { recursive: true });

const secretPath = resolve(localHome, "better-auth-secret");
if (!existsSync(secretPath)) {
  writeFileSync(secretPath, randomBytes(32).toString("base64url"), {
    mode: 0o600,
  });
}
const authSecret = readFileSync(secretPath, "utf8").trim();

const convexEnv = {
  ...process.env,
  HOME: localHome,
  CONVEX_AGENT_MODE: "anonymous",
};

function runConvex(args, quiet = false) {
  return execFileSync(process.execPath, [convexBin, ...args], {
    cwd: backendDir,
    env: convexEnv,
    stdio: quiet ? "pipe" : "inherit",
  });
}

async function waitForLocalBackend(timeoutMs = 90_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch("http://127.0.0.1:3210/version");
      if (res.ok) return true;
    } catch {
      // Backend still starting
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function bootstrap() {
  const up = await waitForLocalBackend();
  if (!up) {
    console.error("[backend] Timed out waiting for local Convex backend.");
    return;
  }

  // Wait for initial functions push & configure Better Auth env vars
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      runConvex(["env", "set", "BETTER_AUTH_SECRET", authSecret], true);
      runConvex(["env", "set", "SITE_URL", "http://localhost:5173"], true);
      runConvex(["env", "set", "DASHBOARD_URL", "http://localhost:5174"], true);
      runConvex(["env", "set", "STUDIO_INVITE_CODE", "NGUO-STUDIO"], true);
      runConvex(["run", "seed:run"], true);
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  // Seed default local studio operator via Better Auth email/password (idempotent)
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      const res = await fetch("http://127.0.0.1:3211/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost:5174",
          "x-better-auth-forwarded-host": "localhost:5174",
          "x-better-auth-forwarded-proto": "http",
        },
        body: JSON.stringify({
          email: "studio@nguo.ke",
          password: "nguo-studio-2026",
          name: "Nguo Studio",
        }),
      });
      if (res.ok || res.status === 422 || res.status === 400) {
        runConvex(["run", "store:grantStaff", JSON.stringify({ email: "studio@nguo.ke", role: "admin" })], true);
        console.log("[backend] Local Convex + Better Auth ready (demo studio: studio@nguo.ke / nguo-studio-2026)");
        return;
      }
    } catch {
      // HTTP actions not ready yet
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
}

const child = spawn(process.execPath, [convexBin, "dev", "--typecheck", "disable"], {
  cwd: backendDir,
  env: convexEnv,
  stdio: ["ignore", "inherit", "inherit"],
});

void bootstrap();

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => child.kill(sig));
}
child.on("exit", (code) => {
  process.exitCode = code ?? 0;
});
