// client.js
// Creates a DynamoDB Document Client pointed at DynamoDB Local.
// When deploying to real AWS later, just remove the endpoint
// and credentials lines — everything else stays the same.

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');

const config = {
  region: process.env.AWS_REGION,
};

// If DYNAMODB_ENDPOINT is set in .env, use local DynamoDB.
// If not set (i.e. in real AWS deployment), skip this block.
if (process.env.DYNAMODB_ENDPOINT) {
  config.endpoint = process.env.DYNAMODB_ENDPOINT;
  config.credentials = {
    accessKeyId: 'fake',      // DynamoDB Local doesn't validate credentials
    secretAccessKey: 'fake',
  };
}

const raw = new DynamoDBClient(config);
const docClient = DynamoDBDocumentClient.from(raw);

module.exports = docClient;