# Smart Battery Monitor

A full-stack IoT dashboard for real-time battery telemetry monitoring. Simulates a physical battery sensor publishing data over MQTT, processes and stores readings in DynamoDB, and streams live data to a Next.js dashboard via WebSockets.

![Smart Battery Monitor](https://img.shields.io/badge/Smart%20Battery%20Monitor-IoT%20Dashboard-f59e0b?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MQTT](https://img.shields.io/badge/MQTT-660066?style=for-the-badge&logo=mqtt&logoColor=white)
![DynamoDB](https://img.shields.io/badge/DynamoDB-4053D6?style=for-the-badge&logo=amazondynamodb&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
---

## What it does

- **Simulated IoT sensor** publishes battery telemetry (voltage, temperature, state of charge, charge cycles) every 5 seconds via MQTT
- **Node.js backend** subscribes to MQTT, runs threshold checks, stores every reading in DynamoDB, and broadcasts live data over WebSockets
- **Next.js dashboard** displays live charts, metric cards with health indicators, a real-time alert panel, and a historical data query with date range filtering

---

## Architecture
```
Sensor (MQTT publisher)
│
▼
MQTT Broker (Mosquitto)
│
▼
Node.js + Express backend
├── Alert checker (voltage, temperature, cycles, SoC thresholds)
├── DynamoDB insert (every reading persisted)
└── WebSocket broadcaster
│
▼
Next.js frontend
├── Live metric cards
├── Voltage / Temperature / SoC charts (Recharts)
├── Real-time alert panel
└── Historical query (date range → DynamoDB)
```
---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, Tailwind CSS v4, Recharts |
| Backend | Node.js, Express, MQTT.js, ws |
| IoT simulation | MQTT.js publisher |
| Database | AWS DynamoDB (DynamoDB Local for development) |
| Messaging | MQTT (Eclipse Mosquitto via Docker) |
| Language | TypeScript (frontend), JavaScript (backend) |

---

## Alert thresholds

| Metric | Condition | Severity |
|---|---|---|
| Voltage | < 3.2V or > 4.2V | Critical |
| Temperature | > 45°C | Critical |
| State of charge | < 15% | Critical |
| Charge cycles | > 800 | Warning |

---

## Project structure

```
smart-battery-monitor/
├── sensor/               
│   ├── publisher.js        
│   └── config.js          
│
├── backend/               
│   └── src/
│       ├── server.js       
│       ├── mqtt/
│       │   └── subscriber.js      
│       ├── dynamo/
│       │   ├── client.js          
│       │   ├── insert.js         
│       │   └── query.js            
│       ├── websocket/
│       │   └── broadcaster.js      
│       └── alerts/
│           └── thresholds.js       
│
└── frontend/              
├── app/
│   ├── page.tsx       
│   └── globals.css     
├── components/
│   ├── StatusBar.tsx  
│   ├── MetricCard.tsx   
│   ├── TelemetryChart.tsx 
│   ├── AlertPanel.tsx   
│   └── HistoryFilter.tsx
├── hooks/
│   └── useTelemetry.ts 
└── lib/
└── thresholds.ts 

```

---

## Running locally

### Prerequisites

- Node.js v18+
- Docker Desktop

### 1. Start infrastructure

```bash
# MQTT broker
docker run -d --name mqtt-broker -p 1883:1883 eclipse-mosquitto

# DynamoDB Local
docker run -d --name dynamodb-local -p 8000:8000 \
  -v ~/dynamodb-data:/home/dynamodblocal/data \
  amazon/dynamodb-local \
  -jar DynamoDBLocal.jar -sharedDb -dbPath /home/dynamodblocal/data
```

### 2. Create DynamoDB table

```bash
aws dynamodb create-table \
  --table-name BatteryTelemetry \
  --attribute-definitions \
    AttributeName=batteryId,AttributeType=S \
    AttributeName=timestamp,AttributeType=S \
  --key-schema \
    AttributeName=batteryId,KeyType=HASH \
    AttributeName=timestamp,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localhost:8000
```

### 3. Start the sensor

```bash
cd sensor
npm install
node publisher.js
```

### 4. Start the backend

```bash
cd backend
npm install
npm run dev          # runs on http://localhost:4000
```

### 5. Start the frontend

```bash
cd frontend
npm install
npm run dev          # runs on http://localhost:3000
```

Open `http://localhost:3000` — the dashboard will begin receiving live data immediately.

---

## Key features

- **Auto-reconnecting WebSocket** — frontend reconnects automatically if the backend restarts
- **Rolling chart buffer** — displays the last 20 readings, updates in real time without page refresh
- **Threshold reference lines** — dashed lines on charts show safe operating boundaries
- **Colour-coded metrics** — cards shift from green → amber → red as values approach danger zones
- **Historical query** — query any date range from DynamoDB with colour-coded results table
- **Persistent local storage** — DynamoDB Local writes to disk so data survives container restarts

---

## 👩‍💻 Author

**Shimaila Hanif** 

[GitHub](https://github.com/hshimaila) · [LinkedIn](https://www.linkedin.com/in/shimaila-hanif-08ba1b262/)
