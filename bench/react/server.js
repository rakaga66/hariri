import express from "express";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { compressed } from "./compress.js";

const db = new DatabaseSync(process.env.DB || "tasks.db");
db.exec("PRAGMA journal_mode = WAL");
db.exec(`CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 80),
  done INTEGER NOT NULL DEFAULT 0,
  at INTEGER NOT NULL
)`);
const all = db.prepare("SELECT * FROM tasks ORDER BY at DESC");
const insert = db.prepare("INSERT INTO tasks (id, title, done, at) VALUES (?, ?, 0, ?)");
const update = db.prepare("UPDATE tasks SET done = ? WHERE id = ?");
const remove = db.prepare("DELETE FROM tasks WHERE id = ?");
const list = () => all.all().map((t) => ({ ...t, done: !!t.done }));

const clients = new Set();
function broadcast() {
  const message = `data: ${JSON.stringify(list())}\n\n`;
  for (const res of clients) res.write(message);
}

const app = express();
app.use(express.json());
app.use(compressed("dist"));
app.use(express.static("dist"));

app.get("/api/tasks", (req, res) => res.json(list()));

app.get("/api/live", (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  res.flushHeaders();
  clients.add(res);
  req.on("close", () => clients.delete(res));
});

app.post("/api/tasks", (req, res) => {
  const title = req.body?.title;
  if (typeof title !== "string" || title.length < 1 || title.length > 80) {
    return res.status(400).json({ error: "Title must be 1 to 80 characters" });
  }
  insert.run(randomUUID(), title, Date.now());
  broadcast();
  res.status(201).end();
});

app.patch("/api/tasks/:id", (req, res) => {
  if (typeof req.body?.done !== "boolean") {
    return res.status(400).json({ error: "done must be true or false" });
  }
  const { changes } = update.run(req.body.done ? 1 : 0, req.params.id);
  if (!changes) return res.status(404).json({ error: "No such task" });
  broadcast();
  res.status(204).end();
});

app.delete("/api/tasks/:id", (req, res) => {
  remove.run(req.params.id);
  broadcast();
  res.status(204).end();
});

app.listen(process.env.PORT || 3000);
