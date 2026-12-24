import { openai } from "@ai-sdk/openai";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST } from "./route";

vi.mock("@ai-sdk/openai", () => ({ openai: { chat: vi.fn() } }));

let model: MockLanguageModelV4;

beforeEach(() => {
  model = new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: [
          { type: "text-start", id: "1" },
          { type: "text-delta", id: "1", delta: "Hello, " },
          { type: "text-delta", id: "1", delta: "human" },
          { type: "text-end", id: "1" },
          {
            type: "finish",
            finishReason: { unified: "stop", raw: undefined },
            usage: {
              inputTokens: {
                total: 1,
                noCache: 1,
                cacheRead: undefined,
                cacheWrite: undefined,
              },
              outputTokens: { total: 2, text: 2, reasoning: undefined },
            },
          },
        ],
      }),
    }),
  });
  vi.mocked(openai.chat).mockReset().mockReturnValue(model);
});

afterEach(() => vi.unstubAllEnvs());

function ask(messages: unknown, signal?: AbortSignal) {
  return POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      body: JSON.stringify({ messages }),
      signal,
    })
  );
}

const text = (role: string, text: string) => ({
  id: "1",
  role,
  parts: [{ type: "text", text }],
});

test("streams the answer of the model", async () => {
  const response = await ask([text("user", "Hi")]);

  expect(response.status).toBe(200);
  const body = await response.text();
  expect(body).toContain('"delta":"Hello, "');
  expect(body).toContain('"delta":"human"');
  expect(model.doStreamCalls[0].prompt).toMatchObject([
    { role: "user", content: [{ type: "text", text: "Hi" }] },
  ]);
});

test("asks for a current model, or for the one in OPENAI_MODEL", async () => {
  vi.stubEnv("OPENAI_MODEL", "");
  await (await ask([text("user", "Hi")])).text();
  expect(openai.chat).toHaveBeenLastCalledWith("gpt-6-luna");

  vi.stubEnv("OPENAI_MODEL", "another-model");
  await (await ask([text("user", "Hi")])).text();
  expect(openai.chat).toHaveBeenLastCalledWith("another-model");
});
