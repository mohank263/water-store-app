import { useEffect, useRef, useState } from "react";
import { View, Pressable, Animated } from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "./firebase";
import Login from "./Login";
import { Shop, Cart, Orders, Service, Profile } from "./screens";
import { ThemeProvider, useTheme, Text } from "./theme";

const icons = { Shop: "🏠", Cart: "🛒", Orders: "📦", Service: "🛠️", Profile: "👤" };

export default function Root() {
  return <ThemeProvider><App /></ThemeProvider>;
}

function App() {
  const { s } = useTheme();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("Shop");
  const [cart, setCart] = useState({});
  const fade = useRef(new Animated.Value(1)).current;

  // Fade in whenever the tab changes
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start();
  }, [tab]);

  useEffect(() => onAuthStateChanged(auth, (u) => {
    setUser(u); setProfile(null); setCart({}); setTab("Shop");
  }), []);
  useEffect(() => {
    if (!user) return;
    return onSnapshot(doc(db, "users", user.uid), (d) => setProfile(d.data() || null));
  }, [user]);

  if (!user) return <View style={s.screen}><Login /></View>;

  const wholesale = profile?.role === "dealer" && profile?.approved;
  const change = (id, n) => setCart((c) => {
    const next = { ...c, [id]: (c[id] || 0) + n };
    if (next[id] <= 0) delete next[id];
    return next;
  });
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const props = { user, profile, wholesale, cart, change, setCart, setTab };
  const Screen = { Shop, Cart, Orders, Service, Profile }[tab];

  return (
    <View style={s.screen}>
      <Animated.View style={[s.fill, { opacity: fade }]}><Screen {...props} /></Animated.View>
      <View style={s.tabs}>
        {["Shop", "Cart", "Orders", "Service", "Profile"].map((t) => (
          <Pressable key={t} style={s.tab} onPress={() => setTab(t)}>
            <Text style={s.tabIcon}>{icons[t]}</Text>
            <Text style={[s.tabText, tab === t && s.tabOn]}>{t}{t === "Cart" && count ? ` (${count})` : ""}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}