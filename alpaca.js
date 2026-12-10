const options = (env) => ({
	method: 'GET',
	headers: {
		accept: 'application/json',
		'APCA-API-KEY-ID': env.ALPACA_API_KEY,
		'APCA-API-SECRET-KEY': env.ALPACA_API_SECRET
	}
});

export async function alpacaArticles(symbol, env) {
	const res = await fetch(`https://data.alpaca.markets/v1beta1/news?sort=desc&symbols=${symbol}&limit=50`, options(env));

    const data = await res.json();

	const news = data.news.map(article => ({
		url: article.url,
		summary: article.summary
	})).filter(article => article.summary);
	console.log(`Alpaca articles for ${symbol}`, news);

	return news;
}