import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

async function request(path, method, body) {
  const res = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json()).error);
}

function App() {
  const [tasks, setTasks] = useState(null);
  const [draft, setDraft] = useState("");
  const [shown, setShown] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/tasks")
      .then((res) => res.json())
      .then(setTasks)
      .catch((e) => setError(e.message));
    const live = new EventSource("/api/live");
    live.onmessage = (e) => setTasks(JSON.parse(e.data));
    return () => live.close();
  }, []);

  async function run(work) {
    try {
      setError("");
      await work();
    } catch (e) {
      setError(e.message);
    }
  }

  function submit(e) {
    e.preventDefault();
    run(async () => {
      await request("/api/tasks", "POST", { title: draft });
      setDraft("");
    });
  }

  if (!tasks) return <main>{error || "Loading"}</main>;
  const left = tasks.filter((t) => !t.done);
  const list =
    shown === "Open" ? left : shown === "Done" ? tasks.filter((t) => t.done) : tasks;

  return (
    <main>
      <h1>
        {left.length} left of {tasks.length}
      </h1>
      <form onSubmit={submit}>
        <label>
          New task
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            required
            maxLength={80}
          />
        </label>
        <button className="primary">Add</button>
      </form>
      <fieldset>
        <legend>Show</legend>
        {["All", "Open", "Done"].map((name) => (
          <label key={name}>
            <input
              type="radio"
              name="shown"
              checked={shown === name}
              onChange={() => setShown(name)}
            />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {list.length === 0 && <p className="muted">Nothing here</p>}
      {list.map((t) => (
        <div className="row" key={t.id}>
          <label className={t.done ? "done" : ""}>
            <input
              type="checkbox"
              checked={t.done}
              onChange={(e) =>
                run(() => request(`/api/tasks/${t.id}`, "PATCH", { done: e.target.checked }))
              }
            />
            {t.title}
          </label>
          <button
            aria-label={`Delete ${t.title}`}
            onClick={() => run(() => request(`/api/tasks/${t.id}`, "DELETE"))}
          >
            Delete
          </button>
        </div>
      ))}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
