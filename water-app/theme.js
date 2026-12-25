// Light / dark theme shared by all screens
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Text as RNText, TextInput as RNTextInput, StyleSheet, StatusBar } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const light = { bg: "#f4f7fb", surface: "#fff", text: "#0f172a", muted: "#64748b", border: "#e2e8f0", soft: "#e0f2fe", primary: "#0369a1" };
const dark = { bg: "#0b1220", surface: "#151e2e", text: "#e8eef7", muted: "#94a3b8", border: "#243049", soft: "#132f46", primary: "#0ea5e9" };

const makeStyles = (c) => {
  const shadow = { elevation: 2, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } };
  const surface = { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, ...shadow };
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.bg, paddingTop: 48, paddingHorizontal: 12 },
    fill: { flex: 1 },
    login: { flex: 1, justifyContent: "center", gap: 12, paddingHorizontal: 8 },
    loginCard: { ...surface, padding: 18, gap: 8 },
    logo: { fontSize: 56, textAlign: "center" },
    brand: { fontSize: 30, fontWeight: "800", textAlign: "center", color: c.primary },
    muted: { color: c.muted, textAlign: "center" },
    title: { fontSize: 26, fontWeight: "800", marginVertical: 8 },
    input: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 13, marginVertical: 4 },
    row: { flexDirection: "row", gap: 8, alignItems: "center" },
    chip: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 22, paddingVertical: 8, paddingHorizontal: 16, marginBottom: 6 },
    chipOn: { backgroundColor: c.primary, borderColor: c.primary },
    button: { backgroundColor: c.primary, borderRadius: 12, padding: 13, alignItems: "center", marginVertical: 4 },
    pressed: { opacity: 0.75, transform: [{ scale: 0.97 }] },
    white: { color: "#fff", fontWeight: "600" },
    card: { ...surface, width: "48%", margin: "1%", padding: 10 },
    name: { minHeight: 38, fontWeight: "600" },
    image: { width: "100%", aspectRatio: 1, backgroundColor: c.soft, borderRadius: 12, marginBottom: 8 },
    thumb: { width: 64, height: 64, borderRadius: 10, backgroundColor: c.soft },
    price: { fontSize: 16, fontWeight: "800", color: c.primary, marginVertical: 2 },
    tabs: { flexDirection: "row", backgroundColor: c.surface, borderTopWidth: 1, borderColor: c.border, marginHorizontal: -12, paddingBottom: 32 },
    tab: { flex: 1, alignItems: "center", paddingTop: 8, paddingBottom: 6 },
    tabIcon: { fontSize: 20 },
    tabText: { fontSize: 12, color: c.muted },
    tabOn: { fontWeight: "bold", color: c.primary },
    box: { ...surface, padding: 14, marginVertical: 5, gap: 6 },
    badge: { alignSelf: "flex-start", backgroundColor: c.soft, borderRadius: 20, paddingVertical: 4, paddingHorizontal: 12, fontWeight: "700", overflow: "hidden" },
    qty: { paddingHorizontal: 16, paddingVertical: 7, backgroundColor: c.soft, borderRadius: 10 },
    lightbox: { flex: 1, backgroundColor: "#000", justifyContent: "center", alignItems: "center" },
  });
};

const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [isDark, setDark] = useState(false);
  useEffect(() => { AsyncStorage.getItem("dark").then((v) => setDark(v === "1")); }, []);

  const value = useMemo(() => {
    const colors = isDark ? dark : light;
    const toggle = () => {
      setDark(!isDark);
      AsyncStorage.setItem("dark", isDark ? "0" : "1");
    };
    return { isDark, colors, s: makeStyles(colors), toggle };
  }, [isDark]);

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      {children}
    </ThemeContext.Provider>
  );
}

export function Text({ style, ...props }) {
  const { colors } = useTheme();
  return <RNText style={[{ color: colors.text }, style]} {...props} />;
}

export function TextInput({ style, ...props }) {
  const { colors } = useTheme();
  return <RNTextInput placeholderTextColor={colors.muted} style={[{ color: colors.text }, style]} {...props} />;
}