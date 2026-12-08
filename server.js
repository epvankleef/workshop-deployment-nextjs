// Opstartbestand voor productie.
//
// Plesk start de app via Phusion Passenger en heeft één JavaScript-bestand nodig
// dat een webserver start: dit bestand ("Application startup file" in Plesk).
// Passenger regelt zelf de poort; lokaal luistert de app op poort 3000.
//
// Let op: eerst "npm run build" draaien, anders is er niets om te starten.

const { createServer } = require('node:http');
const next = require('next');

const port = parseInt(process.env.PORT || '3000', 10);
const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => handle(req, res)).listen(port, () => {
      console.log(`> Reactietijd-race draait op http://localhost:${port}`);
    });
  })
  .catch((fout) => {
    console.error('Starten mislukt. Is "npm run build" uitgevoerd?');
    console.error(fout);
    process.exit(1);
  });
