// Based on https://github.com/MercuryWorkshop/Scramjet-App (AGPL-3.0), modified
// for Rogels Cool Games: game-site allowlist, /go/ links and a health check.
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { server as wisp, logging } from "@mercuryworkshop/wisp-js/server";
import Fastify from "fastify";
import fastifyStatic from "@fastify/static";

import { scramjetPath } from "@mercuryworkshop/scramjet/path";
import { libcurlPath } from "@mercuryworkshop/libcurl-transport";
import { baremuxPath } from "@mercuryworkshop/bare-mux/node";

import { buildAllowlist, hostFromPath, isAllowed } from "./allowlist.js";

const publicPath = fileURLToPath(new URL("../public/", import.meta.url));
const allowlist = buildAllowlist(process.env.ALLOWED_HOSTS);

logging.set_level(logging.NONE);
Object.assign(wisp.options, {
	allow_udp_streams: false,
	allow_direct_ip: false,
	hostname_whitelist: allowlist,
	port_whitelist: [80, 443],
	dns_servers: ["1.1.1.3", "1.0.0.3"],
});

const fastify = Fastify({
	serverFactory: (handler) =>
		createServer()
			.on("request", (req, res) => {
				res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
				res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
				handler(req, res);
			})
			.on("upgrade", (req, socket, head) => {
				if (req.url.endsWith("/wisp/")) wisp.routeRequest(req, socket, head);
				else socket.end();
			}),
});

fastify.register(fastifyStatic, { root: publicPath, decorateReply: true });
for (const [prefix, root] of [
	["/scram/", scramjetPath],
	["/libcurl/", libcurlPath],
	["/baremux/", baremuxPath],
]) {
	fastify.register(fastifyStatic, { root, prefix, decorateReply: false });
}

fastify.get("/health", () => ({ ok: true }));

// Link format: /go/www.y8.com/any/page
fastify.get("/go/*", (req, reply) => {
	if (!isAllowed(allowlist, hostFromPath(req.raw.url))) {
		return reply.code(403).type("text/html").sendFile("blocked.html");
	}
	return reply.sendFile("go.html");
});

fastify.setNotFoundHandler((req, reply) =>
	reply.code(404).type("text/plain").send("Page not found.")
);

for (const signal of ["SIGINT", "SIGTERM"]) {
	process.on(signal, () => {
		fastify.close();
		process.exit(0);
	});
}

const port = Number.parseInt(process.env.PORT, 10) || 8080;
await fastify.listen({ port, host: "0.0.0.0" });
console.log(`Listening on port ${port}`);
