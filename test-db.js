const { Client } = require('pg');
const client = new Client({
  user: 'dbuser',
  host: '127.0.0.1',
  database: 'weighing_scale',
  password: 'dbpass123',
  port: 5432,
});
client.connect()
  .then(() => {
    console.log('Connected successfully');
    process.exit(0);
  })
  .catch(err => {
    console.error('Connection error', err.stack);
    process.exit(1);
  });
