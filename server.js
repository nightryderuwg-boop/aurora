import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import express from "express";
import { uvPath } from "@titaniumnetwork-dev/ultraviolet";
import { baremuxPath } from "@mercuryworkshop/bare-mux/node";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const here = dirname(fileURLToPath(import.meta.url));
const epoxyPath = join(here, "node_modules", "@mercuryworkshop", "epoxy-transport", "dist");
const app = express();
app.use(express.static(join(here, "public")));
app.use("/uv/", express.static(uvPath));
app.use("/epoxy/", express.static(epoxyPath));
app.use("/baremux/", express.static(baremuxPath));

// Blocking loopback/private addresses stops visitors from reaching your own network. Only set ALLOW_LOCAL=1 for local testing.
if (process.env.ALLOW_LOCAL) { wisp.options.allow_loopback_ips = true; wisp.options.allow_private_ips = true; }
const server = createServer(app);
server.on("upgrade", (req, socket, head) => {
  if (req.url.endsWith("/wisp/")) wisp.routeRequest(req, socket, head);
  else socket.end();
});
const port = Number(process.env.PORT) || 8080;
server.listen(port, () => console.log(`Aurora running at http://localhost:${port}`));
