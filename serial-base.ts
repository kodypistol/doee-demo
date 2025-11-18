import express from "express";
import { SerialPort } from "serialport";
import { ReadlineParser } from "@serialport/parser-readline";

const PORT = 3000;
const SERIAL_PORT = "/dev/tty.usbmodem2101";
const BAUD_RATE = 9600;

const app = express();
const serialPort = new SerialPort({
  path: SERIAL_PORT,
  baudRate: BAUD_RATE,
});

const parser = serialPort.pipe(new ReadlineParser({ delimiter: "\n" }));

app.use(express.static("public"));

app.get("/api/log", (req, res) => {
  const message = JSON.stringify({ log: "salut " });
  console.log("envoyé à arduino");
  serialPort.write(`${message}\n`);
  res.json({ sent: true });
});

parser.on("data", (data: string) => {
  console.log("reçu de arduino: ", data);
});

app.listen(PORT);
