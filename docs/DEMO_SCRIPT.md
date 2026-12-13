# Demo script (3 minutes + 1 minute of questions)

The hackathon asks you to: introduce your team, type in a sample recipient and budget, let the elves argue,
reveal Santa's pick, and share one challenge you solved. Keep a screenshot ready in case the Wi-Fi fails.

Use a made-up recipient (the rules say not to type real private info). "my dad" with
"coffee, hiking, vinyl records" and a $40 budget works well, or press **Try a sample letter**.

| Time | What you do on screen | What you say |
|------|-----------------------|--------------|
| 0:00-0:20 | Title / sleigh intro | "Hi, I'm ___ and this is Santa's Workshop Gift Finder. You tell it who you're shopping for, and three elves argue about it until Santa decides." |
| 0:20-0:50 | Fill in the letter (recipient, interests, budget, drag the priority sliders) | "I'll type who it's for, what they love and a budget. These sliders tell the AI whether I care more about useful, thoughtful or fun." |
| 0:50-1:05 | Press *Curate & Rank 5 Gifts*, loader | "One Gemini call returns five real gifts, their scores, the elf debate and Santa's pick, as JSON." |
| 1:05-1:15 | Tap the parcel | "Here's the dossier." |
| 1:15-2:05 | Let the elves argue (don't skip) | "The Practical Elf cares about value, the Sentimental Elf about memories, the Chaotic Elf about surprise. They're arguing about the actual gifts the AI picked." |
| 2:05-2:30 | *Reveal Santa's pick*, scroll the ranking | "Santa picks the winner and gives a reason. The other four stay ranked by score." |
| 2:30-2:45 | Save to Sleigh Bag, then *Ask the elves again* | "I can save gifts for several people, or ask the elves again for a fresh argument that avoids repeating old ideas." |
| 2:45-3:00 | Challenge solved + close | See below |

## Pick ONE challenge you really solved (only say what's true for you)

- **Making AI output reliable**: "The model sometimes returned broken JSON. I validate with Zod, retry once, and fall back to a pre-written debate so the app never shows a broken screen."
- **Santa's pick not matching a gift**: "The AI sometimes wrote Santa's winner slightly differently from the gift name. I match it exactly, then normalized, then fuzzily so the winner is always a real card."
- **Getting the elves to sound different**: "Getting three distinct voices from one prompt took iteration. Giving each elf a job (value, memories, surprise) and making them react to each other fixed it."

## If the live AI fails

Say "the elves have a backup plan": the app falls back to a pre-written debate automatically (you'll see a small note on screen).
