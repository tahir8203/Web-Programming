/* Week 12 — Web services (continued) + Responsive web design: HTML5 intro. Baseline: course outline (Week 12). */
(function(){const R=String.raw;
WP.week(12,{
title:'Web Services & HTML5 Intro',
summary:'SOAP vs REST, calling a SOAP service from PHP, JSON vs XML, then HTML5 semantic tags, new inputs and media queries.',
intro:'First we finish **web services**: how one program asks another program for data over HTTP. Then we start **responsive web design** with HTML5: pages that look good on a phone *and* a laptop.',
goals:['Compare SOAP and REST web services','Call a SOAP service from PHP with `SoapClient` and handle errors','Read and write JSON in JavaScript and PHP, and compare it with XML','Build an HTML5 page with semantic tags, the viewport meta tag, new input types and media queries'],
lessons:[
{title:'SOAP vs REST',
 text:'A **web service** is a program on a server that other programs can call over HTTP. Last week we met **SOAP**: XML envelopes and a WSDL file. Today most new services use **REST**: simple URLs, HTTP methods (GET, POST, PUT, DELETE) and usually **JSON** data.',
 points:['**SOAP** = a strict protocol. Every message is an XML envelope; the WSDL describes the operations.','**REST** = a style. Each thing has a URL (`/api/students/2`) and the HTTP method says what to do.','SOAP is common in banks and government systems; REST is common in mobile apps and websites.','Both travel over HTTP, so both work with PHP.'],
 table:{head:['','SOAP','REST'],rows:[['Data format','XML only','Usually JSON (XML also possible)'],['Description file','WSDL','Optional (e.g. OpenAPI)'],['How you call it','One URL, operation name inside the XML','Different URLs + GET / POST / PUT / DELETE'],['Message size','Bigger (envelope)','Smaller'],['PHP tool','`SoapClient`, `SoapServer`','`file_get_contents`, `curl`, `json_decode`']]},
 viz:{type:'rest'},
 tip:'REST: **nouns** in the URL (`/students`), **verbs** in the HTTP method (GET, POST…).'},
{title:'Calling a SOAP service from PHP',
 text:'In Week 11 we built a SOAP server with an operation `getGrade(marks)`. A **SOAP client** reads the WSDL and then calls the operation like a normal PHP function. PHP builds the XML envelope for us.',
 viz:{type:'soap'},
 code:{lang:'php',file:'client.php',
  src:R`<?php
try {
    $client = new SoapClient("http://localhost/soap/result.wsdl");
    $grade = $client->getGrade(78);
    echo "Grade for 78 marks: " . $grade;
} catch (SoapFault $e) {
    echo "Service error: " . $e->getMessage();
}
?>`,
  lines:[[1,'`<?php` starts PHP code.'],[2,'`try` = “try this code; if something fails, jump to `catch`”. Network calls can fail.'],[3,'`new SoapClient(...)` reads the **WSDL** file, so PHP learns which operations the service has.'],[4,'Call the remote operation like a normal function. PHP sends a SOAP envelope with 78 and gets back the answer (78 → `"B"`).','(the server answers: B)'],[5,'Print the result. The dot `.` joins two strings.','Grade for 78 marks: B'],[6,'`catch (SoapFault $e)` runs only if the service is down or the WSDL is wrong.'],[7,'`getMessage()` gives the error text (not run here, because the call worked).'],[8,'End of the try/catch block.'],[9,'`?>` ends PHP.']],
  output:'Grade for 78 marks: B',
  note:'Needs the Week 11 SOAP server running in XAMPP (and the **soap** extension enabled in php.ini). This panel shows the page the client sends to the browser.'},
 mistake:{wrong:'$client = new SoapClient("result.php");',right:'$client = new SoapClient("http://localhost/soap/result.wsdl");',why:'The client needs the **WSDL** address (a full URL), not the PHP file name.'},
 task:'Change 78 to 91 and to 40. What grades come back? (Week 11 rule: 85+ A, 70+ B, 60+ C, 50+ D, else F.)',
 answer:'91 → **A** (85 or more). 40 → **F** (below 50). And 78 → **B** (70 or more).'},
{title:'JSON vs XML',
 text:'Web services send data as text. **XML** uses tags like HTML. **JSON** (JavaScript Object Notation) uses `{ }` for objects and `[ ]` for lists. JSON is shorter, so most REST APIs use it.',
 table:{head:['Same student in XML','Same student in JSON'],rows:[['`<student><name>Ali</name><semester>7</semester></student>`','`{"name": "Ali", "semester": 7}`']]},
 code:[{title:'JSON in JavaScript',lang:'js',file:'json.js',
  src:R`const text = '{"name":"Ali","semester":7,"courses":["Web","Compiler"]}';
const student = JSON.parse(text);
console.log(student.name);
console.log(student.courses[0]);
student.semester = 8;
console.log(JSON.stringify(student));`,
  lines:[[1,'A JSON **string**, as it arrives from a server. Keys always use double quotes.'],[2,'`JSON.parse()` turns the text into a real JavaScript **object**.'],[3,'Read a property with a dot.','Ali'],[4,'`courses` is an array; `[0]` is the first item.','Web'],[5,'Change a value in the object.'],[6,'`JSON.stringify()` turns the object back into text, ready to send to a server.','{"name":"Ali","semester":8,"courses":["Web","Compiler"]}']]},
 {title:'JSON in PHP',lang:'php',file:'student.php',
  src:R`<?php
$student = ["name" => "Ali", "semester" => 7];
echo json_encode($student);
?>`,
  lines:[[1,'Start PHP.'],[2,'An associative array with two keys.'],[3,'`json_encode()` turns the PHP array into JSON text. A REST API echoes exactly this.','{"name":"Ali","semester":7}'],[4,'End PHP.']],
  output:'{"name":"Ali","semester":7}'}],
 mistake:{wrong:"{'name': 'Ali'}",right:'{"name": "Ali"}',why:'JSON allows **double quotes only**. Single quotes make `JSON.parse` throw an error.'},
 tip:'The opposite of `json_encode()` in PHP is `json_decode($text, true)`, which gives back an array.'},
{title:'HTML5 and semantic tags',
 text:'**HTML5** is the current version of HTML. It added **semantic tags**: tags whose names say what the content *is*. They look like plain `<div>`s, but browsers, search engines and screen readers understand the page better.',
 points:['`<header>` top of the page or a section (logo, title).','`<nav>` the main menu links.','`<main>` the main content (only one per page).','`<section>` a group of related content; `<article>` a stand-alone item like a news post.','`<aside>` side content; `<footer>` bottom info (copyright, contact).'],
 code:{lang:'html',file:'index.html',
  src:R`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>UCP News</title>
</head>
<body>
  <header>
    <h1>UCP Okara News</h1>
  </header>
  <nav>
    <a href="#">Home</a> | <a href="#">Events</a>
  </nav>
  <main>
    <section>
      <h2>Latest</h2>
      <article>
        <h3>Sports Day on Friday</h3>
        <p>All students are invited to the ground at 9 am.</p>
      </article>
    </section>
  </main>
  <footer>
    <p>&copy; 2026 UCP Okara</p>
  </footer>
</body>
</html>`,
  lines:[[1,'The HTML5 doctype: short and simple.'],[2,'`lang="en"` tells browsers and screen readers the page is in English.'],[3,'Start of the head.'],[4,'`charset="UTF-8"` lets the page show every language and symbol.'],[5,'Text on the browser tab.'],[6,'End of the head.'],[7,'Start of the visible body.'],[8,'`<header>`: the top part of the page.'],[9,'The site title.'],[10,'Close the header.'],[11,'`<nav>`: the main navigation links.'],[12,'Two links separated by a bar.'],[13,'Close the nav.'],[14,'`<main>`: the main content of this page.'],[15,'`<section>`: a themed group (latest news).'],[16,'The section heading.'],[17,'`<article>`: one complete news item that could stand alone.'],[18,'The article title.'],[19,'The article text.'],[20,'Close the article.'],[21,'Close the section.'],[22,'Close main.'],[23,'`<footer>`: the bottom of the page.'],[24,'`&copy;` shows ©.'],[25,'Close the footer.'],['26-27','Close body and html.']]},
 mistake:{wrong:'<div class="header"> … <div class="footer">',right:'<header> … <footer>',why:'Both look the same, but the semantic tags **tell the meaning**, which helps **SEO** (search engine optimisation: Google understands and ranks the page better) and **accessibility** (screen readers for blind users can jump straight to the menu or the main content).'}},
{title:'Viewport meta tag and new input types',
 text:'Phones pretend to be about 980px wide unless we tell them not to. The **viewport meta tag** says “use the real phone width”. HTML5 also added new **input types**: the browser shows the right keyboard or picker and checks the value for free.',
 code:{lang:'html',file:'register.html',
  src:R`<meta name="viewport" content="width=device-width, initial-scale=1">
<form action="register.php" method="post">
  <input type="text" name="name" placeholder="Full name" required><br>
  <input type="email" name="email" placeholder="Email"><br>
  <input type="number" name="age" min="16" max="40" placeholder="Age"><br>
  <input type="date" name="dob"><br>
  <input type="color" name="fav" value="#2563eb"><br>
  <input type="range" name="level" min="1" max="10"><br>
  <button type="submit">Register</button>
</form>`,
  lines:[[1,'**Viewport**: page width = device width, zoom 100%. Put it in the `<head>` of every responsive page.'],[2,'A form that POSTs to register.php.'],[3,'`placeholder` shows grey hint text; `required` means the form will not submit while this box is empty.'],[4,'`type="email"`: the browser checks for an @ and phones show an email keyboard.'],[5,'`type="number"` with `min`/`max`: only numbers 16–40 are accepted; small arrows appear.'],[6,'`type="date"`: a calendar date picker.'],[7,'`type="color"`: a colour picker; `value` is the starting colour.'],[8,'`type="range"`: a slider from 1 to 10.'],[9,'The submit button. Try it with the name empty, then with a wrong email.'],[10,'Close the form.']]},
 tip:'HTML5 checks are a convenience. PHP must **still check** the data on the server.',
 task:'Add `<input type="tel" pattern="03[0-9]{9}">` for a mobile number and test it.'},
{title:'Media queries: one page, many screens',
 text:'**Responsive web design** = one page that adapts to every screen. A **media query** is a CSS block that only applies when a condition is true, e.g. “screen at least 600px wide”. We design for the phone first, then add rules for bigger screens.',
 viz:{type:'responsive'},
 code:{lang:'css',file:'style.css',
  html:'<div class="grid"><div class="box">Product 1</div><div class="box">Product 2</div><div class="box">Product 3</div><div class="box">Product 4</div><div class="box">Product 5</div><div class="box">Product 6</div></div>',
  src:R`.box { background: lightblue; padding: 20px; text-align: center; }
.grid { display: grid; grid-template-columns: 1fr; gap: 10px; }
@media (min-width: 600px) {
  .grid { grid-template-columns: 1fr 1fr; }
}
@media (min-width: 900px) {
  .grid { grid-template-columns: 1fr 1fr 1fr; }
  body { background: #f0f9ff; }
}`,
  lines:[[1,'Every product box: light blue, padding, centred text.'],[2,'**Phone first**: a grid with **one** column (`1fr` = one equal share) and 10px gaps.'],[3,'Media query: the rules inside apply only when the screen is **600px or wider**.'],[4,'Tablet: two equal columns.'],[5,'Close the first media query.'],[6,'A second query for screens **900px or wider**.'],[7,'Laptop: three columns.'],[8,'Also change the page background on big screens.'],[9,'Close the second media query.']],
  note:'The preview is narrow, so you may see 1 or 2 columns. Press **✎ Try it** to see it wider, or drag the slider in the animation above.'},
 mistake:{wrong:'@media (min-width: 600px) .grid { … }',right:'@media (min-width: 600px) {\n  .grid { … }\n}',why:'The rules go **inside** the media query’s own `{ }`.'},
 task:'Add a media query that makes `h1` 40px on screens 900px or wider.'}
],
quiz:[
 ['Which data format does SOAP use?',['JSON','XML','CSV','HTML'],1,'Every SOAP message is an XML envelope.'],
 ['In REST, what tells the server to delete a record?',['The URL ends with /delete','The DELETE HTTP method','A WSDL file','A cookie'],1,'REST uses HTTP methods as the verbs: GET, POST, PUT, DELETE.'],
 ['What does `new SoapClient("…result.wsdl")` read first?',['The database','The WSDL description of the service','The php.ini file','The browser cookies'],1,'The WSDL tells the client which operations exist.'],
 ['Which is valid JSON?',["{'name':'Ali'}",'{"name":"Ali"}','{name:"Ali"}','<name>Ali</name>'],1,'JSON keys and strings need double quotes.'],
 ['Which JavaScript function turns JSON text into an object?',['JSON.stringify()','JSON.parse()','json_encode()','toString()'],1,'parse = text → object; stringify = object → text.'],
 ['Which tag should hold the main menu links?',['<menu>','<nav>','<header>','<links>'],1,'`<nav>` is the semantic tag for navigation.'],
 ['Why do we add `<meta name="viewport" content="width=device-width, initial-scale=1">`?',['To load faster','So phones use their real width instead of zooming out','To add SEO keywords','To allow JavaScript'],1,'Without it, phones show a tiny zoomed-out desktop page.'],
 ['`@media (min-width: 600px) { … }` applies when…',['the screen is smaller than 600px','the screen is 600px or wider','the page is printed','always'],1,'min-width = at least this wide.'],
 ['Which input type shows a calendar picker?',['type="calendar"','type="date"','type="time"','type="day"'],1,'HTML5 added `type="date"`.']
],
lab:{title:'Week 12 lab: Responsive student news page',steps:['Create `index.html` with the viewport meta tag and `lang="en"`.','Use `<header>`, `<nav>`, `<main>`, at least two `<article>`s inside a `<section>`, and a `<footer>`.','Add a registration form with `email`, `number`, `date` and `required` fields.','Write `style.css` phone-first: articles in one column.','Add media queries: 2 columns at 600px, 3 columns at 900px.','Test it in Chrome DevTools device mode (Ctrl+Shift+M) at phone, tablet and laptop sizes.','Bonus: write `client.php` that calls the Week 11 SOAP `getGrade` service and shows the grade.'],note:'Quiz-3 is held this week (see the course outline).'}
});
})();
