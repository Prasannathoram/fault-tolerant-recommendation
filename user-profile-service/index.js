const express = require("express");
const app = express();

let behavior = "normal";

app.use(express.json());

app.get("/profile/:userId", async (req, res) => {

  if (behavior === "fail") {
    return res.status(500).json({ error: "Failure" });
  }

  if (behavior === "slow") {
    await new Promise(r => setTimeout(r, 3000));
  }

  res.json({
    userId: req.params.userId,
    preferences: ["Action", "Sci-Fi"]
  });
});

app.post("/simulate/:mode", (req, res) => {
  behavior = req.params.mode;
  res.json({ behavior });
});

app.get("/health", (req, res) => res.send("OK"));

app.listen(8081);
