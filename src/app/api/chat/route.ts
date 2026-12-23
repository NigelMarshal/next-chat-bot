import { openai } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  // Extract the `messages` from the body of the request
  const { messages }: { messages: UIMessage[] } = await req.json();

  // Request the OpenAI API for the response based on the prompt
  const result = streamText({
    model: openai.chat("gpt-3.5-turbo"),
    messages: await convertToModelMessages(messages),
  });

  // Respond with the stream
  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
