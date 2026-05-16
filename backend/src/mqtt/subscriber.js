// subscriber.js
// Connects to the MQTT broker, listens for battery telemetry,
// runs alert checks, saves to DynamoDB, and broadcasts to WebSocket clients.

const mqtt = require('mqtt');
const { checkAlerts } = require('../alerts/thresholds');
const { insertReading } = require('../dynamo/insert');
const { broadcast } = require('../websocket/broadcaster');

function startSubscriber() {
  const brokerUrl = process.env.MQTT_BROKER_URL;
  const topic = process.env.MQTT_TOPIC;

  console.log(`Connecting to MQTT broker at ${brokerUrl}...`);
  const client = mqtt.connect(brokerUrl);

  client.on('connect', () => {
    console.log('Subscribed to topic:', topic);
    // Subscribe tells the broker: "send me everything published on this topic"
    client.subscribe(topic);
  });

  // This fires every time a new message arrives on the subscribed topic
  client.on('message', async (topic, messageBuffer) => {
    try {
      // messageBuffer is raw bytes — parse it back to a JS object
      const reading = JSON.parse(messageBuffer.toString());

      // 1. Check if any values are outside safe ranges
      const alerts = checkAlerts(reading);
      const enrichedReading = { ...reading, alerts };

      // Log to terminal so you can watch it happen in real time
      if (alerts.length > 0) {
        console.log('ALERT:', alerts);
      } else {
        console.log('Reading OK:', reading.batteryId, '| V:', reading.voltage, '| T:', reading.temperature);
      }

      // 2. Save to DynamoDB
      await insertReading(enrichedReading);

      // 3. Push to any connected WebSocket clients (frontend)
      broadcast(enrichedReading);

    } catch (err) {
      console.error('Error processing message:', err.message);
    }
  });

  client.on('error', (err) => {
    console.error('MQTT error:', err.message);
  });
}

module.exports = { startSubscriber };