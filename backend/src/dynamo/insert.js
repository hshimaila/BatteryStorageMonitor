// insert.js
// Saves one telemetry reading to the DynamoDB table.

const { PutCommand } = require('@aws-sdk/lib-dynamodb');
const docClient = require('./client');

async function insertReading(reading) {
  const command = new PutCommand({
    TableName: process.env.DYNAMODB_TABLE,

    // 'Item' is the record we're saving.
    // We spread the reading object (voltage, temp, etc.)
    // and add an 'alerts' field so we can query bad readings later.
    Item: {
      ...reading,
      alerts: reading.alerts || [],
    },
  });

  // 'await' means "wait for this to finish before moving on"
  // DynamoDB operations are async — they go over the network
  await docClient.send(command);
}

module.exports = { insertReading };