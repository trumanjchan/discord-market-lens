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

	const news = data.news.map(article => article.summary).filter(summary => summary);

	return news;
}