# Svaksha Mitra

A friendly Telugu and English chat interface with browser-based voice input. The project is being built as a web app.

## Current status

- Responsive chat interface
- English/Telugu language selector
- Browser speech recognition button (support varies by browser/device)
- Serverless AI endpoint at `/api/chat`
- AI requires a Gemini API key configured privately in the hosting provider

## Run locally

This project is designed for Vercel's serverless runtime. Deploy it to Vercel or run it with the Vercel CLI. Do not put API keys in `app.js`, `index.html`, or any public repository file.

## Deploy on Vercel

1. Sign in to Vercel and import this GitHub repository.
2. Keep the project root as the repository root.
3. In the Vercel project settings, add an environment variable named `GEMINI_API_KEY` with your own Gemini API key. Keep it secret.
4. Redeploy after adding the variable.
5. Open the deployed site and test text chat.

The AI provider's free-tier availability, quotas, and terms can change. Review them before use. This demo does not yet include authentication, rate limiting, or a privacy policy; do not publish it for unrestricted use by children until those protections are added.

## Voice

Voice input uses the browser's Web Speech API when available. Browser/device support and Telugu recognition vary. Speech output is not implemented yet.
