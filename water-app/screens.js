import { useEffect, useState } from "react";
import { View, Pressable, FlatList, ScrollView, Image, Alert, Modal } from "react-native";
import { signOut } from "firebase/auth";
import { collection, addDoc, query, where, onSnapshot, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";
import { products } from "./products";
import { useTheme, Text, TextInput } from "./theme";
import MapPicker from "./MapPicker";
import Payment from "./Payment";
import { sendOrderEmail } from "./notify";

const priceOf = (p, wholesale) => (wholesale ? p.dealerPrice : p.price);

function Button({ title, onPress }) {
  const { s } = useTheme();
  return <Pressable style={({ pressed }) => [s.button, pressed && s.pressed]} onPress={onPress}><Text style={s.white}>{title}</Text></Pressable>;
}

// Live list of the logged-in user's documents
function useMine(name, uid) {
  const [list, setList] = useState([]);
  useEffect(() => onSnapshot(
    query(collection(db, name), where("userId", "==", uid)),
    (snap) => setList(snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))),
    (e) => Alert.alert("Error", e.message)
  ), [name, uid]);
  return list;
}

// Full screen image; tap once to zoom, use Close to go back
function Lightbox({ product, onClose }) {
  const { s } = useTheme();
  const [zoom, setZoom] = useState(false);
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.lightbox}>
        <Pressable onPress={() => setZoom(!zoom)}>
          <Image source={{ uri: product.imageUrl }} style={{ width: 340, height: 340, transform: [{ scale: zoom ? 2 : 1 }] }} />
        </Pressable>
        <View style={{ position: "absolute", bottom: 60, alignItems: "center" }}>
          <Text style={s.white}>{product.name} · tap image to zoom</Text>
          <Button title="Close" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

