aimport express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const BOT_TOKEN = process.env.BOT_TOKEN; // token disimpan aman di Render
if (!BOT_TOKEN) {
  console.error("BOT_TOKEN tidak ditemukan di environment variable");
  process.exit(1);
}

// Kirim pesan ke Telegram
async function sendMessage(chat_id, text) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id, text })
  });
  return res.json();
}

// Endpoint utama: kirim ke banyak grup
app.post("/sendMultiple", async (req, res) => {
  const { chatIds, text } = req.body;
  if (!Array.isArray(chatIds) || chatIds.length === 0) {
    return res.status(400).json({ ok: false, error: "chatIds harus array tidak kosong" });
  }
  if (!text) {
    return res.status(400).json({ ok: false, error: "text wajib diisi" });
  }

  const results = [];
  for (const id of chatIds) {
    try {
      const r = await sendMessage(id, text);
      results.push({ id, ok: r.ok });
    } catch (e) {
      results.push({ id, ok: false, error: e.message });
    }
  }
  res.json({ ok: true, results });
});

// Test endpoint
app.get("/", (req, res) => {
  res.send("Jasher server jalan ✅");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port " + PORT));