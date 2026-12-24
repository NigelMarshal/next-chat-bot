// @vitest-environment happy-dom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Chat from "./chat";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const encoder = new TextEncoder();
const event = (chunk: object) =>
  encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`);

/** The answer of /api/chat, which stays open until `end` is called. */
function openAnswer() {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c;
      c.enqueue(event({ type: "start" }));
      c.enqueue(event({ type: "start-step" }));
    },
  });
  fetchMock.mockResolvedValueOnce(new Response(body));
  return {
    write(delta: string) {
      controller.enqueue(event({ type: "text-start", id: "1" }));
      controller.enqueue(event({ type: "text-delta", id: "1", delta }));
    },
    end() {
      controller.enqueue(event({ type: "finish-step" }));
      controller.enqueue(event({ type: "finish" }));
      controller.close();
    },
  };
}

function send(question: string) {
  fireEvent.change(screen.getByRole("textbox"), {
    target: { value: question },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
}

const items = () =>
  screen.queryAllByRole("listitem").map((item) => item.textContent);

test("shows the question and the answer, and tells a screen reader both steps", async () => {
  const answer = openAnswer();
  render(<Chat />);
  send("Hi");

  const status = screen.getByRole("status");
  await waitFor(() => expect(status.textContent).toBe("Thinking…"));

  answer.write("Hello, human");
  await waitFor(() =>
    expect(items()).toEqual([
      "Ordinary human:Hi",
      "Friendly(?)AI:Hello, human",
    ])
  );
  expect(status.textContent).toBe("");

  answer.end();
  await waitFor(() => expect(status.textContent).toBe("Hello, human"));
  expect(screen.queryByRole("alert")).toBeNull();
});

test("says so when no answer comes, and clears it with the next question", async () => {
  fetchMock.mockResolvedValueOnce(new Response("secret", { status: 500 }));
  render(<Chat />);
  send("Hi");

  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toContain("went wrong");
  expect(document.body.textContent).not.toContain("secret");

  openAnswer().write("Here I am");
  send("Hi again");
  await waitFor(() => expect(items().at(-1)).toContain("Here I am"));
  expect(screen.queryByRole("alert")).toBeNull();
});

test("says so when the answer has no text", async () => {
  openAnswer().end();
  render(<Chat />);
  send("Hi");
  expect((await screen.findByRole("alert")).textContent).toContain("went wrong");
});

test("shows no error while a new question replaces a waiting one", async () => {
  const added: Node[] = [];
  const observer = new MutationObserver((changes) =>
    changes.forEach((change) => added.push(...change.addedNodes))
  );
  observer.observe(document.body, { childList: true, subtree: true });

  openAnswer();
  render(<Chat />);
  send("First");
  await waitFor(() => expect(items()).toEqual(["Ordinary human:First"]));
  openAnswer().write("Second answer");
  send("Second");
  await waitFor(() => expect(items().at(-1)).toContain("Second answer"));

  observer.disconnect();
  expect(items()).toHaveLength(3);
  const alerts = added.filter(
    (node) => node instanceof Element && node.role === "alert"
  );
  expect(alerts).toEqual([]);
});

test("does not send a message of only spaces", async () => {
  render(<Chat />);
  send("   ");
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(fetchMock).not.toHaveBeenCalled();
  expect(items()).toEqual([]);
});
