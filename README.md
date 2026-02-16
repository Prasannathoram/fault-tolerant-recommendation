# Fault-Tolerant Movie Recommendation System

A microservices-based movie recommendation system implementing the Circuit Breaker design pattern to prevent cascading failures and ensure high availability in distributed systems.

---

## Project Objective

This project demonstrates how to build a resilient backend system that:

- Handles dependency failures gracefully
- Prevents cascading outages
- Implements circuit breaker state transitions
- Provides fallback responses
- Recovers automatically after failures
- Exposes observability metrics
- Runs fully containerized using Docker

---

## System Architecture

The system consists of four microservices:

1. recommendation-service → Main API & orchestrator  
2. user-profile-service → Provides user preferences  
3. content-service → Provides movie metadata  
4. trending-service → Final fallback provider  

All services communicate via HTTP inside a Docker network.

---

## Circuit Breaker States

CLOSED  
Normal operation. Requests pass to dependency.

OPEN  
Failures exceed threshold. Calls blocked (fail-fast).

HALF-OPEN  
Trial requests allowed to test recovery.

Configuration:

- Request timeout: 2 seconds  
- Failure rate threshold: 50%  
- Consecutive timeouts: 5  
- Reset timeout: 30 seconds  
- Trial requests: 3  

---

## Docker Setup

Start all services:

docker-compose up --build

Check running containers:

docker ps

Stop services:

docker-compose down

---

## Environment Variables

.env.example

API_PORT=8080  
USER_PROFILE_URL=http://user-profile-service:8081  
CONTENT_URL=http://content-service:8082  
TRENDING_URL=http://trending-service:8083  

---

# API Endpoints

Health Check:

GET /health  
http://localhost:8080/health

Recommendations:

GET /recommendations/{userId}  
http://localhost:8080/recommendations/123

Metrics:

GET /metrics/circuit-breakers  
http://localhost:8080/metrics/circuit-breakers

---

# Simulation Endpoints

Used to simulate dependency behavior.

User Profile Service:

POST /simulate/fail  
POST /simulate/slow  
POST /simulate/normal  

Content Service:

POST /simulate/fail  
POST /simulate/slow  
POST /simulate/normal  

---

# Complete Testing Commands Guide

Follow the commands below to test the entire system from start to end.

Make sure containers are running before testing.

---

## 1. Health Check

curl localhost:8080/health

Expected Output:

OK

---

## 2. Normal Recommendations

curl localhost:8080/recommendations/123

Expected:

Personalized recommendations with no fallback.

---

## 3. Simulate User Profile Failure

docker exec -it fault-tolerant-recommendation-user-profile-service-1 \
curl -X POST localhost:8081/simulate/fail

Test:

curl localhost:8080/recommendations/123

Expected:

Default preferences fallback triggered.

---

## 4. Restore User Profile Service

docker exec -it fault-tolerant-recommendation-user-profile-service-1 \
curl -X POST localhost:8081/simulate/normal

---

## 5. Simulate Slow Response (Timeout Test)

docker exec -it fault-tolerant-recommendation-user-profile-service-1 \
curl -X POST localhost:8081/simulate/slow

Send multiple requests:

for i in {1..5}
do
  curl localhost:8080/recommendations/123
done

The circuit breaker should OPEN after repeated timeouts.

---

## 6. Verify Fail-Fast Behavior

time curl localhost:8080/recommendations/123

Expected:

Fast response (<50ms) because breaker is OPEN.

---

## 7. Failure Rate Breaker Test

Simulate content service failure:

docker exec -it fault-tolerant-recommendation-content-service-1 \
curl -X POST localhost:8082/simulate/fail

Send multiple requests:

for i in {1..10}
do
  curl -s localhost:8080/recommendations/123 > /dev/null
done

Breaker should OPEN after failure threshold exceeded.

---

## 8. Dual Service Failure (Final Fallback)

docker exec -it fault-tolerant-recommendation-user-profile-service-1 \
curl -X POST localhost:8081/simulate/fail

docker exec -it fault-tolerant-recommendation-content-service-1 \
curl -X POST localhost:8082/simulate/fail

Test:

curl localhost:8080/recommendations/123

Expected:

Trending movies fallback response.

---

## 9. Restore Both Services

docker exec -it fault-tolerant-recommendation-user-profile-service-1 \
curl -X POST localhost:8081/simulate/normal

docker exec -it fault-tolerant-recommendation-content-service-1 \
curl -X POST localhost:8082/simulate/normal

---

## 10. HALF-OPEN Recovery Test

Wait 30 seconds after breaker OPEN.

Send trial requests:

curl localhost:8080/recommendations/123  
curl localhost:8080/recommendations/123  
curl localhost:8080/recommendations/123  

Breaker should transition to CLOSED.

---

## 11. Metrics Endpoint

curl localhost:8080/metrics/circuit-breakers

Browser:

http://localhost:8080/metrics/circuit-breakers

Shows breaker states:

CLOSED / OPEN / HALF_OPEN

---

# Browser Testing Links

Health:

http://localhost:8080/health

Recommendations:

http://localhost:8080/recommendations/123

Metrics:

http://localhost:8080/metrics/circuit-breakers

---

# Project Structure

fault-tolerant-recommendation/

recommendation-service/  
user-profile-service/  
content-service/  
trending-service/  

docker-compose.yml  
.env.example  
README.md  

---

# Tech Stack

Node.js  
Express.js  
Opossum (Circuit Breaker Library)  
Docker  
Docker Compose  

---

# Concepts Demonstrated

Microservices Architecture  
Circuit Breaker Pattern  
Timeout Handling  
Failure Thresholds  
Graceful Degradation  
Fail-Fast Protection  
Observability Metrics  
Container Orchestration  

---

# Author

Prasanna  
Backend Development | Cloud Computing | System Design
