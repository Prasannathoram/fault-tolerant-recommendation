\# 🎬 Fault-Tolerant Movie Recommendation System



\### Circuit Breaker Pattern • Microservices • Dockerized Architecture



---



\## 📌 Project Overview



This project implements a \*\*fault-tolerant microservices-based movie recommendation system\*\* designed to prevent cascading failures in distributed environments.



The system uses the \*\*Circuit Breaker design pattern\*\* to monitor dependent services and automatically trigger fallback responses when failures, timeouts, or high error rates occur.



It demonstrates real-world resilience engineering practices used in modern cloud-native applications such as Netflix, Amazon, and Uber.



---



\## 🎯 Objective



To build a resilient recommendation platform that:



\* Prevents cascading failures

\* Handles slow or failing dependencies

\* Provides graceful degradation

\* Recovers automatically after failures

\* Exposes observability metrics

\* Runs fully containerized via Docker



---



\## 🧱 System Architecture



The system consists of \*\*four microservices\*\*:



| Service                | Role                           |

| ---------------------- | ------------------------------ |

| recommendation-service | Main API \& orchestrator        |

| user-profile-service   | Provides user preferences      |

| content-service        | Provides movie metadata        |

| trending-service       | Final fallback recommendations |



Communication occurs via HTTP inside a Docker network.



---



\## 🔌 Circuit Breaker Behavior



Each dependency call is protected by a circuit breaker with the following states:



| State     | Behavior                       |

| --------- | ------------------------------ |

| CLOSED    | Normal operation               |

| OPEN      | Fail-fast, no downstream calls |

| HALF-OPEN | Trial recovery requests        |



Configuration:



\* Request timeout: \*\*2 seconds\*\*

\* Failure threshold: \*\*50%\*\*

\* Consecutive timeout threshold: \*\*5\*\*

\* Reset timeout: \*\*30 seconds\*\*

\* Trial requests: \*\*3\*\*



---



\## 🐳 Containerization



All services are containerized and orchestrated using \*\*Docker Compose\*\*.



\### Services Defined



\* recommendation-service (Port 8080)

\* user-profile-service

\* content-service

\* trending-service



Each service includes health checks and startup dependencies.



---



\## 🌍 Environment Configuration



`.env.example`



```env

API\_PORT=8080

USER\_PROFILE\_URL=http://user-profile-service:8081

CONTENT\_URL=http://content-service:8082

TRENDING\_URL=http://trending-service:8083

```



---



\# 🚀 How to Run the Project



\### 1️⃣ Clone Repository



```bash

git clone <your-repo-url>

cd fault-tolerant-recommendation

```



---



\### 2️⃣ Start Services



```bash

docker-compose up --build

```



Wait until all containers show \*\*healthy\*\*.



---



\### 3️⃣ Verify Running Containers



```bash

docker ps

```



---



\# 🧪 Endpoint Testing Guide



---



\## 1️⃣ Health Check



\*\*Endpoint\*\*



```

GET /health

```



\*\*Test\*\*



```bash

curl localhost:8080/health

```



\*\*Expected\*\*



```

OK

```



---



\## 2️⃣ Normal Recommendations



\*\*Endpoint\*\*



```

GET /recommendations/{userId}

```



\*\*Browser\*\*



```

http://localhost:8080/recommendations/123

```



\*\*Response\*\*



```json

{

&nbsp; "userPreferences": {

&nbsp;   "userId": "123",

&nbsp;   "preferences": \["Action","Sci-Fi"]

&nbsp; },

&nbsp; "recommendations": \[

&nbsp;   { "movieId": 101, "title": "Inception" },

&nbsp;   { "movieId": 102, "title": "The Dark Knight" }

&nbsp; ]

}

```



✔ Combined response verified.



---



\## 3️⃣ Simulation Endpoints



Used to control dependency behavior.



\### User Profile



```bash

POST /simulate/fail

POST /simulate/slow

POST /simulate/normal

```



Example:



```bash

docker exec -it fault-tolerant-recommendation-user-profile-service-1 \\

curl -X POST localhost:8081/simulate/fail

```



---



\### Content Service



```bash

docker exec -it fault-tolerant-recommendation-content-service-1 \\

curl -X POST localhost:8082/simulate/slow

```



---



\# 🔥 Circuit Breaker Testing



---



\## 4️⃣ Graceful Degradation



Scenario: User service fails.



\*\*Result\*\*



```json

"preferences":\["Comedy","Family"],

"fallback\_triggered\_for":"user-profile-service"

```



---



\## 5️⃣ Timeout Breaker



1\. Set service to slow (3s delay)

2\. Send 5 requests

3\. 6th request fails fast



Breaker opens due to timeouts.



---



\## 6️⃣ Failure Rate Breaker



1\. Set service to fail

2\. Send repeated requests

3\. Failure rate exceeds 50%

4\. Circuit opens



---



\## 7️⃣ Fail-Fast Behavior



Measured via:



```bash

time curl localhost:8080/recommendations/123

```



Response returns instantly (<50ms).



---



\## 8️⃣ Dual Failure Final Fallback



Scenario: Both dependencies fail.



\*\*Response\*\*



```json

{

&nbsp; "message": "Our recommendation service is temporarily degraded.",

&nbsp; "trending": \[

&nbsp;   { "movieId": 99, "title": "Trending Movie 1" }

&nbsp; ],

&nbsp; "fallback\_triggered\_for":

&nbsp;   "user-profile-service, content-service"

}

```



---



\## 9️⃣ HALF-OPEN Recovery



Steps:



1\. Force breaker OPEN

2\. Wait 30 seconds

3\. Restore service

4\. Send 3 trial requests

5\. Breaker transitions to CLOSED



---



\# 📊 Metrics Endpoint



\*\*Endpoint\*\*



```

GET /metrics/circuit-breakers

```



\*\*Browser\*\*



```

http://localhost:8080/metrics/circuit-breakers

```



\*\*Sample Response\*\*



```json

{

&nbsp; "userProfileCircuitBreaker": {

&nbsp;   "state": "CLOSED"

&nbsp; },

&nbsp; "contentCircuitBreaker": {

&nbsp;   "state": "OPEN"

&nbsp; }

}

```



Provides real-time breaker observability.



---



\# 🧩 Project Structure



```

fault-tolerant-recommendation/

│

├── recommendation-service/

├── user-profile-service/

├── content-service/

├── trending-service/

│

├── docker-compose.yml

├── .env.example

└── README.md

```



---



\# 🛠️ Tech Stack



\* Node.js

\* Express.js

\* Opossum (Circuit Breaker)

\* Docker

\* Docker Compose

\* REST APIs



---



\# 🧠 Key Concepts Demonstrated



\* Microservices Architecture

\* Circuit Breaker Pattern

\* Timeout Handling

\* Failure Rate Monitoring

\* Fail-Fast Protection

\* Graceful Degradation

\* Final Fallback Strategies

\* Observability \& Metrics

\* Container Orchestration



---



\# 📸 Testing Proof (Add Screenshots)



Include:



\* Normal recommendations

\* User fallback

\* Timeout test

\* OPEN breaker metrics

\* HALF-OPEN metrics

\* CLOSED recovery

\* Dual fallback trending



---



\# 🏁 Conclusion



This project demonstrates how distributed systems maintain availability despite partial failures using resilience patterns like circuit breakers and fallback strategies.



It simulates real-world production fault tolerance used in cloud-native platforms.



---



\*\*Author:\*\* Prasanna

\*\*Domain:\*\* Backend Development • Cloud Computing • System Design



---



