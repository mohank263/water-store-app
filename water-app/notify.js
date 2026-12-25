// Order confirmation email through EmailJS (only public IDs here, never the private key)
const SERVICE_ID = "service_vkkokhq";
const TEMPLATE_ID = "template_r9yc7nj";
const PUBLIC_KEY = "0vlFxrkaiYptOrsLB";

export async function sendOrderEmail({ email, orderId, items, total }) {
  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", origin: "http://localhost" },
    body: JSON.stringify({
      service_id: SERVICE_ID,
      template_id: TEMPLATE_ID,
      user_id: PUBLIC_KEY,
      template_params: {
        to_email: email,
        order_id: orderId,
        items: items.map((i) => `${i.name} x ${i.qty}`).join(", "),
        total,
      },
    }),
  });
  if (!res.ok) throw new Error(await res.text());
}
