import nacl from "tweetnacl";
import { processQuestion, sendDiscordResponse } from "./groq.js";
import { finnhubQuote, finnhubArticles } from "./finnhub.js";
import { alpacaArticles } from "./alpaca.js";

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);

		if (url.pathname === "/") {
			return new Response("Hello World!");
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

			// Discord PING
			if (interaction.type === 1) {
				return Response.json({ type: 1 });
			}

			// Slash command
			if (interaction.type === 2) {
				const command = interaction.data.name;

				// Feed the prompt with percent change and article context to the LLM model and process the question in the background, sending the answer when ready
				ctx.waitUntil(
					(async () => {
						let answer;

						if (command === "ask") {
							const question = interaction.data.options[0].value;
							answer = await processQuestion(question, env);
						} else if (command === "explain") {
							const symbol = interaction.data.options[0].value.trim().toUpperCase();
							const alpacaArticlesData = await alpacaArticles(symbol, env);
							const finnhubArticlesData = await finnhubArticles(symbol, env);

							if (alpacaArticlesData.length === 0 && finnhubArticlesData.length === 0) {
								answer = `No news articles found for ${symbol}.`;
							} else {
								const finnhubQuoteData = await finnhubQuote(symbol, env);

								answer = await processQuestion(`Explain the price movement of ${symbol} today based on the following stock data and news article summaries.
									
									Prioritize:
									- Directly mentions the company or ticker.
									- Earnings, guidance, analyst upgrades/downgrades.
									- Major contracts, acquisitions, partnerships.
									- Regulatory announcements or litigation.
									- Significant product announcements.
									- Articles published around the time of the unusual price movement.

									Stock data:
									${finnhubQuoteData}

									News article summaries:
									${alpacaArticlesData.join("\n\n")}
									${finnhubArticlesData.map(article => article.summary).filter(summary => summary).join("\n\n")}`, env);
							}
						}

						await sendDiscordResponse(interaction, answer);
					})()
				);

				// Tell Discord we're processing the question
				return Response.json({
					type: 5
				});
			}
		}

		return new Response("Not Found", {
			status: 404,
		});
	},
};