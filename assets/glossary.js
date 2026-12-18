/* Word help for the code boxes: click a word in any code example and a small note says what it means.
   WP.GLOSS[language][word] = short plain-English note.  WP.wordHelp(line, column, language) finds the word. */
(function(){
'use strict';
const G={
html:{
'<!DOCTYPE':'First line of every page. It tells the browser: **this is an HTML5 page**.',
'<html':'The **root** element. Everything on the page is inside it.',
'<head':'Hidden information **about** the page: title, CSS links, meta tags. Not shown on the page.',
'<title':'The text on the **browser tab**.',
'<meta':'Extra information for the browser, e.g. character set or the viewport for phones.',
'<body':'Everything the user **sees** goes inside the body.',
'<h1':'The **main heading** (biggest). Use one per page.','<h2':'A second-level **heading**.','<h3':'A third-level **heading**.','<h4':'A small **heading**.',
'<p':'A **paragraph** of text.','<br':'A **line break**: the next text starts on a new line.','<hr':'A horizontal **line** across the page.',
'<a':'An **anchor** = a link. `href` says where it goes.',
'<img':'An **image**. `src` is the file, `alt` is the text shown if it cannot load.',
'<ul':'An **unordered list** (bullets).','<ol':'An **ordered list** (1, 2, 3…).','<li':'One **list item**.',
'<table':'A **table** of rows and columns.','<tr':'One **table row**.','<th':'A **heading cell** (bold, centred).','<td':'A normal **data cell**.',
'<thead':'The heading rows of a table.','<tbody':'The data rows of a table.','<caption':'The **title** of a table.',
'<form':'A **form** collects input and sends it to the server. `action` = where, `method` = how.',
'<input':'One **input box**. `type` decides its kind: text, password, radio, checkbox, submit…',
'<label':'The **text label** of an input. Clicking it puts the cursor in that input.',
'<select':'A **drop-down list**.','<option':'One choice inside a drop-down list.','<textarea':'A **multi-line** text box.',
'<button':'A clickable **button**.',
'<div':'A plain **block box** used to group things for layout. It has no meaning by itself.',
'<span':'A plain **inline box** used to style a few words inside a line.',
'<b':'**Bold** text.','<strong':'**Important** text (shown bold).','<i':'Italic text.','<em':'**Emphasised** text (shown italic).','<u':'Underlined text.','<small':'Smaller text.',
'<style':'**Internal CSS**: CSS rules written inside the HTML file.',
'<script':'**JavaScript** code, or a link to a .js file with `src`.',
'<link':'Connects another file to the page, usually an **external CSS** file.',
'<header':'The **top** part of a page or section (logo, title). A semantic HTML5 tag.',
'<nav':'A block of **navigation links** (the menu).','<main':'The **main content** of the page (only one).',
'<section':'A **thematic part** of the page, usually with its own heading.','<article':'A **self-contained** piece, e.g. one news post.',
'<aside':'**Side content**, e.g. a sidebar.','<footer':'The **bottom** part: copyright, contact links.',
'<canvas':'An empty **drawing board**. JavaScript draws on it.','<svg':'A drawing made with **tags** (vector graphics, always sharp).',
'<circle':'An SVG **circle**: `cx`, `cy` = centre, `r` = radius.','<rect':'An SVG **rectangle**.','<line':'An SVG **line**.','<text':'SVG **text**.',
'<audio':'Plays a **sound** file. `controls` shows the play button.','<video':'Plays a **video** file. `controls` shows the player buttons.','<source':'One media file; the browser uses the first format it can play.',
'<iframe':'A **page inside the page**.',
href:'**Where the link goes** (a URL or a file name).',src:'**The source file** to load (image, script, video).',alt:'**Alternative text** shown if an image cannot load; read aloud by screen readers.',
id:'A **unique name** for one element. CSS uses `#id`, JavaScript uses `getElementById`.',
class:'A **group name**. Many elements can share one class. CSS uses `.class`.',
style:'**Inline CSS** written directly on this one element.',
type:'The **kind** of input: text, password, email, number, radio, checkbox, submit…',
name:'The **key** the server uses to read this field: `$_POST["name"]`. Without a name the value is not sent.',
value:'The **value** inside the control, or the value sent to the server.',
placeholder:'Grey **hint text** shown while the box is empty.',
action:'**Which file** on the server receives the form data.',
method:'**How** the form data is sent: `get` (in the URL) or `post` (hidden in the body).',
required:'The browser will **not submit** the form while this box is empty.',
checked:'This radio button / checkbox starts **selected**.',selected:'This option starts **selected**.',disabled:'The control is greyed out and cannot be used.',
target:'Where to open the link. `_blank` = a **new tab**.',
rel:'The **relationship** to the linked file, e.g. `stylesheet`.',
colspan:'This cell stretches across **several columns**.',rowspan:'This cell stretches down **several rows**.',border:'The table **border** thickness.',
width:'The **width** in pixels.',height:'The **height** in pixels.',
onclick:'Run this JavaScript when the element is **clicked**.',onsubmit:'Run this JavaScript when the form is **submitted**. `return false` stops it.',
onchange:'Run this JavaScript when the value **changes**.',onkeyup:'Run this JavaScript each time a key is **released**.',onload:'Run this JavaScript when the page has **loaded**.',
oninput:'Run this JavaScript on **every change** while typing.',
charset:'The **character set**. `UTF-8` supports every language, including Urdu.',
viewport:'Tells phones to use their **real width** instead of pretending to be a desktop.',
controls:'Show the play / pause buttons.',lang:'The **language** of the page.',for:'Connects the label to the input with that **id**.',
maxlength:'The **most characters** the user may type.',min:'The **smallest** allowed number.',max:'The **largest** allowed number.',pattern:'A **regular expression** the value must match.',
xmlns:'The XML **namespace**: says which vocabulary these tags belong to.',
'&nbsp;':'A **space** that never breaks onto a new line.','&lt;':'Shows the **<** character.','&gt;':'Shows the **>** character.','&amp;':'Shows the **&** character.','&copy;':'Shows the **©** sign.'
},
css:{
color:'The **text colour**.','background-color':'The **fill colour** behind the element.',background:'The background: colour and/or image.','background-image':'A **picture** behind the element.',
'font-size':'How **big** the text is.','font-family':'**Which font** to use. List fallbacks after a comma.','font-weight':'How **bold** the text is.','font-style':'`italic` or `normal`.',
'text-align':'Line the text up **left, center or right**.','text-decoration':'Underline or no underline. `none` removes the link underline.','text-transform':'Change the case: `uppercase`, `lowercase`, `capitalize`.',
'line-height':'The **space between lines** of text.','letter-spacing':'The space between letters.',
margin:'Space **outside** the border (pushes other elements away).','margin-top':'Outside space **above**.','margin-bottom':'Outside space **below**.','margin-left':'Outside space on the **left**.','margin-right':'Outside space on the **right**.',
padding:'Space **inside** the border, around the content.',border:'The **line around** the box: width, style, colour.','border-radius':'**Rounded corners**.','border-collapse':'`collapse` joins table cell borders into single lines.',
width:'How **wide** the content is.',height:'How **tall** the content is.','max-width':'The box never gets **wider** than this.','min-width':'The box never gets **narrower** than this.','min-height':'The box never gets **shorter** than this.',
'box-sizing':'`border-box` = width **includes** padding and border (easier maths).',
display:'How the box behaves: `block`, `inline`, `inline-block`, `flex`, `grid` or `none` (hidden).',
position:'How the box is placed: `static`, `relative`, `absolute`, `fixed` or `sticky`.',
top:'Distance from the **top** (works only with a position).',left:'Distance from the **left**.',right:'Distance from the **right**.',bottom:'Distance from the **bottom**.',
'z-index':'Which box is **on top** when boxes overlap. Bigger = closer to you.',
float:'Push the box to the left or right so text wraps around it.',clear:'Start **below** floated boxes.',overflow:'What happens to content that does not fit: `hidden`, `scroll`, `auto`.',
'flex-wrap':'`wrap` lets flex items move to the **next line** when there is no room.','justify-content':'Line flex items up along the **main** direction (usually left ↔ right).','align-items':'Line flex items up along the **cross** direction (usually top ↔ bottom).',
gap:'The **space between** flex or grid items.','flex-direction':'`row` (side by side) or `column` (stacked).',
'grid-template-columns':'How many **columns** the grid has and how wide each is.',
'box-shadow':'A **shadow** behind the box.',opacity:'Transparency: `1` = solid, `0` = invisible.',cursor:'The **mouse pointer** shape. `pointer` = the hand.',
transition:'Change a property **smoothly** over time instead of instantly.',transform:'Move, rotate or scale the box.',
'list-style':'The bullet style of a list. `none` removes bullets.','object-fit':'How an image fills its box. `cover` crops instead of stretching.',
auto:'Let the browser **work it out**. `margin: 0 auto` centres a box.',solid:'A normal continuous **line** border.',none:'**Nothing**: hides the thing or removes the style.',
block:'Starts on a **new line** and takes the full width.',inline:'Stays **in the line** of text; width and height are ignored.','inline-block':'Stays in the line **but** accepts width and height.',
flex:'Turns the box into a **flex container**: its children line up in a row.',grid:'Turns the box into a **grid container**: children sit in rows and columns.',
relative:'Stays in place but can be **nudged** with top/left; also the anchor for absolute children.',absolute:'Taken out of the flow and placed **exactly** inside the nearest positioned parent.',fixed:'Stuck to the **screen**; does not move when you scroll.',sticky:'Scrolls normally, then **sticks** at the top.',
center:'In the **middle**.',bold:'**Thick** text.',wrap:'Items may move to the **next line**.',pointer:'The **hand** cursor.',
'@media':'A **media query**: the rules inside apply only when the screen matches (e.g. narrow phones).',
':hover':'Applies while the **mouse is over** the element.',':link':'A link that has **not** been visited.',':visited':'A link the user **has** visited.',':active':'While the element is being **clicked**.',':focus':'While the input has the **cursor** in it.',
':first-child':'The **first** child of its parent.',':last-child':'The **last** child of its parent.',':nth-child':'Pick children by **number**: `even`, `odd`, `3`…',
'!important':'**Overrides** every other rule. Avoid it unless nothing else works.',
rgb:'A colour from **red, green, blue** values (0–255).'
},
js:{
let:'Creates a **variable** whose value can change later.',const:'Creates a **constant**: its value cannot be re-assigned.',var:'The old way to create a variable. Prefer `let` / `const`.',
function:'A **named block of code** you can run (call) many times.',return:'**Send a value back** and leave the function. In `onsubmit`, `return false` stops the form.',
if:'Run the next block **only when** the condition is true.',else:'Run this block when the `if` condition was **false**.',for:'A **loop**: repeat the block a number of times.',while:'A loop that repeats **while** the condition is true.',
true:'The boolean value **yes**.',false:'The boolean value **no**.',null:'**Nothing** on purpose.',undefined:'A variable that has **no value yet**.',
document:'The **whole page** as an object (the DOM). Use it to find and change elements.',window:'The **browser window**. Global things live here.',
getElementById:'Find the **one element** with this id.',querySelector:'Find the **first element** that matches a CSS selector.',querySelectorAll:'Find **all elements** that match a CSS selector.',
createElement:'Make a **new element** in memory (not on the page yet).',appendChild:'**Attach** an element as the last child, so it appears on the page.',remove:'**Delete** this element from the page.',
innerHTML:'The **HTML inside** an element. Setting it replaces the content.',textContent:'The **plain text** inside an element (safe: tags are not run).',
value:'What the user **typed** in an input.',style:'The element’s **inline CSS**, e.g. `el.style.color = "red"`.',classList:'The element’s **list of classes**: `add`, `remove`, `toggle`.',
addEventListener:'**Listen** for an event (click, input…) and run a function when it happens.',
alert:'Show a **pop-up message** box.',confirm:'Pop-up with OK / Cancel; gives true or false.',prompt:'Pop-up that asks the user to type something.',
console:'The developer **console** (press F12).',log:'**Print** a value in the console.',
length:'**How many** characters (string) or items (array).',trim:'Remove spaces from the **start and end**.',test:'Check a string against a **regular expression** → true or false.',
push:'**Add** an item to the end of an array.',forEach:'Run a function **once for each** item.',map:'Make a **new array** by changing every item.',filter:'Make a new array with only the items that **pass a test**.',
parseInt:'Turn text into a **whole number**.',parseFloat:'Turn text into a **decimal number**.',Number:'Turn a value into a **number**.',String:'Turn a value into **text**.',
JSON:'The built-in object for **JSON text**.',stringify:'Object → **JSON text**.',parse:'JSON text → **object**.',
XMLHttpRequest:'The browser object that sends a request **in the background** (AJAX).',open:'Set up the request: method, URL, async.',send:'**Send** the request to the server.',
onload:'Runs when the response has **fully arrived**.',onreadystatechange:'Runs every time `readyState` **changes**.',readyState:'The request’s progress from **0** (not sent) to **4** (done).',status:'The HTTP **status code**: 200 = OK, 404 = not found.',responseText:'The server’s **answer as text**.',
fetch:'The modern way to send a request; gives back a **promise**.',then:'Run this **when the promise finishes**.',async:'Marks a function that can **wait** with `await`.',await:'**Wait** for a promise before going on.',
localStorage:'Small text storage **in the browser** that stays after closing it.',setItem:'**Save** a value under a key.',getItem:'**Read** the value saved under a key.',removeItem:'**Delete** a saved key.',
navigator:'Information about the **browser** and device.',geolocation:'The API that asks for the user’s **location**.',
history:'The pages visited in **this tab**.',location:'The **current address**. Setting `location.href` goes to another page.',back:'Go to the **previous** page.',forward:'Go to the **next** page.',reload:'**Refresh** the page.',href:'The full **URL**.',
getContext:'Get the **drawing tool** of a canvas (`"2d"`).',fillStyle:'The **fill colour** for the next shapes.',fillRect:'Draw a **filled rectangle**: x, y, width, height.',fillText:'Draw **text** on the canvas.',beginPath:'Start a **new shape**.',arc:'Draw a **circle or curve**.',fill:'**Fill** the current shape with colour.',stroke:'Draw the **outline** of the current shape.',
event:'Information about **what just happened** (which key, which element).',preventDefault:'**Stop** the browser’s normal action (e.g. sending the form).',this:'The **current object** / the element the event happened on.',
new:'**Create** a new object from a class.',typeof:'Tells the **type** of a value.',setTimeout:'Run a function **once, later** (after some milliseconds).',setInterval:'Run a function **again and again** every few milliseconds.',
'===':'**Strictly equal**: same value **and** same type.','!==':'**Not** strictly equal.','==':'Equal after converting types (prefer `===`).','!=':'Not equal.','&&':'**AND**: both sides must be true.','||':'**OR**: at least one side must be true.','=>':'An **arrow function**: a short way to write a function.',
'$':'In jQuery, `$("…")` **finds elements** with a CSS selector.'
},
php:{
'<?php':'**PHP starts here.** Everything until `?>` is run by the server.','?>':'**PHP ends here.** After this, normal HTML continues.','<?=':'Short for `<?php echo` — print a value.',
echo:'**Print** text into the page that is sent to the browser.',print:'Print text (like `echo`).',
'$_GET':'Array of form data that came **in the URL** (method="get").','$_POST':'Array of form data that came **hidden in the request body** (method="post").',
'$_SESSION':'Array of data kept **on the server** for this visitor (needs `session_start()`).','$_COOKIE':'Array of **cookies** the browser sent.','$_SERVER':'Information about the **request and the server**.','$_REQUEST':'GET + POST + cookie data together.','$_FILES':'Uploaded files.',
'$this':'**This object** — used inside a class to reach its own properties and methods.',
if:'Run the next block **only when** the condition is true.',else:'Run this block when the condition was **false**.',elseif:'**Otherwise, check** another condition.',
foreach:'A loop that visits **every element** of an array.',as:'In `foreach`, names the variable for the **current element**.',for:'A loop that repeats a **counted** number of times.',while:'A loop that repeats **while** the condition is true.',
function:'A **named block of code** you can reuse.',return:'**Send a value back** from the function.',
isset:'Is this variable **set** (does it exist and is not null)? Use it before reading form data.',empty:'Is this value **empty** ("", 0, null or not set)?',
htmlspecialchars:'Makes user text **safe to show**: turns `<` into `&lt;` so no one can inject HTML/JS.',trim:'Remove spaces from the **start and end**.',strlen:'**Length** of a string.',strtoupper:'Change text to **UPPERCASE**.',strtolower:'Change text to **lowercase**.',
count:'**How many** elements are in the array.',array:'Creates an **array** (same as `[ ]`).',array_sum:'**Add up** all numbers in an array.',implode:'**Join** array items into one string.',explode:'**Split** a string into an array.',in_array:'Is this value **inside** the array?',
date:'The current **date/time** as formatted text.',time:'The current time in **seconds** since 1970 (used for cookie expiry).',
header:'Send an **HTTP header**. `header("Location: x.php")` redirects to another page. Must come before any output.',exit:'**Stop** the script now.',die:'Stop the script and show a message.',
include:'**Paste another PHP file** here.',require:'Like include, but **stops** if the file is missing.',require_once:'Require the file **only once**.',
mysqli_connect:'**Open a connection** to MySQL: host, user, password, database.',mysqli_query:'**Run an SQL command** on the connection.',mysqli_fetch_assoc:'Get the **next row** of the result as an array (`$row["name"]`).',mysqli_num_rows:'**How many rows** the query returned.',mysqli_close:'**Close** the database connection.',mysqli_connect_error:'The **error message** if the connection failed.',
prepare:'Make a **prepared statement**: SQL with `?` placeholders (stops SQL injection).',bind_param:'**Fill the `?` placeholders** safely: `"s"` = string, `"i"` = integer.',execute:'**Run** the prepared statement.',get_result:'Get the rows a prepared SELECT returned.',fetch_assoc:'The **next row** as an array.',
fopen:'**Open a file**. Mode `"r"` = read, `"w"` = write (erase first), `"a"` = append.',fwrite:'**Write text** into the open file.',fclose:'**Close** the file.',fgets:'Read **one line** from the file.',feof:'Have we reached the **end of the file**?',
file_exists:'Does this **file exist**? true / false.',file_get_contents:'Read the **whole file** into one string.',file_put_contents:'Write a string into a file in **one step**.',file:'Read a file into an **array of lines**.',
PHP_EOL:'The **new-line** character for this system.',FILE_APPEND:'Add to the end instead of replacing.',
setcookie:'Ask the browser to **save a cookie**: name, value, expiry time.',session_start:'**Start or continue** the session. Must be the first thing on the page.',session_destroy:'**Delete** the whole session (log out).',session_unset:'Remove all session variables.',
password_hash:'Turn a password into a **safe scrambled hash** for storing.',password_verify:'Check a typed password **against the stored hash**.',
class:'A **blueprint** for objects: it lists their properties and methods.',new:'**Create an object** from a class.',public:'Can be used from **anywhere**.',private:'Can be used **only inside** this class.',protected:'Can be used inside this class **and its child classes**.',
extends:'**Inherit**: this class gets everything from the parent class.',__construct:'The **constructor**: runs automatically when an object is created.',parent:'The **parent class**. `parent::__construct()` runs the parent’s constructor.',static:'Belongs to the **class itself**, not to one object.',
json_encode:'PHP array → **JSON text**.',json_decode:'JSON text → **PHP array/object**.',simplexml_load_file:'Read an **XML file** into an object.',
SoapServer:'PHP’s built-in class to **offer** a SOAP service.',SoapClient:'PHP’s built-in class to **call** a SOAP service.',
true:'The boolean value **yes**.',false:'The boolean value **no**.',null:'**No value**.',
'=>':'In an array: **key => value**. “This key points to this value.”','->':'**Reach inside an object**: `$obj->name` (property) or `$obj->save()` (method).','::':'Reach a **static** member or the parent class.',
'.':'In PHP the dot **joins strings**: `"Hi " . $name`.','==':'Equal (after converting types).','===':'Equal value **and** type.','!=':'Not equal.','&&':'**AND**: both must be true.','||':'**OR**: at least one must be true.',
'$':'Every PHP **variable** starts with `$`.'
},
sql:{
CREATE:'**Make** a new database or table.',DATABASE:'A **database**: a named collection of tables.',TABLE:'A **table**: rows and columns of data.',USE:'**Switch** to this database.',
INSERT:'**Add** a new row.',INTO:'…**into** which table.',VALUES:'The **values** for the new row, in column order.',
SELECT:'**Read** rows. `*` means all columns.',FROM:'…**from** which table.',WHERE:'**Only the rows** that match this condition.',ORDER:'`ORDER BY` **sorts** the result.',BY:'Sort / group **by** this column.',LIMIT:'Return at most this **many rows**.',
UPDATE:'**Change** existing rows (always add WHERE!).',SET:'The **new values**.',DELETE:'**Remove** rows (always add WHERE!).',DROP:'**Delete** a whole table or database.',
INT:'A **whole number** column.',VARCHAR:'A **text** column up to N characters.',TEXT:'A long text column.',DATE:'A date column.',
PRIMARY:'`PRIMARY KEY` = the column that **uniquely identifies** each row.',KEY:'An index / key column.',AUTO_INCREMENT:'MySQL fills this number **automatically**: 1, 2, 3…',NOT:'`NOT NULL` = this column **must** have a value.',NULL:'**No value**.',UNIQUE:'No two rows may have the **same** value here.',
AND:'Both conditions must be true.',OR:'At least one condition must be true.',LIKE:'Text **pattern** match; `%` = any characters.',COUNT:'**How many** rows.',DESC:'**Descending** order (big → small).',ASC:'**Ascending** order (small → big).'
},
py:{
print:'**Show** a value on the screen.',input:'**Ask the user** to type something; gives back text.',
def:'**Define a function**.',return:'**Send a value back** from the function.',
if:'Run the indented block **only when** the condition is true.',elif:'**Else-if**: check another condition.',else:'Run this block when nothing above was true.',
for:'A loop that visits **each item** of a list or range.',in:'**Inside**: `for x in list` or `if x in list`.',while:'A loop that repeats **while** the condition is true.',range:'Makes a sequence of numbers: `range(5)` = 0,1,2,3,4.',
int:'Turn text into a **whole number**.',float:'Turn text into a **decimal number**.',str:'Turn a value into **text**.',len:'**How many** items or characters.',
True:'The boolean value **yes**.',False:'The boolean value **no**.',None:'**No value**.',and:'Both must be true.',or:'At least one must be true.',not:'The **opposite**.',
append:'**Add** an item to the end of a list.',sum:'**Add up** the numbers in a list.',max:'The **largest** value.',min:'The **smallest** value.',
import:'**Load a module** (ready-made code) so you can use it.',from:'Import only **some names** from a module.',as:'Give it a **short name**.',
open:'**Open a file**: `"r"` read, `"w"` write (erase first), `"a"` append.',with:'Opens the file and **closes it automatically** at the end of the block.',write:'**Write text** into the file.',read:'Read the **whole file**.',readlines:'Read the file into a **list of lines**.',
json:'The module for **JSON text**.',dumps:'Python data → **JSON text**.',loads:'JSON text → **Python data**.',
items:'All **key, value pairs** of a dictionary.',keys:'All **keys** of a dictionary.',values:'All **values** of a dictionary.',get:'Read a key safely; gives a default if it is missing.',
Flask:'The class that creates a **Flask web app**.',route:'Connects a **URL** to the function below it.',request:'The incoming request: form data, method…',render_template:'Fill an HTML template and send it.',run:'**Start** the development web server.',
'@app.route':'A **decorator**: “when this URL is opened, run the function below”.',__name__:'The name of the current file/module.'
},
ts:{
import:'**Bring in** something from another file or library.',export:'Make this class **usable from other files**.',from:'…**from** which file or package.',
class:'A **blueprint** holding data (properties) and actions (methods).',constructor:'Runs when the object is **created**; Angular gives services here.',
'@Component':'A **decorator** that turns the class into an Angular **component** (a piece of the screen).','@Injectable':'A decorator that makes the class a **service** Angular can give to components.',
selector:'The **tag name** of the component, e.g. `<app-root>`.',template:'The component’s **HTML** written inline.',templateUrl:'The **HTML file** of the component.',standalone:'The component works **without an NgModule**.',imports:'Other components/modules this component **uses**.',providedIn:'`root` = **one shared copy** of the service for the whole app.',
string:'The **text** type.',number:'The **number** type.',boolean:'The **true/false** type.',any:'**Any** type (switches type checking off).',
private:'Usable **only inside** this class.',public:'Usable from **anywhere**.',this:'**This object**: reach its own properties and methods.',
ngModel:'**Two-way binding**: the input and the variable always hold the same value.',ngFor:'**Repeat** this element for every item of an array.',ngIf:'**Show** this element only when the condition is true.',
'@for':'**Repeat** this block for every item of an array.','@if':'**Show** this block only when the condition is true.','@else':'Shown when the `@if` condition was false.',track:'Tells Angular how to **recognise each item** in the list.',
HttpClient:'Angular’s service for **HTTP requests** to an API.',Observable:'A **stream** of future values; use `subscribe` to receive them.',subscribe:'**Start listening**: run this function when the data arrives.',inject:'Ask Angular for a **service**.',
'{{':'**Interpolation**: show the value of a variable in the HTML.','}}':'End of interpolation.',
let:'A variable.',const:'A constant.',return:'Send a value back.',new:'Create an object.',interface:'Describes the **shape** of an object (which fields, which types).'
},
bash:{
git:'The **version control** program.',init:'Turn this folder into a **Git repository**.',add:'**Stage** files: choose what goes into the next commit.',commit:'**Save a snapshot** of the staged files with a message.',
push:'**Upload** your commits to GitHub.',pull:'**Download** new commits from GitHub.',clone:'**Copy** a repository from GitHub to your PC.',status:'Show which files are **changed or staged**.',
remote:'The **online copy** of the repository (GitHub).',origin:'The usual **name** of your GitHub remote.',main:'The **main branch**.',branch:'A separate **line of work**.',log:'Show the **history** of commits.',
cd:'**Change directory**: go into a folder.',mkdir:'**Make** a new folder.',ls:'**List** the files in this folder.',
npm:'The **package manager** of Node.js.',install:'**Download and install** a package.',ng:'The **Angular CLI** command.',serve:'Build the app and open a **local dev server**.',new:'Create a **new project**.',generate:'Create a new **component / service** file set.',
pip:'The **package installer** of Python.',python:'Run a **Python** file.'
},
http:{
GET:'**Ask for** a page or data. Nothing changes on the server.',POST:'**Send data** to the server (forms, logins).',PUT:'**Update** something on the server.',DELETE:'**Remove** something on the server.',
Host:'**Which website** on that server we want.','User-Agent':'**Which browser** is asking.',Accept:'Which **kinds of content** the browser understands.',
'Content-Type':'The **kind of data** in the body, e.g. `text/html` or `application/json`.','Content-Length':'The **size** of the body in bytes.',Cookie:'Cookies the browser **sends back** to the server.','Set-Cookie':'The server asks the browser to **save** a cookie.',
'200':'**OK** — the request worked.','201':'**Created** — a new item was made.','204':'**No Content** — it worked, nothing to send back.','301':'**Moved permanently** — go to the new address.','404':'**Not Found** — no such page.','500':'**Server error** — the server code crashed.'
},
xml:{'<?xml':'The **XML declaration**: version and character set.'},
json:{true:'The boolean value **yes**.',false:'The boolean value **no**.',null:'**No value**.'}
};
WP.GLOSS=G;
/* which dictionaries to search for each language (a PHP file also contains HTML and SQL, and so on) */
const ORDER={html:['html','css','js'],css:['css'],js:['js','html'],php:['php','html','sql','css','js'],sql:['sql'],py:['py'],ts:['ts','js','html'],bash:['bash'],http:['http'],xml:['xml'],json:['json']};
function generic(w,lang){
  if(lang==='php'&&/^\$\w+$/.test(w))return 'A PHP **variable**. Variables start with `$` and remember a value.';
  if(lang==='css'){
    if(/^#[0-9a-f]{3,8}$/i.test(w))return 'A **hex colour** code: the amounts of red, green and blue.';
    if(/^\.[\w-]+$/.test(w))return 'A **class selector**: styles every element that has `class="'+w.slice(1)+'"`.';
    if(/^#[\w-]+$/.test(w))return 'An **id selector**: styles the one element that has `id="'+w.slice(1)+'"`.'}
  return null}
const TOKEN=/<\?php|<\?=|<\?xml|\?>|<!DOCTYPE|<\/?[A-Za-z][\w-]*|&[a-z]+;|#[0-9a-fA-F]{3,8}\b|\$_[A-Z]+|\$this|@[A-Za-z][\w.]*|![a-z]+|:[a-z][a-z-]*|[$#.]?[A-Za-z_][\w-]*|\d{3}|===|!==|==|!=|=>|->|::|&&|\|\||\{\{|\}\}/g;
/* find the word under column `col` of `line` and its note; null when there is nothing useful to say */
WP.wordHelp=function(line,col,lang){TOKEN.lastIndex=0;let m,hit=null;
  while((m=TOKEN.exec(line))){if(m.index>col)break;if(col<=m.index+m[0].length)hit=m}
  if(!hit)return null;const w=hit[0],order=ORDER[lang]||[lang];
  const tries=/^\$/.test(w)?[w]:[w,w.replace(/^<\//,'<'),w.replace(/^[.#:]/,'')];
  for(const d of order){const g=G[d];if(!g)continue;
    for(const t of tries){const k=d==='sql'?t.toUpperCase():t;
      // SQL words count only when written in CAPITALS (so the PHP word "as" is not read as SQL)
      if(d==='sql'&&lang!=='sql'&&t!==k)continue;
      if(Object.prototype.hasOwnProperty.call(g,k))return{word:/^</.test(t)&&!/^<[?!]/.test(t)?t+'>':t,text:g[k]}}}
  const gtext=generic(w,lang);return gtext?{word:w,text:gtext}:null};
})();
