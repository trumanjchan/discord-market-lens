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

		return new Response("Not Found", {
			status: 404,
		});
	},
};