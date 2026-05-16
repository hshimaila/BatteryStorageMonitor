// thresholds.js
// Defines the safe operating ranges for a lithium battery.
// If any reading falls outside these, we flag it as an alert.

const THRESHOLDS = {
  voltage: { min: 3.2, max: 4.2 },       // Volts — below 3.2V is danger, above 4.2V is overcharge
  temperature: { min: 0, max: 45 },       // Celsius — above 45°C risks thermal runaway
  chargeCycles: { max: 800 },             // Cycles — above 800 means the battery is aging badly
  stateOfCharge: { min: 15 },             // Percent — below 15% is deep discharge, harmful long-term
};

// Takes a reading object and returns an array of alert strings.
// Empty array = everything is fine.
function checkAlerts(reading) {
  const alerts = [];

  if (reading.voltage < THRESHOLDS.voltage.min) {
    alerts.push(`LOW VOLTAGE: ${reading.voltage}V (min ${THRESHOLDS.voltage.min}V)`);
  }
  if (reading.voltage > THRESHOLDS.voltage.max) {
    alerts.push(`HIGH VOLTAGE: ${reading.voltage}V (max ${THRESHOLDS.voltage.max}V)`);
  }
  if (reading.temperature > THRESHOLDS.temperature.max) {
    alerts.push(`HIGH TEMP: ${reading.temperature}°C (max ${THRESHOLDS.temperature.max}°C)`);
  }
  if (reading.chargeCycles > THRESHOLDS.chargeCycles.max) {
    alerts.push(`CYCLE WEAR: ${reading.chargeCycles} cycles (max ${THRESHOLDS.chargeCycles.max})`);
  }
  if (reading.stateOfCharge < THRESHOLDS.stateOfCharge.min) {
    alerts.push(`LOW CHARGE: ${reading.stateOfCharge}% (min ${THRESHOLDS.stateOfCharge.min}%)`);
  }

  return alerts;
}

module.exports = { checkAlerts, THRESHOLDS };