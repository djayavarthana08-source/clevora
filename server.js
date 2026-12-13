const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, "public");
const dataDir = path.join(__dirname, "data");
const leadsFile = path.join(dataDir, "leads.json");

app.use(express.json());
app.use(express.static(publicDir, { maxAge: "1h" }));

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(leadsFile)) fs.writeFileSync(leadsFile, "[]", "utf8");

app.post("/api/contact", (req, res) => {
  const { name, email, phone, service, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ message: "Please provide your name, email and message." });
  }

  const lead = {
    id: Date.now().toString(),
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone || "").trim(),
    service: String(service || "Not specified").trim(),
    message: String(message).trim(),
    createdAt: new Date().toISOString()
  };

  try {
    const leads = JSON.parse(fs.readFileSync(leadsFile, "utf8"));
    leads.push(lead);
    fs.writeFileSync(leadsFile, JSON.stringify(leads, null, 2), "utf8");
    res.status(201).json({ message: "Thanks! Your enquiry has been received." });
  } catch (error) {
    console.error("Could not save enquiry:", error);
    res.status(500).json({ message: "Sorry, something went wrong. Please try again." });
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("*", (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Clevora website running at http://localhost:${PORT}`);
});
