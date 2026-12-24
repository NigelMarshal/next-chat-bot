# NextAI Chatbot

A small learning project: one chat page that connects Next.js, the Vercel AI SDK and an OpenAI model, styled with Tailwind CSS.

## Project Overview

You type a question, the server sends the chat to OpenAI, and the answer appears while it is written. The chat is not saved: it is gone when you reload the page.

<p align="center">
  <img src="https://github.com/NigelMarshal/next-chat-bot/assets/11574237/f50db868-529e-4fe5-942e-f6b02c84af88" alt="Screenshot 2024-04-23 at 1 46 49 PM">
</p>

<p align="center">
  <img src="https://github.com/NigelMarshal/next-chat-bot/assets/11574237/92f2b7cb-134a-40ce-aff9-d5c33bc63d91" alt="demo" />
</p>

## Built With:

- **Next.js 16** (React 19): Serves the page and the one API route, `/api/chat`, which keeps the OpenAI key on the server.
- **OpenAI** (`gpt-6-luna`): The model that writes the answers.
- **Vercel AI SDK 7**: Calls the model and streams its answer to the page.
- **Tailwind CSS 4**: For the styling.

## Local Deployment Guide

You need Node.js 22 or newer and an OpenAI API key from an account with credit: the free tier does not include `gpt-6-luna`.

1. Clone the repository to your local machine and navigate to the `next-chat-bot` directory.

```
git clone https://github.com/NigelMarshal/next-chat-bot.git
cd next-chat-bot
```

2. Run the following command to install the necessary libraries and frameworks:


```
npm install
```

3. Create a local .env file in the root directory: `.env.local`

4. Add your OpenAI API key to the newly created file

```
OPENAI_API_KEY=yourApiKeyGoesHere
```

To use another OpenAI model, add its name too. Without this line the app asks for `gpt-6-luna`.

```
OPENAI_MODEL=anotherModelName
```

5. Start the dev server

```
npm run dev
```

6. View the app live locally on [http://localhost:3000](http://localhost:3000)

7. To run the production version instead, build it and start it

```
npm run build
npm start
```

8. Check the code with ESLint and run the tests (they need no key)

```
npm run lint
npm test
```

## Limits and Costs

- All chat text goes to OpenAI, and you pay for each question and answer.
- A message can have 8,000 characters. The model gets the newest 20 messages, text only, and an answer stops at 4,000 tokens.
- There is no login and no limit on the number of requests per visitor. Before you put the app online, add at least one of them and set a spending limit at OpenAI: anyone who can open the page can use your key.
