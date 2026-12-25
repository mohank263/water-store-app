// Pick a delivery address on an OpenStreetMap map (free, no API key)
import { Modal, View, Pressable } from "react-native";
import { WebView } from "react-native-webview";
import { useTheme, Text } from "./theme";

const page = `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>html,body,#map{height:100%;margin:0}
#ok{position:fixed;z-index:999;bottom:30px;left:5%;width:90%;padding:14px;border:0;border-radius:8px;background:#0277bd;color:#fff;font-size:16px}</style>
</head><body><div id="map"></div><button id="ok">Tap the map to choose</button>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  const map = L.map("map").setView([13.0213, 80.2231], 13);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap" }).addTo(map);
  const button = document.getElementById("ok");
  let marker, picked;
  map.on("click", async ({ latlng }) => {
    marker ? marker.setLatLng(latlng) : (marker = L.marker(latlng).addTo(map));
    picked = { lat: latlng.lat, lng: latlng.lng, address: latlng.lat.toFixed(5) + ", " + latlng.lng.toFixed(5) };
    button.textContent = "Finding address...";
    try {
      const res = await fetch("https://nominatim.openstreetmap.org/reverse?format=json&lat=" + picked.lat + "&lon=" + picked.lng);
      picked.address = (await res.json()).display_name || picked.address;
    } catch (e) {}
    button.textContent = "Use this location";
  });
  button.onclick = () => picked && window.ReactNativeWebView.postMessage(JSON.stringify(picked));
</script></body></html>`;

export default function MapPicker({ onPick, onClose }) {
  const { s } = useTheme();
  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <View style={s.screen}>
        <Pressable onPress={onClose}><Text style={s.price}>✕ Close</Text></Pressable>
        <WebView
          originWhitelist={["*"]}
          source={{ html: page, baseUrl: "https://admin-ten-jet-56.vercel.app" }}
          onMessage={(e) => onPick(JSON.parse(e.nativeEvent.data))}
        />
      </View>
    </Modal>
  );
}
