const net = require('net');

const server = net.createServer((socket) => {
    console.log('Virtual scale connected!');

    const interval = setInterval(() => {
        // Generate a random weight between 1000 and 1050
        const weight = (Math.random() * 50 + 1000).toFixed(2);

        // Typical scale output format e.g., + 01024.50 kg\r\n
        socket.write(`+ ${weight.padStart(8, '0')} kg\r\n`);
    }, 500);

    socket.on('end', () => {
        clearInterval(interval);
        console.log('Virtual scale disconnected');
    });

    socket.on('error', (err) => {
        clearInterval(interval);
        console.error('Virtual scale socket error:', err.message);
    });
});

server.listen(4001, () => {
    console.log('Virtual scale running on TCP port 4001...');
    console.log('To use, set COM port to TCP/4001 in your handler or connect via telnet localhost 4001');
});
