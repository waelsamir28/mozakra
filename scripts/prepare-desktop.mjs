import { cp, lstat, mkdir, readdir, realpath, rm } from "node:fs/promises";
import path from "node:path";

if (process.platform !== "win32") {
  throw new Error("The Windows desktop package must be prepared on a Windows runner.");
}

const standalone = path.resolve(".next/standalone");
const assets = [
  [".next/static", path.join(standalone, ".next/static")],
  ["public", path.join(standalone, "public")],
  ["src/db/migrations", path.join(standalone, "src/db/migrations")],
];

for (const [source, destination] of assets) {
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(path.resolve(source), destination, { recursive: true, force: true });
}

const tracedModules = path.join(standalone, ".next", "node_modules");
for (const entry of await readdir(tracedModules)) {
  const tracedModule = path.join(tracedModules, entry);
  if (!(await lstat(tracedModule)).isSymbolicLink()) continue;

  const target = await realpath(tracedModule);
  await rm(tracedModule, { recursive: true, force: true });
  await cp(target, tracedModule, { recursive: true, force: true });
}

const runtimeDirectory = path.join(standalone, "runtime");
await mkdir(runtimeDirectory, { recursive: true });
const nodeDirectory = path.dirname(process.execPath);
const runtimeFiles = (await readdir(nodeDirectory)).filter(
  (file) =>
    file.toLowerCase() === "node.exe" ||
    file.toLowerCase().endsWith(".dll") ||
    file.toLowerCase().startsWith("license"),
);
for (const file of runtimeFiles) {
  await cp(path.join(nodeDirectory, file), path.join(runtimeDirectory, file), { force: true });
}
