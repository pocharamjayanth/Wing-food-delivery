const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
require("dotenv").config();

const app = express();
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

app.use(cors());
app.use(express.json());

// Sign in / Create account (no OTP)
app.post("/api/auth", async (req, res) => {
  const { name, email } = req.body;
  try {
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const displayName = name?.trim() || email.split("@")[0] || "User";
      user = await prisma.user.create({
        data: {
          name: displayName,
          email,
          initials: displayName.slice(0, 2).toUpperCase(),
        },
      });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all orders
app.get("/api/orders", async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Place a new order
app.post("/api/orders", async (req, res) => {
  const { id, customerName, restaurantId, restaurantName, items, total, eta, address, payment } = req.body;
  try {
    const order = await prisma.order.create({
      data: {
        id,
        customerName,
        restaurantId,
        restaurantName,
        total,
        status: "Placed",
        eta,
        address,
        payment,
        items: {
          create: items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
        },
      },
      include: { items: true },
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Advance order status
app.patch("/api/orders/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status, eta } = req.body;
  try {
    const updated = await prisma.order.update({
      where: { id },
      data: { status, eta: eta || undefined },
      include: { items: true },
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Wing API running on http://localhost:${PORT}`));
