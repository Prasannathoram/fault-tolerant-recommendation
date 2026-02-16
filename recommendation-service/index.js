const express = require("express");
const axios = require("axios");
const CircuitBreaker = require("opossum");

const app = express();
app.use(express.json());

const USER_URL = process.env.USER_PROFILE_URL;
const CONTENT_URL = process.env.CONTENT_URL;
const TRENDING_URL = process.env.TRENDING_URL;

//////////////////////////////
// Circuit Breaker Config
//////////////////////////////

const options = {
  timeout: 2000,
  errorThresholdPercentage: 50,
  resetTimeout: 30000,
  rollingCountTimeout: 10000,
  rollingCountBuckets: 10,
  volumeThreshold: 5
};

//////////////////////////////
// Service Calls
//////////////////////////////

const getUserProfile = async (userId) => {
  const res = await axios.get(`${USER_URL}/profile/${userId}`);
  return res.data;
};

const getMovies = async () => {
  const res = await axios.get(`${CONTENT_URL}/movies`);
  return res.data;
};

//////////////////////////////
// Breakers
//////////////////////////////

const userBreaker = new CircuitBreaker(getUserProfile, options);
const contentBreaker = new CircuitBreaker(getMovies, options);

//////////////////////////////
// Fallbacks
//////////////////////////////

userBreaker.fallback((userId) => ({
  userId,
  preferences: ["Comedy", "Family"],
  fallback: true
}));

contentBreaker.fallback(() => ([
  { movieId: 201, title: "Fallback Movie", genre: "Comedy" }
]));

//////////////////////////////
// Recommendation Endpoint
//////////////////////////////

app.get("/recommendations/:userId", async (req, res) => {

  const userId = req.params.userId;

  try {

    const [user, movies] = await Promise.all([
      userBreaker.fire(userId),
      contentBreaker.fire()
    ]);

    // BOTH OPEN → FINAL FALLBACK
    if (userBreaker.opened && contentBreaker.opened) {

      const trending = await axios.get(
        `${TRENDING_URL}/trending`
      );

      return res.json({
        message:
          "Our recommendation service is temporarily degraded.",
        trending: trending.data,
        fallback_triggered_for:
          "user-profile-service, content-service"
      });
    }

    res.json({
      userPreferences: user,
      recommendations: movies,
      fallback_triggered_for:
        user.fallback ? "user-profile-service" : null
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//////////////////////////////
// Metrics Endpoint
//////////////////////////////

app.get("/metrics/circuit-breakers", (req, res) => {

  res.json({
    userProfileCircuitBreaker: {
      state: userBreaker.opened
        ? "OPEN"
        : userBreaker.halfOpen
        ? "HALF_OPEN"
        : "CLOSED",
      stats: userBreaker.status.stats
    },
    contentCircuitBreaker: {
      state: contentBreaker.opened
        ? "OPEN"
        : contentBreaker.halfOpen
        ? "HALF_OPEN"
        : "CLOSED",
      stats: contentBreaker.status.stats
    }
  });
});

app.get("/health", (req, res) => res.send("OK"));

app.listen(process.env.API_PORT || 8080);
