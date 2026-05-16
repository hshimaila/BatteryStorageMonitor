// query.js
// Queries DynamoDB for all readings from a specific battery
// within a given time range. Used by the /history REST endpoint.

const { QueryCommand } = require('@aws-sdk/lib-dynamodb');
const docClient = require('./client');

async function queryHistory({ batteryId, from, to }) {
  // 'from' and 'to' are ISO date strings e.g. "2025-05-01T00:00:00.000Z"
  // DynamoDB lets us filter on the sort key (timestamp) using
  // KeyConditionExpression — this is efficient, it doesn't scan the whole table

  const command = new QueryCommand({
    TableName: process.env.DYNAMODB_TABLE,

    // #b and #t are aliases because 'batteryId' and 'timestamp'
    // are reserved words in DynamoDB's expression syntax
    KeyConditionExpression: '#b = :batteryId AND #t BETWEEN :from AND :to',

    ExpressionAttributeNames: {
      '#b': 'batteryId',
      '#t': 'timestamp',
    },

    ExpressionAttributeValues: {
      ':batteryId': batteryId,
      ':from': from,
      ':to': to,
    },

    // Return oldest first — natural order for a time-series chart
    ScanIndexForward: true,
  });

  const result = await docClient.send(command);
  return result.Items;
}

module.exports = { queryHistory };