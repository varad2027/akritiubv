import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PROJECT_DIR = path.resolve(import.meta.dirname, "..");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "akriti-auth-tests-"));

function rewriteAliases(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      rewriteAliases(full);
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

try {
  // Provide test-only `server-only` no-op module for Node test execution outside Next.js bundler
  const serverOnlyDir = path.join(tmpDir, "node_modules", "server-only");
  fs.mkdirSync(serverOnlyDir, { recursive: true });
  fs.writeFileSync(path.join(serverOnlyDir, "index.js"), "// test-only no-op\n");
  fs.writeFileSync(
    path.join(serverOnlyDir, "package.json"),
    JSON.stringify({ name: "server-only", main: "index.js" }),
  );

  fs.cpSync(
    path.join(PROJECT_DIR, "src", "lib", "server"),
    path.join(tmpDir, "src", "lib", "server"),
    { recursive: true },
  );
  fs.cpSync(
    path.join(PROJECT_DIR, "src", "types"),
    path.join(tmpDir, "src", "types"),
    { recursive: true },
  );
  fs.cpSync(
    path.join(PROJECT_DIR, "src", "data"),
    path.join(tmpDir, "src", "data"),
    { recursive: true },
  );
  fs.cpSync(
    path.join(PROJECT_DIR, "tests"),
    path.join(tmpDir, "tests"),
    { recursive: true },
  );

  rewriteAliases(path.join(tmpDir, "src"));
  rewriteAliases(path.join(tmpDir, "tests"));

  const tsConfigPath = path.join(tmpDir, "tsconfig.test.json");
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
          baseUrl: PROJECT_DIR,
          typeRoots: [path.join(PROJECT_DIR, "node_modules/@types")],
          paths: {
            "server-only": [path.join(tmpDir, "node_modules/server-only/index.js")],
            "*": ["node_modules/*"],
          },
          outDir: path.join(tmpDir, "dist"),
        },
        include: [
          path.join(tmpDir, "tests/**/*.ts"),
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

  const testFiles = [
    path.join(tmpDir, "dist", "tests", "auth-core.test.js"),
    path.join(tmpDir, "dist", "tests", "auth-endpoints.test.js"),
    path.join(tmpDir, "dist", "tests", "organizer-management.test.js"),
    path.join(tmpDir, "dist", "tests", "oauth.test.js"),
    path.join(tmpDir, "dist", "tests", "fastapi-client.test.js"),
    path.join(tmpDir, "dist", "tests", "public-bff.test.js"),
    path.join(tmpDir, "dist", "tests", "seed-public-dev.test.js"),
  ];
  const quotedFiles = testFiles.map((file) => `"${file}"`).join(" ");
  execSync(`"${process.execPath}" --test ${quotedFiles}`, {
    cwd: PROJECT_DIR,
    env: {
      ...process.env,
      NODE_PATH: `${path.join(tmpDir, "node_modules")}${path.delimiter}${path.join(PROJECT_DIR, "node_modules")}`,
    },
    stdio: "inherit",
  });
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
