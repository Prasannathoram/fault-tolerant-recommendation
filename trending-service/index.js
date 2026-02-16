const express = require("express");
const app = express();

app.get("/trending", (req, res) => {
  res.json([
    { movieId: 99, title: "Trending Movie 1" },
    { movieId: 98, title: "Trending Movie 2" }
  ]);
});

app.get("/health", (req, res) => res.send("OK"));

app.listen(8083);
