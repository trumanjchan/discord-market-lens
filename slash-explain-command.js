
import "dotenv/config";

const url = `https://discord.com/api/v10/applications/${process.env.DISCORD_CLIENT_ID}/commands`;

const response = await fetch(url, {
  method: "POST",
  headers: {
    Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "explain",
    description: "Explain the daily price movement of a stock",
    options: [
      {
        name: "ticker",
        description: "The ticker symbol to explain",
        type: 3,
        required: true,
      },
    ],
  }),
});

const result = await response.json();

console.log("Status:", response.status);
console.log("Response:", result);
