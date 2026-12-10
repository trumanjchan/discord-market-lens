import nacl from "tweetnacl";
import { processQuestion, sendDiscordResponse } from "./groq.js";
import { finnhubQuote, finnhubArticles } from "./finnhub.js";
import { alpacaArticles } from "./alpaca.js";
import stockSymbols from "./US-stock-symbols_Nov2026.json";

function simpleDamerauLevenshtein(a, b) {
	const alength = a.length;
	const blength = b.length;

	var diffLength = Math.abs(alength - blength);
	var diffLengthCount = 0;
	var diffLetterCount = 0;

	// exactly 1 insertion or deletion, such as GOOGL vs GOOG
	if (diffLength === 1) {
		const longer = alength > blength ? a : b;
		const shorter = alength > blength ? b : a;

		var j = 0;
		var k = 0;

		while (j < longer.length && k < shorter.length) {
			if (longer[j] === shorter[k]) {
				j++;
				k++;
			} else {
				j++;
				diffLengthCount++;

				if (diffLengthCount > 1) return 0;
			}
		}

		if (diffLengthCount === 0) {
			diffLengthCount = 1;
		}
	}

	if (alength === blength) {
		// exactly 1 substitution, such as AAPL vs APPL
		for (let i = 0; i < alength; i++) {
			if (a[i] !== b[i]) {
				diffLetterCount++;
			}
		}

		// account for 2 adjacent substitutions as 1 adjacent transposition, such as DXYZ vs DYXZ
		// 1 adjacent transposition counts if the two adjacent letters are different, and all letters before and after the matched pair match
		if (diffLetterCount === 2) {
			for (let i = 0; i < alength - 1; i++) {
				if (a[i] === b[i+1] && b[i] === a[i+1] && 
					a[i] !== a[i+1] && 
            		a.slice(0, i) === b.slice(0, i) && 
            		a.slice(i+2) === b.slice(i+2)
				) {
					diffLetterCount = 1;
					break;
				}
			}
		}
	}

	if (diffLengthCount === 1 || diffLetterCount === 1) {
		return 1;
	}

	return 0;
}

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
							const input = interaction.data.options[0].value.trim().toUpperCase();

							const exactMatch = stockSymbols.find(stock =>
								stock.symbol === input
							);

							if (exactMatch) {
								const alpacaArticlesData = await alpacaArticles(exactMatch.symbol, env);
								console.log(`Alpaca articles for ${exactMatch.symbol}:`, alpacaArticlesData.length);
								const finnhubArticlesData = await finnhubArticles(exactMatch.symbol, env);
								console.log(`Finnhub articles for ${exactMatch.symbol}:`, finnhubArticlesData.length);

								if (alpacaArticlesData.length === 0 && finnhubArticlesData.length === 0) {
									answer = `No news articles found for ${exactMatch.symbol}.`;
								} else {
									const combinedNews = [...alpacaArticlesData, ...finnhubArticlesData];

									const uniqueNews = [
										...new Map(
											combinedNews.filter(article => article.summary).map(article => [article.summary.toLowerCase().trim().replace(/\s+/g, " "), article])
										).values()
									];
									const duplicatesRemoved = combinedNews.length - uniqueNews.length;
									console.log(`Total articles: ${combinedNews.length}`);
									console.log(`Duplicate articles removed: ${duplicatesRemoved}`);
									console.log(`Unique articles remaining: ${uniqueNews.length}`);

									const finnhubQuoteData = await finnhubQuote(exactMatch.symbol, env);

									answer = await processQuestion(`Explain the price movement of ${exactMatch.symbol} today based on the following stock data and news article summaries.
										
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
										${uniqueNews.map(article => article.summary).join("\n\n")}`, env);
								}
							} else {
								const matches = stockSymbols.map(stock => ({
									...stock,
									distance: simpleDamerauLevenshtein(input, stock.symbol)
								}))
								.filter(stock => stock.distance === 1);

								answer = `${input} not found. Did you mean...\n` + matches.map(match =>
									`• **${match.symbol}** - ${match.description}`
								).join("\n");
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