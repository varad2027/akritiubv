import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PROJECT_DIR = path.resolve(import.meta.dirname, "..");

function loadDotEnvIfPresent() {
  const envPath = path.join(PROJECT_DIR, ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const rawVal = trimmed.slice(eq + 1).trim();
    const unquoted = rawVal.replace(/^"(.*)"$/, "$1");
    if (!(key in process.env)) {
      process.env[key] = unquoted;
    }
  }
}

function rewriteAliases(dir, tmpDir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      rewriteAliases(full, tmpDir);
    } else if (entry.name.endsWith(".ts")) {
      let code = fs.readFileSync(full, "utf8");
      const relToSrc = path
        .relative(path.dirname(full), path.join(tmpDir, "src"))
        .replace(/\\/g, "/");
      code = code.replace(
        /from\s+"@\/([^"]+)"/g,
        (_, p) => `from "${relToSrc}/${p}"`,
      );
      fs.writeFileSync(full, code);
    }
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has("--confirm-dev")) {
    console.error(
      "Refusing to run seed: pass --confirm-dev (or --confirm-dev --reset-public to rollback) targeting Neon dev only.",
    );
    process.exit(1);
  }

  loadDotEnvIfPresent();

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "akriti-seed-public-"));
  let prismaClient;

  try {
    const serverOnlyDir = path.join(tmpDir, "node_modules", "server-only");
    fs.mkdirSync(serverOnlyDir, { recursive: true });
    fs.writeFileSync(path.join(serverOnlyDir, "index.js"), "// cli-only no-op\n");
    fs.writeFileSync(
      path.join(serverOnlyDir, "package.json"),
      JSON.stringify({ name: "server-only", main: "index.js" }),
    );

    for (const subdir of ["src/lib/server", "src/types", "src/data"]) {
      fs.cpSync(path.join(PROJECT_DIR, subdir), path.join(tmpDir, subdir), {
        recursive: true,
      });
    }
    rewriteAliases(path.join(tmpDir, "src"), tmpDir);

    const tsConfigPath = path.join(tmpDir, "tsconfig.seed.json");
    fs.writeFileSync(
      tsConfigPath,
      JSON.stringify(
        {
          compilerOptions: {
            target: "ES2022",
            module: "CommonJS",
            moduleResolution: "Node",
            strict: true,
            esModuleInterop: true,
            skipLibCheck: true,
            rootDir: tmpDir,
            baseUrl: PROJECT_DIR,
            typeRoots: [path.join(PROJECT_DIR, "node_modules/@types")],
            paths: {
              "server-only": [path.join(tmpDir, "node_modules/server-only/index.js")],
              "*": ["node_modules/*"],
            },
            outDir: path.join(tmpDir, "dist"),
          },
          include: [
            path.join(tmpDir, "src/lib/server/**/*.ts"),
          ],
        },
        null,
        2,
      ),
    );

    execSync(
      `"${process.execPath}" "${path.join(PROJECT_DIR, "node_modules/typescript/bin/tsc")}" -p "${tsConfigPath}"`,
      { cwd: PROJECT_DIR, stdio: "inherit" },
    );

    const { createRequire } = await import("node:module");
    const req = createRequire(path.join(PROJECT_DIR, "package.json"));
    const Module = req("node:module");
    process.env.NODE_PATH = `${path.join(tmpDir, "node_modules")}${path.delimiter}${path.join(PROJECT_DIR, "node_modules")}`;
    Module._initPaths();

    const seedModule = req(
      path.join(tmpDir, "dist", "src", "lib", "server", "db", "seed-public.js"),
    );
    const prismaModule = req(
      path.join(tmpDir, "dist", "src", "lib", "server", "prisma.js"),
    );

    prismaClient = prismaModule.getPrismaClient();
    const result = args.has("--reset-public")
      ? await seedModule.resetPublicDevSeedData({ db: prismaClient })
      : await seedModule.seedPublicDevData({ db: prismaClient });

    console.log(JSON.stringify(result, null, 2));
  } finally {
    if (prismaClient) {
      await prismaClient.$disconnect().catch(() => {});
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : "Public dev seed failed.");
  process.exit(1);
});
