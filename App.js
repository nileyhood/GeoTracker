import { useState } from "react";
import PurposeSelect from "./PurposeSelect";
import MapPage from "./MapPage";

export default function App() {
  const [purpose, setPurpose] = useState(null);

  if (!purpose) {
    return <PurposeSelect onSelect={setPurpose} />;
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>FieldMeasurer</h1>
      <h3>Purpose: {purpose}</h3>
      <p style={{ marginTop: 0 }}>
        Draw areas on the Atlanta map. Click points to draw a polygon, then press <strong>Finish Polygon</strong>.
      </p>
      <MapPage />
    </div>
  );
}
