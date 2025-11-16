import { useState } from "react";

export default function PurposeSelect({ onSelect }) {
  const [custom, setCustom] = useState("");
  const [isCustom, setIsCustom] = useState(false);

  const purposes = ["Marathon", "Construction", "Event", "Camping", "Other (Custom)"];

  return (
    <div style={{ padding: 20 }}>
      <h2>Select a purpose</h2>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
        {purposes.map((p) => (
          <button key={p} onClick={() => (p === "Other (Custom)" ? setIsCustom(true) : onSelect(p))}>
            {p}
          </button>
        ))}
      </div>

      {isCustom && (
        <div style={{ marginTop: 16 }}>
          <input
            placeholder="Enter custom purpose"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            style={{ width: 260 }}
          />
          <button style={{ marginLeft: 8 }} onClick={() => custom.trim() && onSelect(custom.trim())}>
            Continue
          </button>
        </div>
      )}
    </div>
  );
}
