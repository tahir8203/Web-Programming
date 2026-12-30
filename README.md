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

**→ always means “the next small step”**, whatever is on the slide:

| Slide | What → does |
|---|---|
| Lesson points | shows the next point |
| Code | explains the next line; after the last line it runs the code |
| Animation | the first → starts it; each → moves it one step; once it shows ✓ Finished, → goes on |
| Interactive tool | goes to the next slide (use the tool with the mouse) |
| Quiz | shows the answer |
| Try it yourself | shows the answer |

| Key | What it does |
|---|---|
| → · Space · Enter · click | next step (see above) |
| ← · Backspace | go back |
| P | play / pause (the animation, or the line-by-line explanation) |
| + / − | speed (0.5× to 2×) |
| Home / End | first / last slide |
| F | full screen |
| Esc | leave the presentation |

Every **animation** has the same bar on lesson pages, in Animation Labs and in slides:
**▶ Play / ⏸ Pause** (runs it by itself), **⏭ Step** (starts it, or moves it on, one step at a time; a click on the animation does the same) and **Speed**.
**Interactive** tools (box model, regex tester, Bootstrap grid…) react instantly to their own controls, so they have no player bar.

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

## Upgrade: clearer concepts, code and controls

- **In simple words** — every lesson starts with one everyday picture (a restaurant, a postcard, a locker…). The texts live in `assets/simple.js` (`WP.SIMPLE[week][lesson]`); a lesson can also carry its own `simple:'…'`.
- **Word help** — click any word in a code example (`echo`, `$_POST`, `<form>`, `margin`, `SELECT`…) and a small note says what it means. The dictionary is `assets/glossary.js`.
- **Code boxes** — `‹ Back` / `Next line ›` with “Step 4 of 10” and a progress line; after the last line the box tells you to press **Run**.
- **Animations tell the whole story** — ▶ Play / ⏭ Step run a full demo (`story()` in `assets/labs.js`): XAMPP fails while Apache is stopped, then works; GET then POST; traditional reload then AJAX; GET → POST → PUT → DELETE; three validation attempts. The widget’s own buttons still run one part.
- **Slides** — the blue button always says what the next press does (*Next point*, *Next line*, *Run the code*, *Next step*, *Show the answer*, *Next slide*). `→` next step, `←` back, `↓` / `↑` next / previous slide, `S` list of slides, `P` play / pause, `?` all keys. Swipe works on touch screens.
- `node tools/check-weeks.js` also checks that every lesson has its “In simple words” text.

## Slides v3: separate controls, screen fit, simple examples

- **Two separate controls in presentation mode.** Blue **Next slide ›** (`→` / PageDown) and **‹ Previous slide** (`←` / PageUp) change the slide. Green **Next line / Next step ›** (`Space` / `Enter` / `↓` / click) does the next small step on the current slide: explain the next code line, run the code, move the animation, highlight the next point, show the answer. Skip the line-by-line part simply by pressing `→`.
- **Every slide fits the screen.** If a slide is taller than the screen it is scaled down a little (and uses the full width) so nothing hides behind the control bar.
- **Proper slide headings.** Each slide has a badge (Concept, Code example, Animation, Table, Remember, Quiz, Lab task), “Week · Lesson k of n” and an underlined title. All points are visible at once; a step puts a spotlight on one point at a time.
- **A simple example for every lesson** (`assets/examples.js`, `WP.EXAMPLES[week][lesson]`, or `example:'…'` in the lesson), shown beside “In simple words” on the lesson page and on the slide. `node tools/check-weeks.js` checks that none is missing.
