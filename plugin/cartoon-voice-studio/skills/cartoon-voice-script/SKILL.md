---
name: cartoon-voice-script
description: Write Bangla cartoon scripts that load directly into the Cartoon Voice Studio Chrome extension (cast, voices, moods, one audio file per line). Use whenever the user asks for a cartoon script, golpo, story dialogue or voice-over ("cartoon script daw", "golpo lekho", "স্ক্রিপ্ট লেখো", "ei topic niye cartoon"), mentions Cartoon Voice Studio, or wants an existing story converted or fixed so the extension accepts it. Prefer this over general story-script skills when the audio will be made with the extension, because their output format does not parse in it.
---

# Cartoon voice script

The user pastes your script into the extension, which sends each dialog line to Gemini TTS in Google AI Studio and downloads one WAV per line. So the deliverable is a plain text file that the parser accepts, with lines that sound good when spoken aloud.

## Workflow

1. Get the topic. If length or cast is not given, assume 2 minutes, one narrator and 2-3 characters, say so, and go ahead. Ask only when there is no topic to work from (or offer 3 topic ideas).
2. Write the script in the format below.
3. Save it as `<english-slug>.txt` and give it to the user as a downloadable file. If you cannot create files, put the whole script in one code block so it can be copied.
4. If you can run code, check the file with `node scripts/check.js <file>` (the path is relative to this skill's folder) and fix every error. Without Node, check each row against the rules under "Format" yourself, and do not say the checker passed.
5. Reply with the file, the cast with voices, the line count and estimated length. Reply in the language the user writes in (usually Banglish). Do not also paste the whole script when you have delivered a file.

## Format

```
# title: Jadur Aam

@cast
Golpokar = Charon | warm Bangla storyteller, calm and clear
Mina = Zephyr | cheerful curious little girl, playful

@script
# Scene 1: gramer bagan
Golpokar: এক ছিল ছোট্ট গ্রাম।
Mina (excited): <gasps> দাদু, দেখো!
```

The parser is strict:
- `@cast` comes before `@script`. Cast row: `Name = Voice | style`.
- Dialog row: `Name (mood): text`, mood optional. The whole speech stays on one physical line.
- Every speaker is in `@cast`, spelled identically (case matters). Names contain no `:` `(` `=`.
- A line starting with `#` or `//` is a comment. Use comments for scene headings and visual notes; any other non-dialog text is an error.
- The title becomes the download folder name, so keep it short.

## Writing for the voice

- Dialog in Bangla script. Style and mood in short English, which steers the TTS more predictably. Names in English letters, since they become file names.
- The cast style describes who the character is (age, personality, pace). The mood describes only this moment (`whispering`, `scared`, `laughing`). The two are joined, so do not repeat one in the other.
- Expression tags go inside the text where the sound happens: `<chuckles>`, `<gasps>`, `<laughs>`, `<sighs>`, `<short pause>`. One or two in a line is plenty; more sounds theatrical.
- Spell numbers and abbreviations as spoken words (`তিনটা`, not `৩টা`).
- Each line is one request against the user's quota and one file to edit. Aim for 1-3 sentences per line; merge tiny back-to-back lines by the same speaker, and split speeches longer than about 40 words.
- Roughly 130 Bangla words make one minute. Treat this as an estimate.
- The listener has only audio and simple visuals: open with a hook, let characters name each other early, and end on a clear moment.

## Choosing voices

Give every character a different voice, and keep a returning character's voice the same across episodes (reuse the cast from an earlier script if the user shares one). A child is made mostly by the style text, on top of a bright or higher-pitched voice.

Found in this AI Studio library:

| Voice | Sound | Good for |
|---|---|---|
| Zephyr | bright, higher pitch | little girl, cheerful friend |
| Fola | clear and friendly, medium pitch | mother, teacher, narrator |
| Zeno | cool and confident, medium-high pitch | smart boy, hero |
| Charon | informative | narrator |
| Algenib | gravelly, lower pitch | grandfather, giant, villain |

From Gemini's standard voice set, not yet tried in this UI:

| Voice | Sound | Good for |
|---|---|---|
| Puck | upbeat | boy, funny sidekick |
| Leda | youthful | young girl, child |
| Kore | firm | woman, queen |
| Aoede | breezy | sister, fairy |
| Fenrir | excitable | excited animal, comic villain |
| Orus | firm | father, king |
| Gacrux | mature | grandmother |
| Sulafat | warm | mother |

The extension matches the voice name exactly. If it reports a voice as not found, swap in one from the first table.
