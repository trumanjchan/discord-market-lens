# Discord Market Lens

As a daily user, I've always wanted to build a Discord bot. Every day, I want to know why certain stocks go up or down.

Market Lens is a serverless Discord bot hosted on a Cloudflare Worker, that takes in slash commands such as `/ask (question)` or `/explain (ticker)`.

<div align="center">
  <img src="assets/Market_Lens.png" alt="Market Lens slash comamnds" width="30%">
</div>

The ask command allows users to ask any question to the LLM model using Groq API as if they were prompting ChatGPT or Google.

The explain command takes in a ticker symbol that is searched against a bundled json file full of supported U.S. stock symbols. If there is no exact match, run custom simple Damerau-Levenshtein on the input and return a list of distance 1 tickers. If there is an exact match, but there are no articles on the ticker for the day found through Alpaca News API and Finnhub API, then there is no context. If there is context then the LLM is fed the datasets, stock percent change, and prompted to explain the day's percent change prioritizing
- Directly mentions the company or ticker.
- Earnings, guidance, analyst upgrades/downgrades.
- Major contracts, acquisitions, partnerships.
- Regulatory announcements or litigation.
- Significant product announcements.
- Articles published around the time of the unusual price movement.

[Watch Demo Video](https://youtu.be/EQbiCqPltI0?si=VF9nXslXKnXtqUIU)

## Tech Stack
- Discord API - slash commands, interation responses
- Alpaca News API - stock articles
- Finnhub API - stock percent change, stock articles
- Groq API - stock movement LLM analysis
- Cloudflare Workers - serverless deployment
- JavaScript

### Considerations
- Initially used Alpaca Trade API for percent change (snapshot endpoint), but they don't allow OTC tickers at all on free plan. Switched to Finnhub for more ticker coverage.
- Didn't want an always-on server to keep costs at $0. Went serverless (Cloudflare Workers), which also moved me away from using discord.js and instead use the Discord API through fetches.
- Bundled the json of supported stock symbols because of strict licensing.