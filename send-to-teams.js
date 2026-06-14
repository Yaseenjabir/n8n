const readline = require('readline');
const http = require('http');

const N8N_WEBHOOK_URL = 'http://localhost:5678/webhook/18e37a25-d955-4cda-acac-883d9f3df8c6';
const N8N_USERS_WEBHOOK_URL = 'http://localhost:5678/webhook/users-webhook';

const DUMMY_USERS = [
  { id: 1, name: 'Yaseen Jabir',  role: 'Engineer',  status: 'active' },
  { id: 2, name: 'Fateha Rashid', role: 'Manager',   status: 'active' },
  { id: 3, name: 'Kashan Zafar',  role: 'Designer',  status: 'inactive' },
  { id: 4, name: 'Hamza Arshad',  role: 'DevOps',    status: 'active' },
];

function postToN8n(webhookUrl, body) {
  const data = JSON.stringify(body);
  const url = new URL(webhookUrl);

  const options = {
    hostname: url.hostname,
    port: url.port || 80,
    path: url.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
    },
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let resp = '';
      res.on('data', (chunk) => (resp += chunk));
      res.on('end', () => resolve(res.statusCode));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// HTTP server for the /users route
const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/users') {
    console.log('\nSending users array to n8n...');
    try {
      const status = await postToN8n(N8N_USERS_WEBHOOK_URL, { users: DUMMY_USERS });
      console.log(`n8n responded with ${status}`);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ sent: DUMMY_USERS.length, status }));
    } catch (err) {
      res.writeHead(500);
      res.end(JSON.stringify({ error: err.message }));
    }
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(3000, () => {
  console.log('HTTP server running at http://localhost:3000');
  console.log('  GET http://localhost:3000/users  → sends users array to n8n\n');
});

// Terminal prompt for plain messages
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt() {
  rl.question('Message: ', async (text) => {
    if (text.trim() === 'exit') {
      console.log('Bye.');
      rl.close();
      server.close();
      return;
    }
    try {
      const status = await postToN8n(N8N_WEBHOOK_URL, { text: text.trim() });
      console.log(status === 200 ? 'Sent to Teams.' : `n8n responded with ${status}`);
    } catch (err) {
      console.error('Error:', err.message);
    }
    prompt();
  });
}

console.log('Type a message and press Enter to send it to Teams. Type "exit" to quit.');
prompt();
