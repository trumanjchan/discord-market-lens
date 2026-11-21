import nacl from "tweetnacl";
import { askGroq } from "./groq.js";

export default {
	async fetch(request, env) {
		const url = new URL(request.url);

		if (url.pathname === "/") {
			return new Response("Hello World!");
		}

		if (url.pathname === "/groq") {
			const answer = await askGroq("ping", env);

			return new Response(answer);
		}

		if (url.pathname === "/api/interactions") {
			if (request.method !== "POST") {
				return new Response("Method Not Allowed", {
					status: 405,
				});
			}

			const signature = request.headers.get("X-Signature-Ed25519");
			const timestamp = request.headers.get("X-Signature-Timestamp");

			if (!signature || !timestamp) {
				return new Response("Missing Discord signature headers", {
					status: 401,
				});
			}

			const body = await request.text();

			const isVerified = nacl.sign.detached.verify(
				Buffer.from(timestamp + body),
				Buffer.from(signature, "hex"),
				Buffer.from(env.DISCORD_PUBLIC_KEY, "hex")
			);

			if (!isVerified) {
				return new Response("Invalid request signature", {
					status: 401,
				});
			}

			const interaction = JSON.parse(body);
			if (interaction.type === 1) {
				return Response.json({ type: 1 });
			}
		}

		return new Response("Not Found", {
			status: 404,
		});
	},
};