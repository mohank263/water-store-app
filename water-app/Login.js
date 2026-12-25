import { useState } from "react";
import { View, Pressable, Alert } from "react-native";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { useTheme, Text, TextInput } from "./theme";

export default function Login() {
  const { s } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");

  async function submit(isNew) {
    try {
      if (!isNew) return await signInWithEmailAndPassword(auth, email.trim(), password);
      const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await setDoc(doc(db, "users", user.uid), {
        email: user.email, role, approved: role === "customer",
      });
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  }

  return (
    <View style={s.login}>
      <Text style={s.logo}>💧</Text>
      <Text style={s.brand}>Water Store</Text>
      <Text style={s.muted}>Purifiers, pumps, filters and service</Text>
      <View style={s.loginCard}>
      <TextInput style={s.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={s.input} placeholder="Password (6+)" secureTextEntry value={password} onChangeText={setPassword} />
      <View style={s.row}>
        {["customer", "dealer"].map((r) => (
          <Pressable key={r} style={[s.chip, role === r && s.chipOn]} onPress={() => setRole(r)}>
            <Text style={role === r && s.white}>{r}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={s.button} onPress={() => submit(false)}><Text style={s.white}>Login</Text></Pressable>
      <Pressable style={s.button} onPress={() => submit(true)}><Text style={s.white}>Register as {role}</Text></Pressable>
      </View>
    </View>
  );
}