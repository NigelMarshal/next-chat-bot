# NextAI Chatbot

This project is a showcase of integration between Next.js, OpenAI's powerful language models, Vercel's seamless deployment capabilities, and Tailwind CSS for a sleek user interface.

## Project Overview

The NextAI Chatbot is designed to provide users with an engaging conversational experience. By leveraging OpenAI's advanced AI, the chatbot understands and generates human-like text, making each interaction smooth and natural.

<p align="center">
  <img src="https://github.com/NigelMarshal/next-chat-bot/assets/11574237/f50db868-529e-4fe5-942e-f6b02c84af88" alt="Screenshot 2024-04-23 at 1 46 49 PM">
</p>

<p align="center">
  <img src="https://github.com/NigelMarshal/next-chat-bot/assets/11574237/92f2b7cb-134a-40ce-aff9-d5c33bc63d91" alt="demo" />
</p>

## Built With:

- **Next.js 16** (React 19): A React framework for building web applications with server-side rendering and route pre-fetching.
- **OpenAI** (`gpt-3.5-turbo`): The AI engine driving conversational intelligence.
- **Vercel AI SDK 7**: For effortless scaling and deployment.
- **Tailwind CSS 4**: For modern and responsive styling.

## Local Deployment Guide

You need Node.js 22 or newer and an OpenAI API key.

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

8. Check the code with ESLint

```
npm run lint
```
