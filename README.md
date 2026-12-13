# Santa's Workshop Gift Finder

A Christmas gift-finder where three elves argue over AI-generated gift ideas and Santa makes the final call.

Built for the **AI Sprouts Winter Hackathon**.

## What it does

1. **Write a letter**: who the gift is for, their interests and a budget (plus how much you care about Utility / Thoughtfulness / Delight). Not sure what to type? Hit *Try a sample letter*.
2. **The AI curates 5 real gift ideas** that fit both the interests and the budget, each scored and ranked.
3. **The elves debate**: the Practical Elf, Sentimental Elf and Chaotic Elf argue over the options in a live chat, each in their own voice.
4. **Santa decides**: he reveals his final pick with a short reason, and the other four stay ranked below it.
5. **Ask the elves again** for a fresh argument and new ideas (it avoids repeating earlier suggestions), or steer them with "More unique", "Funnier", etc.
6. **Save gifts for several people** in the Sleigh Bag (kept in the browser, grouped by recipient, with a copyable shopping list).

Christmas styling: sleigh intro, falling snow, fairy lights, ornaments, elf avatars, optional chimes.

## Setup

1. `npm install`
2. Get a free Gemini key at https://aistudio.google.com/api-keys
3. Copy `.env.local.example` to `.env.local` and paste your key in
4. `npm run dev` and open http://localhost:3000

> Never commit `.env.local` or share your API key. It is already in `.gitignore`.

## Stack

- Next.js (App Router): frontend + API routes in one project
- Tailwind CSS: custom midnight / candle-gold theme
- GSAP + Motion: intro, elf chat bubbles, gift unwrap, snow
- Google Gemini (`gemini-3.5-flash-lite`, free tier): gift ideas, ranking, elf debate and Santa's pick
- Zod: validates the AI's JSON before it reaches the UI

## How it works

One Gemini call returns the five ranked gifts, the elf debate and Santa's pick together as structured JSON.
The three elf personalities and Santa's decision all come from one carefully written system prompt
(see `lib/gemini.js`), so the debate talks about the *actual* gifts on screen.

Reliability, because live demos fail at the worst moment:

- The response is validated with Zod (`lib/schema.js`) and retried once if it is malformed.
- If the AI returns good gifts but a missing or broken debate, the server builds a debate from the
  gift scores so the elves always argue (`buildTemplateDebate` in `app/api/gift-finder/route.js`).
- If Gemini fails twice (rate limit, bad JSON), the app falls back to a pre-written debate and ranking
  instead of showing a broken screen.
- Santa's pick is matched back to the gift list (exact, normalized, then fuzzy) so the winner is always a real card.

## Project structure

```
app/
  page.js                      main screen + state (form → loading → debate → results)
  api/gift-finder/route.js     validates input, calls Gemini, fallback, photos
  api/suggest-interests/       live interest suggestions while typing
components/
  LetterForm.js                the letter: recipient, interests, budget, priority sliders
  WorkshopLoader.js            elves "working" while the AI thinks
  ElfDebate.js                 the three elves arguing (chat bubbles), then Santa reveal
  GiftDelivery.js              parcel gate, Santa's pick, ranked list, refine / ask again
  SleighBagDrawer.js           saved gifts for several people
  WorkshopCharacters.js        elf avatars, Santa seal, category art
lib/
  gemini.js                    system prompt + Gemini call
  schema.js                    Zod schemas for request and AI response
  unsplash.js                  exact-product photo lookup (title-matched, no generic fallbacks)
  sound.js                     tiny Web Audio chimes (no audio files)
docs/                          demo script + Devpost submission text
```

## Deploying to Vercel

1. Push this repo to GitHub
2. Import it in Vercel
3. Add `GEMINI_API_KEY` as Environment Variables in the Vercel project settings
4. Deploy

## One thing we learned about AI

*(Draft. Edit this so it is really your own takeaway before you submit.)*

AI output is only text until you check it. Asking Gemini for strict JSON and validating every response with
Zod turned "usually works" into "never breaks the screen", and a hand-written fallback means the app still
tells a complete story even when the model has a bad moment.

## Credits

- Gift photos come from public web image search results. A photo is only shown if its title matches the exact product name; otherwise the card shows category art. They are only used to illustrate suggestions.
- Fonts: Fraunces, Caveat and Work Sans via Google Fonts.
- Libraries: Next.js, React, Tailwind CSS, GSAP, Motion, Zod, `@google/genai`.
- Elf avatars, Santa seal and category art are hand-drawn SVGs in `components/WorkshopCharacters.js`.
- The elf debate, ask-again flow, sample letter, demo video and docs were built with help from Claude (Anthropic).
