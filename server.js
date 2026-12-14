const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, "data", "db.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Get all menu items and reviews
app.get("/api/data", (req, res) => {
  res.json(readData());
});

// Add a menu item (admin demo)
app.post("/api/menu", (req, res) => {
  const { day, meal, name, description, available } = req.body;
  if (!day || !meal || !name) {
    return res.status(400).json({ message: "Day, meal and food name are required." });
  }
  const data = readData();
  const item = {
    id: Date.now().toString(),
    day, meal, name,
    description: description || "",
    available: Boolean(available)
  };
  data.menu.push(item);
  writeData(data);
  res.status(201).json(item);
});

// Update food item / availability
app.put("/api/menu/:id", (req, res) => {
  const data = readData();
  const item = data.menu.find(x => x.id === req.params.id);
  if (!item) return res.status(404).json({ message: "Food item not found." });
  Object.assign(item, req.body);
  writeData(data);
  res.json(item);
});

// Delete a menu item
app.delete("/api/menu/:id", (req, res) => {
  const data = readData();
  const before = data.menu.length;
  data.menu = data.menu.filter(x => x.id !== req.params.id);
  if (data.menu.length === before) return res.status(404).json({ message: "Food item not found." });
  writeData(data);
  res.json({ message: "Food item deleted." });
});

// Submit a student review
app.post("/api/reviews", (req, res) => {
  const { student, food, rating, comment } = req.body;
  const score = Number(rating);
  if (!student || !food || !Number.isInteger(score) || score < 1 || score > 5) {
    return res.status(400).json({ message: "Enter your name, food and a rating from 1 to 5." });
  }
  const data = readData();
  const review = {
    id: Date.now().toString(),
    student, food, rating: score,
    comment: comment || "",
    date: new Date().toISOString()
  };
  data.reviews.unshift(review);
  writeData(data);
  res.status(201).json(review);
});

// Demo admin login. Replace with secure authentication before public deployment.
app.post("/api/admin-login", (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "mess123") {
    return res.json({ success: true });
  }
  res.status(401).json({ message: "Incorrect username or password." });
});

app.listen(PORT, () => {
  console.log(`Hostel Mess Menu Rater running at http://localhost:${PORT}`);
});