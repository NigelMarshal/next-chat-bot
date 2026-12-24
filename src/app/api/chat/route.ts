import { openai } from "@ai-sdk/openai";
import {
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type ModelMessage,
} from "ai";
import { MAX_MESSAGE_LENGTH } from "../../message-limit";

export const dynamic = "force-dynamic";

const DEFAULT_MODEL = "gpt-6-luna";

// Every question sends the chat again, and OpenAI bills all of it
const MAX_MESSAGES = 20;
const MAX_ANSWER_TOKENS = 4000;

const refuse = (reason: string) => new Response(reason, { status: 400 });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!Array.isArray(body?.messages)) return refuse("No messages");

  // Anyone can post here: take only text, and only from the user and the model
  const messages: ModelMessage[] = [];
  for (const message of body.messages.slice(-MAX_MESSAGES)) {
    const role = message?.role;
    if (role !== "user" && role !== "assistant") return refuse("Unknown role");
    if (!Array.isArray(message.parts)) return refuse("Message without parts");

    let text = "";
    for (const part of message.parts) {
      if (part?.type === "step-start") continue; // the AI SDK marks answers with it
      if (part?.type !== "text" || typeof part.text !== "string")
        return refuse("Only text is accepted");
      text += part.text;
    }

    if (role === "user" && text.length > MAX_MESSAGE_LENGTH)
      return refuse("Message too long");
    // A long answer is cut, because refusing it would end the chat
    if (text) messages.push({ role, content: text.slice(-MAX_MESSAGE_LENGTH) });
  }
  if (messages.length === 0) return refuse("No messages");

  // Request the OpenAI API for the response based on the prompt
  const result = streamText({
    model: openai.chat(process.env.OPENAI_MODEL || DEFAULT_MODEL),
    messages,
    maxOutputTokens: MAX_ANSWER_TOKENS,
    // Hidden reasoning counts as output and could use up the limit before any text.
    // A model from OPENAI_MODEL may not know this setting, so it keeps its own default
    reasoning: process.env.OPENAI_MODEL ? undefined : "none",
    // Stop the model too when the visitor stops the answer
    abortSignal: req.signal,
  });

  // Respond with the stream
  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
