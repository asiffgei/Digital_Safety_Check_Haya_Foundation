# 🛡️ Digital Safety Check — Haya Foundation | IT Innovation Wing

An advanced, colourful 10-question digital-safety quiz. Participants enter their name first, answer ten scenario-based questions, and receive a personalised **certificate as a PNG image**.

Plain HTML5, CSS3 and vanilla JavaScript. No frameworks, no backend, no external libraries, no data collected.

## Flow
1. **Name** (required) → 2. **10 questions** (one per screen) → 3. **Certificate image** (preview + download).

## Features
- 10 cybersecurity questions with short options; tap an answer and the quiz moves on automatically.
- Answer order is shuffled for every attempt, so the correct letter changes each time.
- Mobile-first: large tap targets, fixed bottom navigation bar, share/save button for phones.
- Simple white certificate drawn in the browser: logo, name, score, role, certificate number, certificate number, the date the quiz was taken, and the Campus Ambassador's signature.
- Output is image-only (PNG, A4 landscape, 2339 × 1654 px).

## Roles (by percentage)
| Percentage | Role |
|------------|------|
| 90–100% | 🏆 Cyber Guardian |
| 70–89% | 🥇 Security Defender |
| 50–69% | 🥈 Safety Explorer |
| Below 50% | 🌱 Safety Starter |

## Project structure
```
digital-safety-check/
├── index.html          Page structure (name, quiz, certificate screens)
├── style.css           Colourful responsive theme
├── assets/logo.png     Haya Foundation logo
├── assets/signature.png Campus Ambassador signature
├── js/
│   ├── questions.js    Question bank and score levels (edit here)
│   ├── certificate.js  Canvas certificate renderer
│   ├── signature-data.js Signature embedded as a data URI
│   ├── logo-data.js    Logo embedded as a data URI (keeps PNG export working from file://)
│   └── app.js          Quiz controller
└── README.md
```

## Run
Double-click `index.html`, or run `python -m http.server 8000` and open `http://localhost:8000`.
Host on GitHub Pages or Netlify by uploading the whole folder.

## Editing questions
Edit `js/questions.js`. Each question has `topic`, `emoji`, `q`, four `options`, and `answer` (index of the correct option). Roles are in `BANDS` in the same file.
If you replace `assets/logo.png`, regenerate `js/logo-data.js` (`window.HAYA_LOGO = "data:image/png;base64,..."`).

## Privacy
Scoring and certificate creation happen entirely in the browser. The name is never stored or sent. The certificate reflects quiz knowledge only and is not a security audit or professional certification.
