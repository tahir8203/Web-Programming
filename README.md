# Web Programming (CASE-2163) — Course Portal

A simple static course website for BSCS VII-B, built from the official outline (`../Web Programming.docx`)
and the Week 1–8 slide decks. Same idea as the Mobile Application Development portal: every code example is
explained **line by line**, and code input/output is animated.

## Open it
- Double-click `index.html` (works offline, except Bootstrap/jQuery demos in Week 13, which load from a CDN), or
- serve the folder: `python -m http.server 8765` and open http://localhost:8765

## What is inside
| Page | Route |
|---|---|
| Home dashboard (progress, instructor, all weeks) | `#home` |
| Course outline (facts, calendar, books, rules — from the .docx) | `#outline` |
| Week pages: lessons, week quiz, lab task | `#week/N`, `#week/N/<lesson>`, `#week/N/quiz`, `#week/N/lab` |
| Mid term (week 9) / Final term (week 17) revision + mixed questions | `#exam/9`, `#exam/17` |
| Animation labs (26 interactive animations) | `#labs`, `#labs/<name>` |
| HTML/CSS/JS playground | `#playground` |

Every code block has: **▶ Run**, **⌨ Type & Run** (types the code, then runs it), **‹ Line / Line ›** and **⏯ Auto**
(highlights each line with its explanation and, for HTML/CSS, builds the output line by line), a full
line-by-line table, and **✎ Try it** (opens the code in the playground).
HTML, CSS and JavaScript run for real in the preview. PHP, Python, SQL and Angular need a server, so the panel
shows an animated "send to server" pipeline and then the output that code produces.

## Presentation mode and animation controls

Press **▶ Present this week** on a week page (or **▶ Present this lesson** under a lesson) to show it as full-screen slides.

| Key | What it does |
|---|---|
| → · Space · Enter · click | next point, next code line, run the code, next animation step, show quiz answer, next slide |
| ← · Backspace | go back |
| Home / End | first / last slide |
| P | pause or resume the animation |
| + / − | animation speed (0.5× to 2×) |
| A | auto-explain the code lines |
| F | full screen |
| Esc | leave the presentation |

Every animation also has its own **⏸ Pause**, **👆 Click mode** (move it one step per click), **Next step** and **Speed** controls, on lesson pages and in Animation Labs. Code examples have a speed menu too.

## Files
```
index.html               page shell, loads everything below
assets/style.css         design (light/dark)
assets/course.js         outline facts (from the .docx)
assets/app.js            router, lesson renderer, code lab, quiz, progress, playground
assets/labs.js           the 26 animations (WP.lab)
assets/weeks/wNN.js      one file per teaching week: WP.week(N, {...})
assets/instructor.jpg    instructor photo
tools/check-weeks.js     checks that every code line is explained:  node tools/check-weeks.js
```

## Adding or editing a lesson
Open `assets/weeks/wNN.js`. A lesson looks like:
```js
{title:'…', text:'…', points:['…'], viz:{type:'getpost'},
 code:{lang:'php', file:'hello.php', src:'…',
   lines:[[1,'what line 1 does'], ['2-3','what lines 2–3 do', 'text this line prints']],
   output:'what the server sends back'},
 mistake:{wrong:'…', right:'…', why:'…'}, tip:'…', task:'…'}
```
Then run `node tools/check-weeks.js` — it reports any code line without an explanation.
Progress and quiz scores are stored in the student's own browser (localStorage).
