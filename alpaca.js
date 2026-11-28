const options = (env) => ({
	method: 'GET',
	headers: {
		accept: 'application/json',
		'APCA-API-KEY-ID': env.ALPACA_API_KEY,
		'APCA-API-SECRET-KEY': env.ALPACA_API_SECRET
	}
});

export async function alpacaSnapshot(symbol, env) {
    const res = await fetch(`https://data.alpaca.markets/v2/stocks/${symbol}/snapshot?feed=iex`, options(env));

    const data = await res.json();

    let change = data.latestTrade.p - data.prevDailyBar.c;
    let changePercent = (change / data.prevDailyBar.c) * 100;

    return `${symbol.toUpperCase()} ${changePercent.toFixed(2)}%`;
}

export async function alpacaArticles(symbol, env) {
	const res = await fetch(`https://data.alpaca.markets/v1beta1/news?sort=desc&symbols=${symbol}&limit=50`, options(env));

    const data = await res.json();

	const news = data.news.map(article => article.summary).filter(summary => summary);

	return news;
}