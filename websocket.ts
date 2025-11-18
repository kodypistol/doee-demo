import { createServer } from "http";
import { readFileSync } from "fs";
import { WebSocketServer, WebSocket as WsWebsocket } from "ws";
import { SerialPort } from "serialport";
import { ReadlineParser } from "@serialport/parser-readline";

const PORT = 3000;
const SERIAL_PORT = "/dev/tty.usbmodem2101";
const BAUD_RATE = 9600;

const websocket = createServer((req, res) => {
  if (req.url === "/" || req.url === "index.html") {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(readFileSync("./public/index.html"));
  } else {
    res.writeHead(404);
    res.end("not found");
  }
});

const websocketServer = new WebSocketServer({ server: websocket });

const serialPort = new SerialPort({
  path: SERIAL_PORT,
  baudRate: BAUD_RATE,
});

const parser = serialPort.pipe(new ReadlineParser({ delimiter: "\n" }));

let connectedClients = new Set<WsWebsocket>();

websocketServer.on("connection", (socket) => {
  connectedClients.add(socket);

  console.log("1 client de connecté hop");

  socket.on("message", (message) => {
    const data = message.toString();
    console.log("client à arduino", data);
    serialPort.write(`${data}\n`);
  });

  socket.on("close", () => {
    connectedClients.delete(socket);
    console.log("ciao le client");
  });
});

parser.on("data", (data) => {
  console.log("arduino à clients", data);

  for (const client of connectedClients) {
    if (client.readyState === 1) {
      client.send(data);
    }
  }
});

websocket.listen(PORT, () => {
  console.log("server started", PORT);
});
