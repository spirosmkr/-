import { useState } from "react";
import { MapContainer, TileLayer, Polygon } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png')
});

export default function App() {
  const [fields, setFields] = useState([]);
  const [currentPolygon, setCurrentPolygon] = useState([]);
  const [selectedField, setSelectedField] = useState(null);
  const [irrigationHistory, setIrrigationHistory] = useState({});

  const handleMapClick = (e) => {
    const { lat, lng } = e.latlng;
    setCurrentPolygon([...currentPolygon, [lat, lng]]);
  };

  const saveField = () => {
    if (currentPolygon.length < 3) return;
    const name = prompt("Δώσε όνομα στο χωράφι:");
    if (!name) return;

    const newField = {
      name,
      polygon: currentPolygon,
    };
    setFields([...fields, newField]);
    setCurrentPolygon([]);
  };

  const logIrrigation = (fieldName) => {
    const date = new Date().toLocaleString();
    setIrrigationHistory({
      ...irrigationHistory,
      [fieldName]: [...(irrigationHistory[fieldName] || []), date],
    });
  };

  return (
    <div className="flex flex-col h-screen">
      <h1 className="text-xl font-bold text-center p-2">🌱 Αγροτική Διαχείριση</h1>

      <MapContainer
        center={[39.63, 22.42]}
        zoom={13}
        style={{ height: "50%", width: "100%" }}
        onClick={handleMapClick}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {currentPolygon.length > 0 && <Polygon positions={currentPolygon} color="red" />}
        {fields.map((f, idx) => (
          <Polygon key={idx} positions={f.polygon} color="blue" />
        ))}
      </MapContainer>

      <div className="p-2 overflow-y-auto h-1/2">
        <button onClick={saveField} className="bg-green-500 text-white p-2 rounded m-1">
          Αποθήκευση Χωραφιού
        </button>

        <h2 className="font-semibold mt-2">Τα χωράφια μου:</h2>
        {fields.map((f, idx) => (
          <div key={idx} className="border p-2 m-1 rounded">
            <p className="font-bold">{f.name}</p>
            <button
              className="bg-blue-500 text-white px-2 py-1 rounded m-1"
              onClick={() => setSelectedField(f)}
            >
              Προβολή
            </button>
            <button
              className="bg-orange-500 text-white px-2 py-1 rounded m-1"
              onClick={() => logIrrigation(f.name)}
            >
              Καταγραφή Ποτίσματος
            </button>
          </div>
        ))}

        {selectedField && (
          <div className="border p-2 mt-2">
            <h3 className="font-bold">Ιστορικό: {selectedField.name}</h3>
            <ul>
              {(irrigationHistory[selectedField.name] || []).map((entry, i) => (
                <li key={i}>{entry}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}