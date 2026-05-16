// broadcaster.js
// Keeps track of all WebSocket clients currently connected
// and provides a function to send data to all of them at once.

const WebSocket = require('ws');

let wss = null; // will hold the WebSocket server instance

function initWebSocket(server) {
  // Attach the WebSocket server to the existing HTTP server
  // so both run on the same port
  wss = new WebSocket.Server({ server });

  wss.on('connection', (socket) => {
    console.log('Frontend client connected via WebSocket');

    socket.on('close', () => {
      console.log('Frontend client disconnected');
    });
  });

  console.log('WebSocket server ready');
}

function broadcast(data) {
  if (!wss) return;

  // JSON.stringify turns the JS object into a string for transmission
  const payload = JSON.stringify(data);

  // wss.clients is the set of all currently connected sockets
  wss.clients.forEach((client) => {
    // OPEN means the connection is still active (not disconnected or closing)
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

module.exports = { initWebSocket, broadcast };