import { cp, mkdir, readdir } from "node:fs/promises";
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
