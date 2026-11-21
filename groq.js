import OpenAI from "openai";

export async function askGroq(prompt, env) {
    const client = new OpenAI({
        apiKey: env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1",
        maxRetries: 0,
    });

    const response = await client.responses.create({
        model: "openai/gpt-oss-20b",
        input: prompt,
    });

    return response.output_text;
}