const mqtt = require('mqtt');
const config = require('./config');

function generateReading() {

  const voltage = parseFloat((3.2 + Math.random() * 1.0).toFixed(2));

  const temperature = parseFloat((20 + Math.random() * 30).toFixed(1));

  const chargeCycles = Math.floor(Math.random() * 900);

  const stateOfCharge = parseFloat((20 + Math.random() * 80).toFixed(1));

  return {
    batteryId: config.batteryId,
    voltage,
    temperature,
    chargeCycles,
    stateOfCharge,
    timestamp: new Date().toISOString(), 
  };
}

console.log(`Connecting to broker at ${config.brokerUrl}...`);
const client = mqtt.connect(config.brokerUrl);

client.on('connect', () => {
  console.log('Connected to MQTT broker.');
  console.log(`Publishing to topic: "${config.topic}" every ${config.intervalMs / 1000}s\n`);

  publishReading();

  setInterval(publishReading, config.intervalMs);
});

function publishReading() {
  const reading = generateReading();

  const payload = JSON.stringify(reading);

  client.publish(config.topic, payload, (err) => {
    if (err) {
      console.error('Failed to publish:', err.message);
    } else {
      console.log('Published:', payload);
    }
  });
}

client.on('error', (err) => {
  console.error('MQTT connection error:', err.message);
  process.exit(1);
});