// يرسل ملفات dist مضغوطة بـ brotli، زي ما تسوي حريري. في مشروع فعلي هذا شغل حزمة أو CDN،
// فما ينحسب هذا الملف في سطور نسخة React. ينحسب السطرين اللي يستدعونه بس.
import fs from "node:fs";
import path from "node:path";
import { brotliCompressSync } from "node:zlib";

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };

export function compressed(dir) {
  const ready = new Map(fs.readdirSync(dir).filter((f) => types[path.extname(f)]).map((f) => [f === "index.html" ? "/" : "/" + f, { type: types[path.extname(f)], body: brotliCompressSync(fs.readFileSync(path.join(dir, f))) }]));
  return (req, res, next) => {
    const f = ready.get(req.path);
    if (!f || req.method !== "GET" || !/\bbr\b/.test(req.headers["accept-encoding"] || "")) return next();
    res.set({ "Content-Type": f.type, "Content-Encoding": "br", Vary: "Accept-Encoding" });
    res.end(f.body);
  };
}
