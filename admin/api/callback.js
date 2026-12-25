// Razorpay redirects here after checkout; this hands the result back to the app.
module.exports = (req, res) => {
  const id = String(req.body?.razorpay_payment_id || "");
  const result = /^pay_[A-Za-z0-9]+$/.test(id) ? { paymentId: id } : { failed: true };
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(`<!DOCTYPE html><meta name="viewport" content="width=device-width">
<p>Returning to app...</p>
<script>window.ReactNativeWebView?.postMessage(${JSON.stringify(JSON.stringify(result))});</script>`);
};
