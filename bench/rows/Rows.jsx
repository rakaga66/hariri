import { memo, useCallback, useState } from "react";
import { createRoot } from "react-dom/client";

const nouns = ["table", "chair", "house", "desk", "car", "phone", "book", "lamp"];
const tints = ["red", "blue", "green", "black", "white", "brown"];
let next = 1;
const make = (n) =>
  Array.from({ length: n }, () => {
    const id = next++;
    return { id, label: `${tints[(id * 7) % 6]} ${nouns[(id * 3) % 8]}` };
  });

const Row = memo(function Row({ line, chosen, choose, remove }) {
  return (
    <tr className={chosen ? "chosen" : ""}>
      <td>{line.id}</td>
      <td>
        <button onClick={() => choose(line.id)}>{line.label}</button>
      </td>
      <td>
        <button onClick={() => remove(line.id)}>Remove</button>
      </td>
    </tr>
  );
});

function App() {
  const [lines, setLines] = useState([]);
  const [chosen, setChosen] = useState(0);
  const remove = useCallback((id) => setLines((l) => l.filter((x) => x.id !== id)), []);
  return (
    <main>
      <div>
        <button id="create" onClick={() => setLines(make(1000))}>Create</button>
        <button
          id="update"
          onClick={() =>
            setLines((l) => l.map((x) => (x.id % 10 === 1 ? { ...x, label: x.label + " !!!" } : x)))
          }
        >
          Update
        </button>
        <button
          id="swap"
          onClick={() =>
            setLines((l) => (l.length > 998 ? l.with(1, l[998]).with(998, l[1]) : l))
          }
        >
          Swap
        </button>
        <button id="clear" onClick={() => setLines([])}>Clear</button>
      </div>
      <table>
        <tbody>
          {lines.map((l) => (
            <Row key={l.id} line={l} chosen={l.id === chosen} choose={setChosen} remove={remove} />
          ))}
        </tbody>
      </table>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
