import finnhub from "finnhub";

export async function finnhubArticles(symbol, env) {
    const finnhubClient = new finnhub.DefaultApi(env.FINNHUB_API_KEY);

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/New_York",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    return new Promise((resolve, reject) => {
        finnhubClient.companyNews(symbol, today, today, (error, data, response) => {
            if (error) {
                reject(error);
            } else {
                resolve(data);
            }
        });
    });
}