import images from "./images.js";

const groups = {
  Purifier: [5999, ["RO 7L","RO+UV 8L","RO+UV+UF 10L","UV Wall Mount","UF Gravity","Copper RO 9L","Alkaline RO 10L","Under Sink RO","Commercial RO 25 LPH","Smart RO 12L","Compact UV 5L"]],
  Dispenser: [1499, ["Table Top","Floor Standing","Hot and Cold","Normal and Cold","Bottom Loading","Manual Pump","USB Automatic","Mini Desktop","With Cabinet","Steel Body","Touchless"]],
  Pump: [1199, ["75 GPD Booster","100 GPD Booster","300 GPD Booster","0.5 HP Pressure","1 HP Pressure","Submersible 0.5 HP","Self Priming","Diaphragm","Inline","Transfer","Mini DC"]],
  Filter: [299, ["Sediment","Pre Carbon","Post Carbon","RO Membrane 75 GPD","RO Membrane 100 GPD","UF Cartridge","Alkaline","Copper","Mineral","Inline Set","Spun PP"]],
  Spare: [99, ["UV Lamp","SMPS Adapter","Solenoid Valve","Float Valve","Flow Restrictor","Faucet Tap","Pipe 5m","Elbow Connector Set","Pre Filter Housing","Pressure Tank","TDS Meter"]],
};

export const products = Object.entries(groups).flatMap(([category, [base, names]]) =>
  names.map((n, i) => {
    const price = base + i * Math.round(base * 0.12);
    return {
      id: `${category}-${i + 1}`,
      name: `${n} ${category}`,
      category,
      price,
      dealerPrice: Math.round(price * 0.75),
      imageUrl: images[`${category}-${i + 1}`] || "",
    };
  })
);