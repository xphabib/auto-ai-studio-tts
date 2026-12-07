# Cartoon Voice Studio

Cartoon script theke Google AI Studio (Gemini TTS) diye line-by-line voice generate ar download korar Chrome extension.

## Install
1. Chrome-e `chrome://extensions` khulun, upore **Developer mode** on korun.
2. **Load unpacked** chepe ei project-er `extension` folder select korun.
3. https://aistudio.google.com/generate-speech khulun (login thaka lagbe). Age theke khola thakle reload korun.
4. Toolbar-er extension icon chaple dan pashe panel khulbe.

## Chalano
Script paste korun (ba `.txt` file din). Ekta ekta kore chalate dialog-er pasher **▶ Run**, ar shob eksathe chalate **Shob Generate & Download** chapun.
File save hobe `Downloads/<title>/001_Mina.wav`, `002_Dadu.wav` ... ei vabe.

- Cholar somoy side panel ar AI Studio tab khola rakhun.
- Chrome-er "Ask where to save each file" setting on thakle protiti file-e dialog ashbe; off rakhun.
- Quota shesh hole ba error hole thame jabe; "Shuru line #" theke abar chalu kora jay.

## Script format
```
# title: Golpo-r naam

@cast
Mina = Zephyr | cheerful little girl
Dadu = Algenib | old grandfather, slow

@script
Mina (excited): <gasps> দাদু, দেখো!
Dadu: <chuckles> তাই তো!
```
- `@cast`: `Character = AI Studio voice naam | voice style`
- `@script`: `Character (mood): dialog` — mood optional, ek line = ek audio file.
- `<chuckles>`, `<gasps>`, `<short pause>` er moto expression tag dialog-er vitore dewa jay.

Sample: `scripts/sample-jadur-aam.txt`

## Claude plugin (script lekhar jonno)
`plugin/cartoon-voice-studio/` ei format-e Bangla cartoon script lekhar plugin. Claude web-e add korte zip banan:
```
cd plugin && rm -f cartoon-voice-studio.zip && zip -r cartoon-voice-studio.zip cartoon-voice-studio -x '*.DS_Store'
```
Tarpor **Customize → Plugins → Add → Upload plugin**.

Script format bodlale `extension/parser.js` ar plugin-er `parser.js` duitai update korun.
