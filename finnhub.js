import finnhub from "finnhub";

export async function finnhubQuote(symbol, env) {
    const finnhubClient = new finnhub.DefaultApi(env.FINNHUB_API_KEY);

    return new Promise((resolve, reject) => {
        finnhubClient.quote(symbol, (error, data) => {
            if (error) {
                reject(error);
            } else {
                console.log(data);

                const priceChange = data.c - data.pc;
                const percentChange = (priceChange / data.pc) * 100;

                console.log(`${symbol} ${percentChange.toFixed(2)}%`);
                
                resolve(`${symbol} ${percentChange.toFixed(2)}%`);
            }
        });
    });
}

export async function finnhubArticles(symbol, env) {
    const finnhubClient = new finnhub.DefaultApi(env.FINNHUB_API_KEY);

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/New_York",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    return new Promise((resolve, reject) => {
        finnhubClient.companyNews(symbol, today, today, (error, data) => {
            if (error) {
                reject(error);
            } else {
                resolve(data);
            }
        });
    });
}

/*
export async function finnhubStockSymbols(env) {
    const res = await fetch(`https://finnhub.io/api/v1/stock/symbol?exchange=US&token=${env.FINNHUB_API_KEY}`);

    return res.json();
}
*/