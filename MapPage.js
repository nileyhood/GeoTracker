import { MapContainer, TileLayer, Polygon, useMapEvents } from "react-leaflet";
import { useState } from "react";
import * as turf from "@turf/turf";
import "leaflet/dist/leaflet.css";

/*
Behavior:
- Click map to add vertex.
- Click "Finish Polygon" to close polygon and compute area.
- Reset clears everything.
- Download CSV/JSON saves polygons' coords + area (m^2).
- Unit selector converts displayed areas.
*/

export default function MapPage() {
  const [coords, setCoords] = useState([]); // current drawing coords [[lat,lng], ...]
  const [finishedPolygons, setFinishedPolygons] = useState([]); // [{ coords, area }]
  const [unit, setUnit] = useState("m2");

  // safe setter to avoid closure issues
  function ClickHandler() {
    useMapEvents({
      click(e) {
        setCoords((prev) => [...prev, [e.latlng.lat, e.latlng.lng]]);
      },
    });
    return null;
  }

  const finishPolygon = () => {
    if (coords.length < 3) {
      alert("Polygon must have at least 3 points.");
      return;
    }
    // Turf expects [lng, lat]
    const polygon = turf.polygon([coords.map(([lat, lng]) => [lng, lat])]);
    const a = turf.area(polygon); // in m^2
    setFinishedPolygons((prev) => [...prev, { coords, area: a }]);
    setCoords([]);
  };

  const resetAll = () => {
    setCoords([]);
    setFinishedPolygons([]);
  };

  const convertArea = (a, unit) => {
    if (unit === "km2") return (a / 1e6).toFixed(4);
    if (unit === "acre") return (a / 4046.86).toFixed(2);
    if (unit === "ft2") return (a * 10.7639).toFixed(2);
    return a.toFixed(2);
  };

  const downloadCSV = () => {
    if (finishedPolygons.length === 0) return alert("No polygons to download.");
    let csv = "PolygonIndex,Lat,Lng,Area_m2\n";
    finishedPolygons.forEach((p, i) => {
      p.coords.forEach(([lat, lng]) => {
        csv += `${i+1},${lat},${lng},${p.area}\n`;
      });
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "polygons.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadJSON = () => {
    if (finishedPolygons.length === 0) return alert("No polygons to download.");
    const data = finishedPolygons.map((p, i) => ({ index: i+1, coords: p.coords, area_m2: p.area }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "polygons.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalArea = finishedPolygons.reduce((s, p) => s + p.area, 0);

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <strong>Instructions:</strong> Click points on the map to add vertices. When done, press <em>Finish Polygon</em>.
      </div>

      <MapContainer
        center={[33.7490, -84.3880]}
        zoom={13}
        style={{ height: "520px", width: "100%" }}
        maxBounds={[[33.65, -84.55], [33.85, -84.25]]}
        attributionControl={false}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ClickHandler />
        {coords.length > 0 && <Polygon positions={coords} pathOptions={{ color: "blue", fillOpacity: 0.2 }} />}
        {finishedPolygons.map((p, idx) => (
          <Polygon key={idx} positions={p.coords} pathOptions={{ color: "green", fillOpacity: 0.25 }} />
        ))}
      </MapContainer>

      <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button onClick={finishPolygon}>Finish Polygon</button>
        <button onClick={resetAll}>Reset</button>
        <button onClick={downloadCSV}>Download CSV</button>
        <button onClick={downloadJSON}>Download JSON</button>

        <label style={{ marginLeft: 12 }}>
          Unit:
          <select value={unit} onChange={(e) => setUnit(e.target.value)} style={{ marginLeft: 8 }}>
            <option value="m2">m²</option>
            <option value="km2">km²</option>
            <option value="acre">acres</option>
            <option value="ft2">ft²</option>
          </select>
        </label>
      </div>

      {finishedPolygons.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <ul>
            {finishedPolygons.map((p, idx) => (
              <li key={idx}>
                Polygon {idx + 1}: {convertArea(p.area, unit)} {unit}
              </li>
            ))}
          </ul>
          <div>
            <strong>Total:</strong> {convertArea(totalArea, unit)} {unit}
          </div>
        </div>
      )}
    </div>
  );
}
