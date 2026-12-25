// Makes one AI image per product, uploads it to Cloudinary, saves links in images.js
// Run: node generate.mjs   (needs CF_ACCOUNT and CF_TOKEN environment variables)
import { writeFile } from "node:fs/promises";
import { products } from "./products.js";

const { CF_ACCOUNT, CF_TOKEN } = process.env;
if (!CF_ACCOUNT || !CF_TOKEN) throw new Error("Set CF_ACCOUNT and CF_TOKEN first");

const kind = {
  Purifier: "a home water purifier appliance",
  Dispenser: "a drinking water dispenser",
  Pump: "a water pump for water purifiers",
  Filter: "a water filter cartridge",
  Spare: "a water purifier spare part",
};
import images from "./images.js";

async function post(url, options) {
  const res = await fetch(url, { method: "POST", ...options });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data.errors || data.error || data));
  return data;
}

for (const p of products) {
  if (images[p.id]) continue; // already done
  try {
    const name = p.name.replace(` ${p.category}`, "");
    const ai = await post(
      `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        headers: { Authorization: `Bearer ${CF_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Realistic e-commerce studio photo of ${kind[p.category]}, type: ${name}. Single product, centered, plain white background, no text, no people`,
          steps: 4,
        }),
      }
    );
    const form = new FormData();
    form.append("file", `data:image/jpeg;base64,${ai.result.image}`);
    form.append("upload_preset", "water_unsigned");
    const up = await post("https://api.cloudinary.com/v1_1/brr98rhf/image/upload", { body: form });
    images[p.id] = up.secure_url.replace("/upload/", "/upload/w_600,q_auto/");
    await writeFile("images.js", `export default ${JSON.stringify(images, null, 2)};\n`);
    console.log("OK", p.id, p.name);
  } catch (e) {
    console.log("FAILED", p.id, e.message);
  }
}
console.log(`Done: ${Object.keys(images).length}/${products.length}`);