export function Shop({ profile, wholesale, change }) {
  const { s } = useTheme();
  const [viewing, setViewing] = useState(null);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const list = products.filter((p) =>
    (category === "All" || p.category === category) && p.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <View style={s.fill}>
      <Text style={s.title}>{wholesale ? "Dealer Prices" : "Products"}</Text>
      {profile?.role === "dealer" && !profile.approved && <Text>{profile.rejected ? "Dealer request rejected" : "Waiting for admin approval"}</Text>}
      <TextInput style={s.input} placeholder="Search" value={search} onChangeText={setSearch} />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {["All", "Purifier", "Dispenser", "Pump", "Filter", "Spare"].map((c) => (
            <Pressable key={c} style={[s.chip, { marginRight: 6 }, category === c && s.chipOn]} onPress={() => setCategory(c)}>
              <Text style={category === c && s.white}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      {viewing && <Lightbox product={viewing} onClose={() => setViewing(null)} />}
      <FlatList
        data={list}
        numColumns={2}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <View style={s.card}>
            {item.imageUrl ? (
              <Pressable onPress={() => setViewing(item)}>
                <Image source={{ uri: item.imageUrl }} style={s.image} />
              </Pressable>
            ) : <View style={s.image} />}
            <Text style={s.name} numberOfLines={2}>{item.name}</Text>
            <Text style={s.price}>₹{priceOf(item, wholesale)}</Text>
            <Button title="Add to cart" onPress={() => change(item.id, 1)} />
          </View>
        )}
      />
    </View>
  );
}

export function Cart({ user, profile, wholesale, cart, change, setCart, setTab }) {
  const { s } = useTheme();
  const [mapOpen, setMapOpen] = useState(false);
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState("");
  const [paying, setPaying] = useState(false);
  const items = products.filter((p) => cart[p.id]).map((p) => ({
    productId: p.id, name: p.name, qty: cart[p.id], price: priceOf(p, wholesale),
  }));
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  function startPayment() {
    if (!address.trim()) return Alert.alert("Enter delivery address");
    setPaying(true);
  }

  async function placeOrder(paymentId) {
    setPaying(false);
    try {
      const ref = await addDoc(collection(db, "orders"), {
        userId: user.uid, email: user.email, role: profile?.role || "customer",
        items, total, address: address.trim(), location, status: "Placed", paymentId, createdAt: serverTimestamp(),
      });
      setCart({});
      setTab("Orders");
      Alert.alert("Order placed", ref.id);
      // Email failure must not affect the order, which is already saved
      sendOrderEmail({ email: user.email, orderId: ref.id, items, total })
        .catch((e) => Alert.alert("Email not sent", e.message));
    } catch (e) {
      Alert.alert("Order not saved", `${e.message}\nPayment ID: ${paymentId}`);
    }
  }

  if (!items.length) return <Text style={s.title}>Cart is empty</Text>;
  return (
    <ScrollView keyboardShouldPersistTaps="handled">
      <Text style={s.title}>Cart</Text>
      {items.map((i) => (
        <View key={i.productId} style={s.box}>
          <View style={s.row}>
            <Image source={{ uri: products.find((p) => p.id === i.productId)?.imageUrl }} style={s.thumb} />
            <View style={s.fill}>
              <Text style={s.name}>{i.name}</Text>
              <Text style={s.price}>₹{i.price} x {i.qty}</Text>
            </View>
          </View>
          <View style={s.row}>
            <Pressable style={s.qty} onPress={() => change(i.productId, -1)}><Text>-</Text></Pressable>
            <Pressable style={s.qty} onPress={() => change(i.productId, 1)}><Text>+</Text></Pressable>
            {wholesale && <Pressable style={s.qty} onPress={() => change(i.productId, 10)}><Text>+10</Text></Pressable>}
          </View>
        </View>
      ))}
      <Text style={s.title}>Total: ₹{total}</Text>
      <TextInput style={s.input} placeholder="Delivery address" value={address} onChangeText={setAddress} multiline />
      <Button title="📍 Pick on map" onPress={() => setMapOpen(true)} />
      {mapOpen && (
        <MapPicker
          onClose={() => setMapOpen(false)}
          onPick={({ address: picked, lat, lng }) => {
            setAddress(picked);
            setLocation({ lat, lng });
            setMapOpen(false);
          }}
        />
      )}
      <Button title={`Pay ₹${total}`} onPress={startPayment} />
      {paying && <Payment amount={total} email={user.email} onSuccess={placeOrder} onClose={() => setPaying(false)} />}
    </ScrollView>
  );
}

export function Orders({ user }) {
  const { s } = useTheme();
  const orders = useMine("orders", user.uid);
  return (
    <ScrollView>
      <Text style={s.title}>My Orders</Text>
      {!orders.length && <Text>No orders yet</Text>}
      {orders.map((o) => (
        <View key={o.id} style={s.box}>
          <Text style={s.name}>#{o.id}</Text>
          {o.items.map((i) => <Text key={i.productId}>{i.name} x {i.qty}</Text>)}
          <Text style={s.price}>₹{o.total}</Text>
          <Text style={s.badge}>{o.status}</Text>
          {o.paymentId && <Text>Paid: {o.paymentId}</Text>}
        </View>
      ))}
    </ScrollView>
  );
}

export function Service({ user }) {
  const { s } = useTheme();
  const [issue, setIssue] = useState("");
  const [phone, setPhone] = useState("");
  const list = useMine("services", user.uid);

  async function book() {
    if (!issue.trim() || phone.trim().length < 10) return Alert.alert("Enter issue and phone number");
    try {
      await addDoc(collection(db, "services"), {
        userId: user.uid, email: user.email, issue: issue.trim(), phone: phone.trim(),
        status: "Open", createdAt: serverTimestamp(),
      });
      setIssue("");
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled">
      <Text style={s.title}>Book Service</Text>
      <TextInput style={s.input} placeholder="What is the problem?" value={issue} onChangeText={setIssue} />
      <TextInput style={s.input} placeholder="Phone number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <Button title="Book" onPress={book} />
      {list.map((x) => (
        <View key={x.id} style={s.box}><Text>{x.issue}</Text><Text style={s.badge}>{x.status}</Text></View>
      ))}
    </ScrollView>
  );
}

export function Profile({ user, profile }) {
  const { s, isDark, toggle } = useTheme();
  return (
    <View style={s.fill}>
      <Text style={s.title}>Profile</Text>
      <View style={s.box}>
        <Text>{user.email}</Text>
        <Text>Role: {profile?.role || "-"}</Text>
        {profile?.role === "dealer" && <Text>{profile.approved ? "Approved" : "Approval pending"}</Text>}
      </View>
      <Button title={isDark ? "☀️ Light mode" : "🌙 Dark mode"} onPress={toggle} />
      <Button title="Logout" onPress={() => signOut(auth)} />
    </View>
  );
}