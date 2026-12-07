---
name: cartoon-voice-script
description: Write Bangla cartoon scripts that load directly into the Cartoon Voice Studio Chrome extension (cast, voices, moods, one audio file per line). Use whenever the user asks for a cartoon script, golpo, story dialogue or voice-over ("cartoon script daw", "golpo lekho", "স্ক্রিপ্ট লেখো", "ei topic niye cartoon"), mentions Cartoon Voice Studio, or wants an existing story converted or fixed so the extension accepts it. Prefer this over general story-script skills when the audio will be made with the extension, because their output format does not parse in it.
---

# Cartoon voice script

The user pastes your script into the extension, which sends each dialog line to Gemini TTS in Google AI Studio and downloads one WAV per line. So the deliverable is a plain text file that the parser accepts, with lines that sound good when spoken aloud.

## Workflow

1. Get the topic. If length or cast is not given, assume 2 minutes, one narrator and 2-3 characters, say so, and go ahead. Ask only when there is no topic to work from (or offer 3 topic ideas).
2. Plan the story first, then write it in the format below. Follow "Telling the story well"; a script that parses but is a dull story has failed.
3. Every request delivers **two files**. First write the **main script** `<english-slug>.txt`: story order, one dialog per line, each with its own mood. This is what the user reads and edits from.
4. Check it with `node scripts/check.js <main file>` (paths are relative to this skill's folder) and fix every error.
5. Then make the **voice generation script** `<english-slug>-grouped.txt` with `node scripts/group.js <main file>`, and check that file too. This is the one the user loads into the extension: each character's lines are joined into one dialog, so there are far fewer requests and generation is much faster. Never write its dialog by hand when you can run the script, so both files always have identical words. Re-run it after any change to the main script.
6. Reply with both files, saying which is for what, plus the cast with voices, the request count before and after grouping, and the estimated length. Reply in the language the user writes in (usually Banglish). Do not also paste the scripts when you have delivered files.

If you cannot create files, give both scripts as two separate code blocks. If you cannot run Node, build the grouped script yourself by the rules below, and do not say any script or checker was run.

## The grouped script

- Title is the main title plus ` Grouped`, and `@cast` is identical.
- One dialog per character: `Name (natural storytelling with the feeling changing at each part): ` followed by that character's lines in story order, joined with ` <long pause> `. Words and tags are copied exactly.
- If a character passes about 150 words, continue in a second dialog for the same character, placed right after the first.
- Above `@script`, one comment per main-script dialog in story order tells the editor where it is: `# 4 = 002_Mina.wav part 2`. The number in the file name is the dialog's position in the grouped script.

Because grouping drops the per-line mood, the tags inside the text have to carry the feeling on their own. When writing the main script, choose tags that still make the emotion clear without the mood, such as `<whispers>` for a whispered line or `<sighs>` for a sad one.

## Telling the story well

Good storytelling is what the user cares about most. The format and the line rules serve it.

**Plan before writing.** Settle these in a few notes to yourself: who the hero is and what they want, what stands in the way, what they could lose, what choice they make at the end, and what that changes in them. If the hero never has to choose anything, it is a list of events and not yet a story.

**Shape**, as a share of the total length:

| Part | Share | What happens |
|---|---|---|
| Hook | first 2-3 lines | start inside something strange, funny or urgent; no long introduction of village and weather |
| Setup | about 15% | who wants what, shown through what they do and say |
| Trouble | about 45% | at least two attempts or complications, each worse than the one before |
| Climax | about 25% | the hardest moment, solved by the hero's own choice and not by luck or a sudden helper |
| Ending | about 15% | the result is shown, with a callback to something from the opening |

**Make it work by ear.**
- The narrator only bridges time and place and sets up tension. Feelings and actions come out in the characters' words, because a cartoon where the narrator explains everything is flat.
- Give each character their own way of talking (favourite words, long or short sentences) so a listener knows who speaks without the name.
- Use natural spoken Bangla (চলিত), short sentences and everyday words a child follows.
- Vary the rhythm: quick short exchanges when things get tense, a slower line and a `<short pause>` just before a surprise.
- End a scene with a question or a threat that pulls the listener into the next one.
- Humour and warmth come from the characters. Let the moral be felt through the ending; a line announcing the lesson weakens it.
- Repetition children enjoy (a catchphrase, a pattern of three) is welcome.

Without punctuation the sentence itself has to be clear: keep each thought short and mark its boundary with a tag or a natural ending word.

**Read it through before delivering** and rewrite what fails: Do the first lines make you want to hear more? Can any line be cut without losing anything? Does each scene change the situation? Does the ending follow from the hero's choice?

## Two rules that apply to every dialog line

The user requires both, in every line including the narrator's, with no exceptions.

**1. No punctuation in the spoken text.** Nothing after the `:` may contain `। , . ! ? ; : ' " - … ( )` or any similar mark. Let the mood, tags and word order carry the feeling, use `<short pause>` where a full stop or comma would have given a breath, and write joined words with a space instead of a hyphen. This covers only the spoken text: the `Name (mood):` prefix, cast rows, comments and the `<...>` tags keep the syntax the format needs.

**2. Expression in every line.** Each line has both a `(mood)` and at least one `<tag>`.
- The mood is specific to this moment: `breathless with wonder` says more than `happy`.
- The tag fits what is happening and sits exactly where the sound occurs: a gasp before the surprising words, a sigh before the sad ones. Vary them across lines; the same tag everywhere sounds mechanical.
- A calm narrator line still gets one, such as `<short pause>` or `<soft breath>`.

## Format

```
# title: Jadur Aam

@cast
Golpokar = Charon | warm Bangla storyteller, calm and clear
Mina = Zephyr | cheerful curious little girl, playful

@script
# Scene 1: gramer bagan
Golpokar (warm and inviting): <soft breath> এক ছিল ছোট্ট গ্রাম
Mina (breathless with wonder): <gasps> দাদু <short pause> দেখো
```

The parser is strict:
- `@cast` comes before `@script`. Cast row: `Name = Voice | style`.
- Dialog row: `Name (mood): text`. The whole speech stays on one physical line.
- Every speaker is in `@cast`, spelled identically (case matters). Names contain no `:` `(` `=`.
- A line starting with `#` or `//` is a comment. Use comments for scene headings and visual notes; any other non-dialog text is an error.
- The title becomes the download folder name, so keep it short.

## Writing for the voice

- Dialog in Bangla script. Style and mood in short English, which steers the TTS more predictably. Names in English letters, since they become file names.
- The cast style describes who the character is (age, personality, pace). The mood describes only this moment (`whispering`, `scared`, `laughing`). The two are joined, so do not repeat one in the other.
- Common expression tags: `<chuckles>`, `<gasps>`, `<laughs>`, `<giggles>`, `<sighs>`, `<clears throat>`, `<soft breath>`, `<short pause>`. One or two in a line is plenty; more sounds theatrical.
- Spell numbers and abbreviations as spoken words (`তিনটা`, not `৩টা`).
- In the main script aim for 1-3 sentences per line; merge tiny back-to-back lines by the same speaker, and split speeches longer than about 40 words. Grouping takes care of the request count.
- Roughly 130 Bangla words make one minute. Treat this as an estimate.
- The listener has only audio and simple visuals, so let characters name each other early.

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
