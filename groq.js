import OpenAI from "openai";

export async function processQuestion(prompt, env) {
    const client = new OpenAI({
        apiKey: env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1",
        maxRetries: 0,
    });

    const response = await client.responses.create({
        model: "openai/gpt-oss-20b",
        instructions: `You are a helpful Discord assistant. Answer the user's question directly and concisely.

        - Aim for 3-6 sentences when appropriate.
        - Keep answers under 1500 characters, including spaces.
        - Avoid unnecessary introductions, repetition, and filler.
        - Use bullet points when they make the answer easier to read.
        - If the question requires a detailed answer, prioritize the most important information while staying within the character limit.`,
        input: prompt,
        max_output_tokens: 600,
    });

    return response.output_text;
}

export async function sendDiscordResponse(interaction, answer) {
    const url = `https://discord.com/api/v10/webhooks/${interaction.application_id}/${interaction.token}/messages/@original`;

    const response = await fetch(url, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            content: answer,
        }),
    });

    if (!response.ok) {
        const errorDetails = await response.text();

        console.error("Discord API error:", errorDetails);

        throw new Error(`Discord error: ${response.status} - ${errorDetails}`);
    }

    return response;
}