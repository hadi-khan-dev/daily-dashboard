import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

import { ASSISTANT_SYSTEM_PROMPT } from "@/lib/assistant/context";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }

  try {
    return JSON.stringify(error);
  } catch {
    return "Unknown error";
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  const modelName = process.env.OPENAI_MODEL || "gpt-4o-mini";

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
      model: openai(modelName),
      system: ASSISTANT_SYSTEM_PROMPT,
      prompt: `Dashboard data:\n\n${context}\n\n---\n\nUser question: ${question}`,
      maxOutputTokens: 600,
    });

    return Response.json({ answer: text });
  } catch (error) {
    const message = getErrorMessage(error);
    console.error("Assistant error:", error);
    return Response.json(
      {
        error: `OpenAI request failed (${modelName}): ${message}`,
      },
      { status: 500 }
    );
  }
}
