import { StyleSheet } from "react-native";

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff", paddingTop: 48, paddingHorizontal: 12 },
  fill: { flex: 1 },
  login: { flex: 1, justifyContent: "center", gap: 12 },
  title: { fontSize: 24, fontWeight: "bold" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, marginVertical: 4 },
  row: { flexDirection: "row", gap: 8 },
  between: { justifyContent: "space-between", alignItems: "center" },
  chip: { borderWidth: 1, borderColor: "#0277bd", borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16 },
  chipOn: { backgroundColor: "#0277bd" },
  button: { backgroundColor: "#0277bd", borderRadius: 8, padding: 14, alignItems: "center" },
  white: { color: "#fff" },
  card: { width: "48%", margin: "1%", borderWidth: 1, borderColor: "#eee", borderRadius: 10, padding: 8 },
  image: { height: 100, backgroundColor: "#e1f5fe", borderRadius: 8, marginBottom: 6 },
  tabs: { flexDirection: "row", borderTopWidth: 1, borderColor: "#eee", paddingBottom: 36 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 14 },
  tabOn: { fontWeight: "bold", color: "#0277bd" },
  box: { borderWidth: 1, borderColor: "#eee", borderRadius: 10, padding: 12, marginVertical: 4, gap: 4 },
  qty: { paddingHorizontal: 16, paddingVertical: 6, backgroundColor: "#e1f5fe", borderRadius: 6 },
  price: { fontWeight: "bold", marginTop: 4 },
});
