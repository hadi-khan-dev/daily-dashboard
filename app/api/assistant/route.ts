import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

import { ASSISTANT_SYSTEM_PROMPT } from "@/lib/assistant/context";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json(
      {
        error:
          "AI assistant is not configured. Add OPENAI_API_KEY in Vercel environment variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      question?: string;
      context?: string;
    };

    const question = body.question?.trim();
    const context = body.context?.trim();

    if (!question) {
      return Response.json({ error: "Question is required" }, { status: 400 });
    }
    if (!context) {
      return Response.json({ error: "Context is required" }, { status: 400 });
    }

    const openai = createOpenAI({ apiKey });

    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      system: ASSISTANT_SYSTEM_PROMPT,
      prompt: `Dashboard data:\n\n${context}\n\n---\n\nUser question: ${question}`,
      maxOutputTokens: 600,
    });

    return Response.json({ answer: text });
  } catch (error) {
    console.error("Assistant error:", error);
    return Response.json(
      { error: "Failed to get a response. Please try again." },
      { status: 500 }
    );
  }
}
