import { createReadStream } from "node:fs";
import { access, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";

const host = "127.0.0.1";
const port = Number(process.env.PORT ?? 4173);
const output = resolve(process.cwd(), "out");
const vercel = JSON.parse(await readFile(resolve(process.cwd(), "vercel.json"), "utf8"));
const headers = Object.fromEntries((vercel.headers?.[0]?.headers ?? []).map(({ key, value }) => [key, value]));
const types = { ".css": "text/css", ".html": "text/html", ".ico": "image/x-icon", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".txt": "text/plain", ".woff2": "font/woff2" };

async function candidateFor(pathname) {
  const decoded = decodeURIComponent(pathname).replace(/^\/+/, "");
  const candidate = normalize(join(output, decoded || "index.html"));
  if (candidate !== output && !candidate.startsWith(`${output}${sep}`)) return null;
  const options = extname(candidate) ? [candidate] : [candidate, join(candidate, "index.html"), `${candidate}.html`];
  for (const option of options) {
    try {
      if ((await stat(option)).isFile()) return option;
    } catch {}
  }
  return null;
}

await access(output);
createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", `http://${request.headers.host ?? `${host}:${port}`}`);
    const file = await candidateFor(url.pathname);
    Object.entries(headers).forEach(([key, value]) => response.setHeader(key, value));
    if (!file) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
    response.writeHead(200, { "Content-Type": `${types[extname(file)] ?? "application/octet-stream"}; charset=utf-8` });
    createReadStream(file).pipe(response);
  } catch (error) {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(error instanceof Error ? error.message : "Server error");
  }
}).listen(port, host, () => console.log(`Serving ${output} at http://${host}:${port}`));
