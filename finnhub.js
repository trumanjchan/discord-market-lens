export async function finnhubQuote(symbol, env) {
    const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${env.FINNHUB_API_KEY}`);

    const data = await res.json();

    console.log(data);

    const priceChange = data.c - data.pc;
    const percentChange = (priceChange / data.pc) * 100;

    console.log(`${symbol} ${percentChange.toFixed(2)}%`);

    return `${symbol} ${percentChange.toFixed(2)}%`;
}

export async function finnhubArticles(symbol, env) {
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/New_York",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const res = await fetch(`https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${today}&to=${today}&token=${env.FINNHUB_API_KEY}`);

    const data = await res.json();

	const news = data
        .sort((a, b) => b.datetime - a.datetime)
        .slice(0, 150)
        .map(article => ({
		    url: article.url,
		    summary: article.summary
	    })).filter(article => article.summary);
	console.log(`Finnhub articles for ${symbol}`, news);

	return news;
}

/*
export async function finnhubStockSymbols(env) {
    const res = await fetch(`https://finnhub.io/api/v1/stock/symbol?exchange=US&token=${env.FINNHUB_API_KEY}`);

    return res.json();
}
*/