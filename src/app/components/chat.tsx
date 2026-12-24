"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import React, { useLayoutEffect, useRef, useState } from "react";
import { MAX_MESSAGE_LENGTH } from "../message-limit";

const textOf = (message: UIMessage) =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");

export default function Chat() {
  const [isCutOff, setIsCutOff] = useState(false);
  const { messages, sendMessage, status, error, stop } = useChat({
    onFinish: ({ message, finishReason, isAbort }) =>
      setIsCutOff(!isAbort && (finishReason === "length" || !textOf(message))),
  });
  const [input, setInput] = useState("");
  const currentYear = new Date().getFullYear();

  const lastMessage = messages.at(-1);
  const answer = lastMessage?.role === "assistant" ? textOf(lastMessage) : "";
  const isBusy = status === "submitted" || status === "streaming";
  const isThinking = isBusy && !answer;

  // Follow the newest text, unless the reader scrolled up
  const chatBox = useRef<HTMLDivElement>(null);
  const isFollowing = useRef(true);
  useLayoutEffect(() => {
    const box = chatBox.current;
    if (box && isFollowing.current) box.scrollTop = box.scrollHeight;
  }, [messages, isThinking, error, isCutOff]);

  function handleScroll(event: React.UIEvent<HTMLDivElement>) {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
    isFollowing.current = scrollHeight - scrollTop - clientHeight < 40;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!input.trim()) return;
    setInput("");
    setIsCutOff(false);
    isFollowing.current = true;
    // A new question ends the answer that is still coming in
    await stop();
    sendMessage({ text: input });
  }

  return (
    <div className="flex flex-col h-dvh">
      <header className="px-6 py-4 bg-linear-to-r from-gray-700 via-gray-800 to-gray-900 text-white shadow-md">
        <h1 className="text-2xl font-bold text-center">HAL NOT 9000</h1>
      </header>

      {/* Chat Container */}
      <div className="flex flex-col flex-1 min-h-0 p-4 bg-gray-300">
        <div
          ref={chatBox}
          onScroll={handleScroll}
          role="region"
          aria-label="Messages"
          tabIndex={0}
          className="relative flex-1 p-4 mb-4 overflow-auto bg-white rounded-lg shadow-sm"
        >
          <ul className="space-y-2">
            {messages.map((m) => (
              <li
                key={m.id}
                className={`max-w-xs lg:max-w-md p-3 rounded-lg ${
                  m.role === "user"
                    ? "bg-blue-700 text-white ml-auto"
                    : "bg-gray-600 text-white"
                }`}
              >
                <span className="text-sm font-bold">
                  {m.role === "user" ? "Ordinary human:" : "Friendly(?)AI:"}
                </span>
                <p className="mt-1 text-sm whitespace-pre-wrap wrap-break-word">
                  {textOf(m)}
                </p>
              </li>
            ))}
          </ul>
          {/* Screen readers read out what changes here: first the waiting, then the whole answer once */}
          <p
            role="status"
            className={isThinking ? "mt-2 text-sm text-gray-600" : "sr-only"}
          >
            {isThinking ? "Thinking…" : isBusy ? "" : answer}
          </p>
          {(error || isCutOff) && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {error
                ? "Sorry, something went wrong with this answer. Please try again. If it happens again, look in the terminal of the server."
                : "The answer stopped before it was complete. Ask for the rest, or ask again."}
            </p>
          )}
        </div>

        {/* Input Area */}
        <form
          onSubmit={handleSubmit}
          className="flex items-end w-full p-2 bg-white rounded-lg shadow-sm"
        >
          <label className="grow">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Ask me anything!"
              className="w-full p-3 m-1 text-sm leading-tight text-gray-800 border rounded-sm shadow-sm appearance-none outline-offset-2 outline-blue-600 focus-visible:outline-2"
            />
          </label>
          <button
            type="submit"
            className="px-4 py-2 text-white bg-blue-800 rounded-sm hover:bg-blue-900 outline-offset-2 outline-blue-600 focus-visible:outline-2"
          >
            Send
          </button>
        </form>
      </div>

      <footer className="px-6 py-4 bg-gray-100 shadow-inner">
        <div className="text-sm text-gray-700 text-center">
          <p>
            © {currentYear} by{" "}
            <a
              href="https://github.com/NigelMarshal"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold hover:text-blue-800"
            >
              Nigel Marshal
            </a>
            . Crafted with care and AI apprehension.
          </p>
        </div>
      </footer>
    </div>
  );
}
