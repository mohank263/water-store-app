import { Modal, View, Text, Pressable } from "react-native";
import { WebView } from "react-native-webview";
import { s } from "./styles";

// Only the Key ID goes in the app. Never put the Key Secret here.
const KEY_ID = "rzp_test_UGBCFO5QrHO7dI";

function checkoutPage(amount, email) {
  const options = JSON.stringify({
    key: KEY_ID,
    amount: amount * 100,
    currency: "INR",
    name: "Water Store",
    prefill: { email },
  }).replace(/</g, "\\u003c");

  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
<script>
  const send = (data) => window.ReactNativeWebView.postMessage(JSON.stringify(data));
  const options = ${options};
  options.handler = (r) => send({ paymentId: r.razorpay_payment_id });
  options.modal = { ondismiss: () => send({}) };
  new Razorpay(options).open();
</script></body></html>`;
}

export default function Payment({ amount, email, onSuccess, onClose }) {
  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <View style={s.screen}>
        <Pressable onPress={onClose}><Text style={s.price}>✕ Close</Text></Pressable>
        <WebView
          originWhitelist={["*"]}
          source={{ html: checkoutPage(amount, email), baseUrl: "https://checkout.razorpay.com" }}
          onMessage={(e) => {
            const { paymentId } = JSON.parse(e.nativeEvent.data);
            if (paymentId) onSuccess(paymentId);
            else onClose();
          }}
        />
      </View>
    </Modal>
  );
}