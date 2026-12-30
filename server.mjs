import { createServer } from "https";
import { readFileSync } from "fs";
import next from "next";

const dev = true;
const hostname = "0.0.0.0";
const port = 3000;

const app = next({
  dev,
  hostname,
  port,
});

const handle = app.getRequestHandler();

const httpsOptions = {
  key: readFileSync("./192.168.1.177+1-key.pem"),
  cert: readFileSync("./192.168.1.177+1.pem"),
};

await app.prepare();

createServer(httpsOptions, async (req, res) => {
  try {
    await handle(req, res);
  } catch (err) {
    console.error("NEXT HTTPS ERROR:", err);
    res.statusCode = 500;
    res.end("Internal server error");
  }
}).listen(port, hostname, () => {
  console.log("");
  console.log("==============================================");
  console.log(" KLICL DIGITAL MARKETPLACE - HTTPS DEV");
  console.log("==============================================");
  console.log("");
  console.log(` PC:   https://localhost:${port}`);
  console.log(` LAN:  https://192.168.1.177:${port}`);
  console.log("");
  console.log(" QR Scanner:");
  console.log(` https://192.168.1.177:${port}/staff/qr-scanner`);
  console.log("");
});