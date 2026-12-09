/* Week 13 — Responsive web design: HTML5 graphics, media, APIs; Bootstrap intro, grids, themes (+ a short jQuery lesson). Baseline: course outline (Week 13). */
(function(){const R=String.raw;
const BS='https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
WP.week(13,{
title:'HTML5 Graphics, Media & Bootstrap',
summary:'Canvas and SVG drawing, audio and video, localStorage and geolocation, then Bootstrap grids, components, themes and a taste of jQuery.',
intro:'HTML5 can **draw**, **play media** and **remember things** without any plug-in. Then we meet **Bootstrap**, a ready-made CSS library that makes a page responsive and good-looking with just class names.',
goals:['Draw shapes and text on a `<canvas>` with JavaScript, and with `<svg>` tags','Add audio and video players with HTML5 tags','Save data in the browser with `localStorage` and read the user’s location','Build a responsive Bootstrap layout with container, row and col classes','Use Bootstrap buttons, cards, navbar and the dark theme; use jQuery for a simple effect'],
lessons:[
{title:'Canvas: drawing with JavaScript',
 text:'`<canvas>` is an empty drawing board. JavaScript draws on it with a **context** object: rectangles, circles, lines and text. It is used for charts and simple games.',
 points:['The canvas has its own size in pixels: `width` and `height`.','Coordinates start at the **top-left** corner (0, 0); x goes right, y goes down.','Set a colour first (`fillStyle`), then draw.'],
 code:{lang:'html',run:'js',file:'canvas.html',
  src:R`<canvas id="board" width="300" height="160" style="border:1px solid #999"></canvas>
<script>
  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "skyblue";
  ctx.fillRect(20, 20, 120, 80);
  ctx.beginPath();
  ctx.arc(220, 60, 40, 0, 2 * Math.PI);
  ctx.fillStyle = "orange";
  ctx.fill();
  ctx.font = "18px Arial";
  ctx.fillStyle = "black";
  ctx.fillText("Hello Canvas", 90, 140);
</script>`,
  lines:[[1,'A 300 × 160 pixel canvas with a grey border so we can see its edges.'],[2,'Start the JavaScript.'],[3,'Find the canvas element by its id.'],[4,'`getContext("2d")` gives the **pen** we draw with.'],[5,'Choose the fill colour: sky blue.'],[6,'`fillRect(x, y, width, height)`: a filled rectangle at (20, 20), 120 wide and 80 tall.'],[7,'`beginPath()` starts a new shape.'],[8,'`arc(x, y, radius, start, end)`: a full circle (0 to 2π) centred at (220, 60) with radius 40.'],[9,'Change the colour to orange.'],[10,'`fill()` paints the circle.'],[11,'Choose a font for text.'],[12,'Text colour: black.'],[13,'`fillText(text, x, y)` writes text at (90, 140).'],[14,'End of the script.']]},
 task:'Draw a green line: `ctx.beginPath(); ctx.moveTo(10,150); ctx.lineTo(290,150); ctx.strokeStyle="green"; ctx.stroke();`'},
{title:'SVG: drawing with tags',
 text:'**SVG** (Scalable Vector Graphics) draws shapes with tags instead of JavaScript. SVG stays sharp at any zoom, so it is great for logos and icons. Step through the lines and watch each shape appear.',
 code:{lang:'html',file:'shapes.html',
  src:R`<svg width="300" height="150">
  <rect x="10" y="10" width="100" height="60" fill="tomato" />
  <circle cx="200" cy="60" r="40" fill="green" />
  <line x1="10" y1="110" x2="290" y2="110" stroke="black" stroke-width="3" />
  <text x="100" y="140" fill="navy" font-size="20">My SVG</text>
</svg>`,
  lines:[[1,'`<svg>` opens a 300 × 150 drawing area.'],[2,'`<rect>`: a rectangle at x=10, y=10, size 100 × 60, filled tomato red. The `/>` closes it.'],[3,'`<circle>`: centre (`cx`, `cy`) = (200, 60), radius `r` = 40, green.'],[4,'`<line>`: from (10, 110) to (290, 110); `stroke` is the line colour and `stroke-width` its thickness.'],[5,'`<text>`: words at (100, 140) in navy, size 20.'],[6,'Close the SVG.']]},
 table:{head:['','Canvas','SVG'],rows:[['How you draw','JavaScript commands','Tags (like HTML)'],['Zoom','Can look blurry','Always sharp'],['Good for','Games, many moving pixels','Logos, icons, simple charts']]}},
{title:'Audio and video',
 text:'Before HTML5 we needed **Flash** (Adobe Flash Player, a browser plug-in that is now discontinued and blocked) to play media. Now `<audio>` and `<video>` do it with built-in controls.',
 code:{lang:'html',file:'media.html',
  src:R`<h3>Video</h3>
<video width="280" controls poster="https://picsum.photos/seed/flower/280/160">
  <source src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" type="video/mp4">
  Your browser does not support video.
</video>
<h3>Audio</h3>
<audio controls>
  <source src="https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3" type="audio/mpeg">
  Your browser does not support audio.
</audio>`,
  lines:[[1,'A heading.'],[2,'`<video>` with `controls` (play, pause, volume). `poster` is the picture shown before playing.'],[3,'`<source>` gives the file and its type. You can list several formats; the browser picks the first it can play.'],[4,'This text appears only in very old browsers.'],[5,'Close the video.'],[6,'Another heading.'],[7,'`<audio controls>` shows a small music player.'],[8,'The sound file (MP3).'],[9,'Fallback text.'],[10,'Close the audio.']],
  note:'The sample video and sound come from the internet (MDN examples), so the preview needs internet.'},
 points:['Add `autoplay muted` to start a video automatically (browsers block autoplay with sound).','Add `loop` to repeat it.','Keep your own files in the project folder: `src="media/intro.mp4"`.'],
 tip:'`controls` is easy to forget. Without it the player is invisible or cannot be paused.'},
{title:'HTML5 APIs: localStorage and Geolocation',
 text:'HTML5 gave JavaScript new **APIs** (ready-made features). **localStorage** saves small text data in the browser — it is still there after a reload. **Geolocation** asks the user for their location.',
 code:{lang:'html',run:'js',file:'apis.html',
  src:R`<input id="name" placeholder="Your name">
<button onclick="saveName()">Save</button>
<button onclick="findMe()">Where am I?</button>
<p id="out">No name saved yet.</p>
<script>
  const out = document.getElementById("out");
  const saved = localStorage.getItem("student");
  if (saved) out.textContent = "Welcome back, " + saved + "!";
  function saveName() {
    const name = document.getElementById("name").value;
    localStorage.setItem("student", name);
    out.textContent = "Saved: " + name + ". Press Run again!";
  }
  function findMe() {
    navigator.geolocation.getCurrentPosition(
      pos => out.textContent = "Lat " + pos.coords.latitude.toFixed(2) + ", Lng " + pos.coords.longitude.toFixed(2),
      err => out.textContent = "Location error: " + err.message
    );
  }
</script>`,
  lines:[[1,'A text box for the name.'],[2,'Clicking Save calls `saveName()`.'],[3,'Clicking this calls `findMe()`.'],[4,'A paragraph for messages.'],[5,'Start the script.'],[6,'Keep a reference to the message paragraph.'],[7,'`localStorage.getItem("student")` reads a saved value, or `null` if nothing is saved.'],[8,'If a name was saved earlier, greet the user. This works even after Run / reload!'],[9,'The Save function starts.'],[10,'Read what the user typed.'],[11,'`setItem(key, value)` stores it **in the browser** permanently (until deleted).'],[12,'Tell the user. Press ▶ Run again to see “Welcome back”.'],[13,'End of saveName.'],[14,'The location function starts.'],[15,'`getCurrentPosition` asks the browser for the location. The browser first asks the user for **permission**.'],[16,'Success: show latitude and longitude rounded to 2 decimals.'],[17,'Failure (user said no, or the preview blocks it): show the error message.'],[18,'Close the call.'],[19,'End of findMe.'],[20,'End of the script.']],
  note:'localStorage works in this preview. Location may be blocked inside the preview: then you see the error message, which is the second callback working correctly. Try ✎ Try it or your own file on localhost.'},
 mistake:{wrong:'localStorage.setItem("user", {name: "Ali"});',right:'localStorage.setItem("user", JSON.stringify({name: "Ali"}));',why:'localStorage stores **text only**. Turn objects into JSON first, and `JSON.parse` them when reading.'}},
{title:'Bootstrap intro and the grid',
 text:'**Bootstrap** is a free CSS (and JS) library. You link one file and then use its **class names**. Its **grid** splits a row into **12 columns**; classes like `col-md-6` say how many columns a box uses on each screen size.',
 viz:{type:'grid'},
 table:{head:['Class prefix','Screen width','Typical device'],rows:[['`col-`','all sizes','phone'],['`col-sm-`','≥ 576px','big phone'],['`col-md-`','≥ 768px','tablet'],['`col-lg-`','≥ 992px','laptop'],['`col-xl-`','≥ 1200px','desktop']]},
 code:{lang:'html',file:'shop.html',partial:false,
  src:R`<link rel="stylesheet" href="${BS}">
<div class="container mt-3">
  <h2 class="text-primary">Our Shop</h2>
  <div class="row g-2">
    <div class="col-12 col-md-6 col-lg-4"><div class="p-3 bg-light border">Shoes</div></div>
    <div class="col-12 col-md-6 col-lg-4"><div class="p-3 bg-light border">Bags</div></div>
    <div class="col-12 col-md-6 col-lg-4"><div class="p-3 bg-light border">Watches</div></div>
  </div>
</div>`.replace('${BS}',BS),
  lines:[[1,'Link the Bootstrap CSS file from a CDN (a fast public server). That is all the setup we need.'],[2,'`container` centres the content with side space; `mt-3` = margin-top size 3.'],[3,'`text-primary` colours the heading Bootstrap blue.'],[4,'`row` starts a grid row; `g-2` adds a small gap between columns.'],[5,'`col-12` = full width on phones, `col-md-6` = half on tablets, `col-lg-4` = one third on laptops. Inside: padding (`p-3`), light background and a border.'],['6-7','Two more boxes with the same classes.'],[8,'Close the row.'],[9,'Close the container.']],
  note:'Bootstrap loads from the internet, so the preview needs internet. The preview is narrow (phone/tablet view): press ✎ Try it or open it full-screen to see 3 columns.'},
 mistake:{wrong:'<div class="row">\n  <div class="col-8">…</div>\n  <div class="col-8">…</div>\n</div>',right:'<div class="row">\n  <div class="col-8">…</div>\n  <div class="col-4">…</div>\n</div>',why:'Columns in one row should add up to **12**. 8 + 8 = 16, so the second box drops to a new line.'}},
{title:'Bootstrap components and themes',
 text:'Bootstrap also gives ready-made **components**: buttons, cards, navbars, badges, alerts. Add **`data-bs-theme="dark"`** to switch an element (or the whole `<html>`) to the dark theme.',
 code:{lang:'html',file:'components.html',partial:false,
  src:R`<link rel="stylesheet" href="${BS}">
<nav class="navbar bg-dark px-3" data-bs-theme="dark">
  <span class="navbar-brand">MyShop</span>
</nav>
<div class="container mt-3">
  <button class="btn btn-primary">Buy</button>
  <button class="btn btn-success">Save</button>
  <button class="btn btn-outline-danger">Delete</button>
  <div class="card mt-3" style="width: 16rem;" data-bs-theme="dark">
    <div class="card-body">
      <h5 class="card-title">Laptop</h5>
      <p class="card-text">Core i5, 8 GB RAM</p>
      <span class="badge bg-warning text-dark">Rs 85,000</span>
    </div>
  </div>
</div>`.replace('${BS}',BS),
  lines:[[1,'Link Bootstrap.'],[2,'A `navbar` with a dark background; `px-3` = padding left and right; `data-bs-theme="dark"` makes its text light.'],[3,'`navbar-brand`: the site name in the bar.'],[4,'Close the navbar.'],[5,'A container with top margin.'],[6,'`btn btn-primary`: a blue button.'],[7,'`btn-success`: a green button.'],[8,'`btn-outline-danger`: a red outlined button.'],[9,'A `card` 16rem wide with the **dark theme**.'],[10,'`card-body` adds padding inside the card.'],[11,'The card title.'],[12,'The card text.'],[13,'A `badge`: a small yellow label for the price.'],['14-16','Close card-body, card and container.']],
  note:'Needs internet for Bootstrap.'},
 points:['Colour words repeat everywhere: primary (blue), success (green), danger (red), warning (yellow), dark, light.','Spacing classes: `m` = margin, `p` = padding, then side (`t`, `b`, `s`, `e`, `x`, `y`) and size 0–5, e.g. `mt-3`, `px-2`.','Put `data-bs-theme="dark"` on `<html>` to make the whole site dark.'],
 task:'Change the card to `data-bs-theme="light"` and add a second button inside it: `btn btn-sm btn-primary`.'},
{title:'A taste of jQuery',
 text:'**jQuery** is an older JavaScript library that makes DOM work shorter. `$("#id")` finds an element, and methods like `.click()`, `.fadeIn()` and `.text()` do the rest. Many existing websites still use it.',
 code:{lang:'html',run:'js',file:'jquery.html',
  src:R`<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<button id="show">Show message</button>
<button id="hide">Hide</button>
<p id="msg" style="display:none">Hello from jQuery!</p>
<script>
  $(document).ready(function () {
    $("#show").click(function () {
      $("#msg").fadeIn();
    });
    $("#hide").click(function () {
      $("#msg").fadeOut();
    });
  });
</script>`,
  lines:[[1,'Load the jQuery library from its CDN.'],[2,'A button with id `show`.'],[3,'A button with id `hide`.'],[4,'A hidden paragraph (`display:none`).'],[5,'Start our own script.'],[6,'`$(document).ready(...)`: run this code once the page is loaded.'],[7,'`$("#show")` finds the Show button (same selector as CSS); `.click(...)` sets what happens on click.'],[8,'`.fadeIn()` makes the paragraph appear smoothly.'],[9,'End of the click function.'],[10,'Same idea for the Hide button.'],[11,'`.fadeOut()` hides it smoothly.'],[12,'End of that click function.'],[13,'End of ready.'],[14,'End of the script.']],
  note:'jQuery loads from the internet, so the preview needs internet.'},
 table:{head:['Plain JavaScript','jQuery'],rows:[['`document.getElementById("msg")`','`$("#msg")`'],['`el.addEventListener("click", f)`','`$("#show").click(f)`'],['`el.textContent = "Hi"`','`$("#msg").text("Hi")`']]},
 tip:'New projects usually use plain JavaScript (Week 6) or a framework like Angular (Week 14), but reading jQuery is still a useful skill.'}
],
quiz:[
 ['Which method gives you the drawing context of a canvas?',['canvas.draw()','canvas.getContext("2d")','canvas.paint()','document.getCanvas()'],1,'getContext("2d") returns the object with fillRect, arc, fillText…'],
 ['On a canvas, where is the point (0, 0)?',['Centre','Bottom-left','Top-left','Bottom-right'],2,'x grows to the right and y grows downwards from the top-left.'],
 ['Which is TRUE about SVG?',['It is drawn only with JavaScript','It stays sharp when zoomed','It cannot draw circles','It needs Flash'],1,'SVG is vector graphics: shapes, not pixels.'],
 ['Which attribute shows play/pause buttons on a video?',['play','controls','buttons','autoplay'],1,'Without controls the user cannot pause.'],
 ['Where does `localStorage.setItem("student","Ali")` save the data?',['On the web server','In the MySQL database','In the user’s browser','In a cookie sent with every request'],2,'localStorage stays in the browser and survives reloads.'],
 ['How many columns does one Bootstrap row have?',['10','12','16','As many as you like'],1,'The Bootstrap grid is based on 12 columns.'],
 ['What does `col-12 col-md-6` mean?',['Always half width','Full width on phones, half width from tablets (≥768px) up','12 columns of 6px','Hidden on phones'],1,'Smaller prefix for phones, md for ≥768px.'],
 ['Which class makes a green Bootstrap button?',['btn btn-green','btn btn-success','button-success','btn-primary'],1,'success = green, primary = blue, danger = red.'],
 ['How do you switch a Bootstrap element to dark mode?',['class="dark"','data-bs-theme="dark"','style="dark"','theme="night"'],1,'Bootstrap 5.3 uses the data-bs-theme attribute.'],
 ['In jQuery, what does `$("#msg")` do?',['Creates a variable named msg','Finds the element with id msg','Sends an AJAX request','Prints msg'],1,'It uses a CSS selector to find elements.']
],
lab:{title:'Week 13 lab: Responsive product page with Bootstrap',steps:['Create `products.html` with the viewport meta tag and the Bootstrap CDN link.','Add a dark navbar with your shop name.','Make a grid of 6 product **cards** (`col-12 col-md-6 col-lg-4`), each with a title, text, price badge and a Buy button.','Add a short `<video controls>` or `<audio controls>` advert at the top.','Add a `<canvas>` that draws your shop logo (a rectangle, a circle and the shop name).','Save the visitor’s name with `localStorage` and greet them on the next visit.','Test at phone, tablet and laptop sizes (Ctrl+Shift+M in Chrome).'],note:'Bootstrap and jQuery **CDN** links (content delivery network: fast public servers that host common files) need internet. You can also download Bootstrap and link the local file.'}
});
})();
