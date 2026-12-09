/* Week 5 — JavaScript, page validation & regular expressions. Baseline: Week_05_JavaScript_Validation_and_Regex.pptx + course outline. */
WP.week(5,{
title:'JavaScript, Validation & Regex',
summary:'JS basics, reusable functions, form validation, regular expressions, status messages and browser navigation.',
intro:'Until now our pages could only **show** things. This week JavaScript makes them **smart**: it checks a form before it is sent, tests patterns like phone numbers, and gives instant feedback — all inside the browser, with no trip to the server.',
goals:['Write variables, functions and events in JavaScript','Stop a wrong form with `onsubmit="return validateForm()"`','Test emails, phone numbers and CNICs with regular expressions','Show friendly status messages and move between pages with `history` and `location`'],
lessons:[
{title:'JavaScript basics',
 text:'**JavaScript (JS)** is the programming language of the browser. HTML is the structure, CSS is the look, and JS is the **behaviour**. It runs on the user’s computer (client side), so it reacts instantly.',
 points:['`let` makes a variable you can change; `const` makes one you cannot change.','A **function** is a named block of code you can run again and again.','`console.log()` prints a message to the browser console (press **F12 → Console**).','Statements end with a semicolon `;`.'],
 code:{lang:'js',file:'basics.js',
  src:'let name = "Ali";\nconst semester = 7;\nlet marks = 78;\nconsole.log("Name: " + name);\nconsole.log("Semester: " + semester);\nmarks = marks + 5;\nconsole.log("Marks after bonus: " + marks);\nfunction isPass(m) {\n  return m >= 50;\n}\nconsole.log(isPass(marks));\nconsole.log(isPass(40));',
  lines:[[1,'`let` creates a variable called **name** holding the text (string) "Ali".'],[2,'`const` creates a **constant**: semester is 7 and can never be changed.'],[3,'Another variable: marks = 78 (a number, no quotes).'],[4,'`+` joins text and a variable together. Prints the name.','Name: Ali'],[5,'Prints the semester.','Semester: 7'],[6,'Change the variable: 78 + 5 = 83. This works because marks was made with `let`.'],[7,'Prints the new value.','Marks after bonus: 83'],[8,'Declare a **function** `isPass` that receives one value, called `m`.'],[9,'`return` sends back the answer: `true` if m is 50 or more, otherwise `false`.'],[10,'`}` ends the function.'],[11,'Call the function with 83 → it returns true.','true'],[12,'Call it again with 40 → false. One function, used twice.','false']]},
 mistake:{wrong:'const city = "Okara";\ncity = "Lahore";',right:'let city = "Okara";\ncity = "Lahore";',why:'A `const` cannot be given a new value (TypeError). Use `let` when the value will change.'},
 task:'Add a variable `cgpa` and print “CGPA: 3.5”. Then call `isPass(50)` — what does it print?',
 answer:'Add `let cgpa = 3.5;` and `console.log("CGPA: " + cgpa);`. Then `console.log(isPass(50));` prints **true**, because the test is `m >= 50` and 50 is equal to 50.'},
{title:'Events and reusable functions',
 text:'An **event** is something the user does: a click, typing, submitting a form. We connect an event to a function, e.g. `onclick="greet()"`. Small helper functions like `isEmpty()` can be **reused** everywhere — that keeps code **DRY** (Don’t Repeat Yourself).',
 table:{head:['Event','Fires when…','Example'],rows:[['`onclick`','an element is clicked','`<button onclick="greet()">`'],['`oninput`','the text in a box changes','`<input oninput="check()">`'],['`onsubmit`','a form is submitted','`<form onsubmit="return validateForm()">`'],['`onload`','the page has finished loading','`<body onload="start()">`']]},
 points:['Put shared functions in an **external file** `validate.js` and link it at the end of `<body>`: `<script src="validate.js"></script>`.','Every page that links that file can use its functions — write once, use many times.','Here the script is inside the page so the preview can run it; in your project move it to `validate.js`.'],
 code:{lang:'html',run:'js',file:'greet.html',
  src:'<input id="nm" placeholder="Your name">\n<button onclick="greet()">Greet</button>\n<p id="out"></p>\n<script>\n  function isEmpty(v) {\n    return v.trim() === "";\n  }\n  function greet() {\n    let name = document.getElementById("nm").value;\n    if (isEmpty(name)) {\n      document.getElementById("out").textContent = "Please type your name.";\n    } else {\n      document.getElementById("out").textContent = "Welcome, " + name + "!";\n    }\n  }\n</script>',
  lines:[[1,'A text box with the id **nm**. The id lets JavaScript find it.'],[2,'A button. `onclick="greet()"` = when clicked, run the function `greet`.'],[3,'An empty paragraph with id **out**: the answer will appear here.'],[4,'`<script>` starts JavaScript code inside the HTML page.'],[5,'A small reusable helper: `isEmpty(v)` checks any text.'],[6,'`trim()` removes spaces from both ends. If nothing is left, the text is empty → `true`.'],[7,'End of the helper.'],[8,'The function the button calls.'],[9,'`document.getElementById("nm").value` reads what the user typed (more about the DOM in Week 6).'],[10,'Use the helper: is the name empty (or only spaces)?'],[11,'Yes → show a polite message. `textContent` sets the paragraph’s text.'],[12,'`else` = otherwise…'],[13,'…show a welcome message with the name joined in.'],[14,'End of the if/else.'],[15,'End of greet().'],[16,'`</script>` ends the JavaScript.']]},
 task:'Click **Greet** with an empty box, then with only spaces, then with your name. Why do spaces count as empty?',
 answer:'`isEmpty()` uses `trim()`, which removes spaces from **both ends** of the text. A box with only spaces becomes `""` (empty) after trim, so it is treated as empty. Without `trim()`, "   " would pass as a name.'},
{title:'Page validation before submit',
 text:'**Validation** = checking the form **before** it goes to the server. If something is wrong, JavaScript shows a message and **cancels** the submission, so the user fixes it at once and no server time is wasted.',
 viz:{type:'validate'},
 points:['Write `onsubmit="return validateForm()"` on the `<form>`.','The function returns **false** → the form is NOT sent. Returns **true** → it is sent.','Always `trim()` text so that a box full of spaces does not pass.','JS validation is for **speed and comfort**. PHP must still check again on the server, because users can switch JavaScript off.'],
 code:{lang:'html',run:'js',file:'register.html',
  src:'<form action="register.php" method="post" onsubmit="return validateForm()">\n  Name: <input id="nm" name="name"><br>\n  Age: <input id="age" name="age"><br>\n  <button type="submit">Register</button>\n</form>\n<script>\n  function validateForm() {\n    let name = document.getElementById("nm").value;\n    let age = Number(document.getElementById("age").value);\n    if (name.trim() === "") {\n      alert("Name is required!");\n      return false;\n    }\n    if (age < 18 || age > 60) {\n      alert("Age must be between 18 and 60");\n      return false;\n    }\n    return true;\n  }\n</script>',
  lines:[[1,'The form sends data to register.php with POST. `onsubmit="return validateForm()"` runs our check **first** and uses its answer.'],[2,'Name box (id **nm**).'],[3,'Age box (id **age**).'],[4,'The submit button triggers the form’s onsubmit.'],[5,'End of the form.'],[6,'Start of the script.'],[7,'The validation function.'],[8,'Read the name.'],[9,'Read the age and turn the text into a number with `Number()`. An empty box becomes 0.'],[10,'Rule 1: the name must not be empty.'],[11,'`alert()` shows a pop-up message.'],[12,'`return false` → **stop**: the form is not sent.'],[13,'End of rule 1.'],[14,'Rule 2: `||` means OR. Age below 18 **or** above 60 is wrong.'],[15,'Tell the user what is wrong.'],[16,'Stop the form again.'],[17,'End of rule 2.'],[18,'All rules passed → `return true` → the browser sends the form.'],[19,'End of the function.'],[20,'End of the script.']]},
 mistake:{wrong:'<form onsubmit="validateForm()">\n\nif (age = 18)',right:'<form onsubmit="return validateForm()">\n\nif (age === 18)',why:'Without `return`, the false answer is thrown away and the form is sent anyway. And `=` **assigns** a value; `===` **compares** value and type.'},
 task:'Try: empty name; name “Ali” with age 12; name “Ali” with age 21. Only the last one is sent — look at the blue request strip.'},
{title:'Regular expressions (Regex)',
 text:'A **regular expression** is a short pattern that describes what valid text looks like, e.g. “03 followed by 9 digits”. In JavaScript we write it between slashes `/…/` and check text with `.test()`, which returns **true** or **false**.',
 viz:{type:'regex'},
 table:{head:['Symbol','Meaning','Example'],rows:[['`^`','start of the text','`/^03/` must begin with 03'],['`$`','end of the text','`/pk$/` must end with pk'],['`\\d`','one digit 0–9','`/\\d\\d/` two digits'],['`{n}`','exactly n times','`\\d{9}` = 9 digits'],['`+`','one or more','`\\d+` = at least one digit'],['`[abc]`','one of these characters','`[A-Za-z]` a letter'],['`\\.`','a real dot','`ucp\\.edu`']]},
 code:{lang:'js',file:'regex.js',
  src:String.raw`let phoneRe = /^03\d{9}$/;
let emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
console.log(phoneRe.test("03001234567"));
console.log(phoneRe.test("3001234567"));
console.log(phoneRe.test("030012345678"));
console.log(emailRe.test("ali@ucp.edu.pk"));
console.log(emailRe.test("ali@ucp"));
let cnicRe = /^\d{5}-\d{7}-\d$/;
console.log(cnicRe.test("35302-1234567-1"));`,
  lines:[[1,'Mobile pattern: start `^`, the digits `03`, then `\\d{9}` = exactly 9 more digits, then end `$`. Total 11 digits.'],[2,'Email pattern: some characters (no space, no @), then `@`, then a domain, a real dot `\\.`, and an ending like pk or com.'],[3,'Correct mobile number: 03 + 9 digits.','true'],[4,'Starts with 30, not 03 → no match.','false'],[5,'12 digits: one too many. Because of `$`, extra digits are not allowed.','false'],[6,'A proper email address.','true'],[7,'No dot after the @ part, so it fails.','false'],[8,'CNIC pattern: 5 digits, dash, 7 digits, dash, 1 digit.'],[9,'A correctly formatted CNIC.','true']]},
 mistake:{wrong:String.raw`let re = /\d{11}/;`,right:String.raw`let re = /^\d{11}$/;`,why:'Without `^` and `$` the pattern only needs to appear **somewhere**, so "12345678901abc" would pass. Anchors force the **whole** text to match.'},
 tip:'Regex catches **format** mistakes. It cannot tell if a number really belongs to the user.'},
{title:'Status messages instead of pop-ups',
 text:'Old JavaScript wrote messages in the browser’s **status bar** with `window.status`. Modern browsers **ignore** it (it was used by fake sites to hide real link addresses). Today we show feedback in a visible `<div>` on the page — friendlier than many `alert()` pop-ups.',
 code:{lang:'html',run:'js',file:'password.html',
  src:'<input id="pw" type="password" placeholder="Password" oninput="checkPw()">\n<div id="status">Type a password…</div>\n<script>\n  function checkPw() {\n    let pw = document.getElementById("pw").value;\n    let box = document.getElementById("status");\n    if (pw.length < 8) {\n      box.textContent = "Too short: " + pw.length + " / 8 characters";\n      box.style.color = "red";\n    } else {\n      box.textContent = "Strong enough ✓";\n      box.style.color = "green";\n    }\n  }\n</script>',
  lines:[[1,'`type="password"` hides the letters. `oninput` runs checkPw() **every time** a key changes the text.'],[2,'Our own status bar: a div with id **status**.'],[3,'Start of the script.'],[4,'The checking function.'],[5,'Read the password.'],[6,'Find the status div once and keep it in `box`.'],[7,'`.length` = how many characters. Fewer than 8?'],[8,'Show how many characters there are so far.'],[9,'`style.color` changes the CSS colour from JavaScript: red for a problem.'],[10,'Otherwise (8 or more)…'],[11,'…a happy message…'],[12,'…in green.'],[13,'End of if/else.'],[14,'End of the function.'],[15,'End of the script.']]},
 mistake:{wrong:'window.status = "Form is valid";',right:'document.getElementById("status").textContent = "Form is valid";',why:'Modern browsers block `window.status` for security. A status element works in Chrome, Edge, Firefox and on phones.'},
 task:'Type slowly in the password box and watch the counter. Change the rule to 10 characters.'},
{title:'Improving browser navigation',
 text:'JavaScript can move the user between pages. `history` remembers the pages visited in this tab; `location` is the current address. A **Back** button on an error page or a redirect after success makes a site easier to use.',
 code:{lang:'js',run:'server',file:'navigate.js',pipe:['🖱 Button click','⚙ Browser','📄 Page'],
  note:'These lines would make this preview leave the page, so here they are not run. The panel shows what the browser does for each one. Try them in your own project.',
  src:'// Go back one page (like the Back button)\nhistory.back();\n// Go forward one page\nhistory.forward();\n// Open another page of your site\nwindow.location.href = "home.html";\n// Reload the current page\nlocation.reload();',
  lines:[[1,'A comment (`//`): a note for humans, ignored by the browser.'],[2,'`history.back()` = same as pressing the browser’s **Back** button.','Back to the previous page (e.g. register.html)'],[3,'Comment.'],[4,'`history.forward()` = the **Forward** button.','Forward again (only if you went back before)'],[5,'Comment.'],[6,'Setting `location.href` loads a new address — a **redirect** done by JavaScript.','Now showing: home.html'],[7,'Comment.'],[8,'`location.reload()` loads the same page again (like F5).','home.html reloaded']],
  output:'Back to the previous page (e.g. register.html)\nForward again (only if you went back before)\nNow showing: home.html\nhome.html reloaded'},
 tip:'Use in HTML like this: `<button onclick="history.back()">← Back</button>` on an error or “thank you” page.'},
{title:'Putting it together: a signup form',
 text:'A real form combines everything: reusable functions, `onsubmit` with return, regex checks for email and phone, and a status div for messages. This is exactly what the Week 5 lab asks for.',
 code:{lang:'html',run:'js',file:'signup.html',
  src:String.raw`<form onsubmit="return validateForm()">
  <input id="email" placeholder="Email"><br>
  <input id="phone" placeholder="03XXXXXXXXX"><br>
  <button>Sign up</button>
  <div id="msg"></div>
</form>
<script>
  function show(text, color) {
    let msg = document.getElementById("msg");
    msg.textContent = text;
    msg.style.color = color;
  }
  function validateForm() {
    let email = document.getElementById("email").value.trim();
    let phone = document.getElementById("phone").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      show("Invalid email", "red");
      return false;
    }
    if (!/^03\d{9}$/.test(phone)) {
      show("Invalid phone. Use 03XXXXXXXXX", "red");
      return false;
    }
    show("All good! Sending…", "green");
    return true;
  }
</script>`,
  lines:[[1,'The form calls validateForm() before it is sent.'],[2,'Email box.'],[3,'Phone box. The placeholder shows the expected format.'],[4,'A button inside a form submits it by default.'],[5,'The status div for messages (no pop-ups).'],[6,'End of the form.'],[7,'Start of the script.'],[8,'A reusable helper `show(text, color)` — every message goes through it.'],[9,'Find the status div.'],[10,'Put the message in it.'],[11,'Colour it.'],[12,'End of the helper.'],[13,'The main check.'],[14,'Read the email and remove outer spaces in one go.'],[15,'Read the phone the same way.'],[16,'`!` means NOT: if the email does **not** match the pattern…'],[17,'…show a red message…'],[18,'…and stop the form.'],[19,'End of the email check.'],[20,'Same idea for the phone pattern.'],[21,'Tell the user the right format.'],[22,'Stop the form.'],[23,'End of the phone check.'],[24,'Both checks passed: a green message.'],[25,'`return true` → the form is sent.'],[26,'End of validateForm().'],[27,'End of the script.']]},
 task:'Add a third box for a password and reject it if it is shorter than 8 characters, using `show()`.'}
],
quiz:[
 ['Why must the form use `onsubmit="return validateForm()"`?',['To make the form faster','So that a false result stops the submission','To send data with POST','It is only a style choice'],1,'Without `return`, the false value is ignored and the form is sent anyway.'],
 ['What does `.trim()` prevent in a required text box?',['Numbers','Spaces-only input passing as valid','Capital letters','Very long input'],1,'trim() removes outer spaces, so "   " becomes "" and is caught as empty.'],
 ['In a regex, what do `^` and `$` mean?',['Start and end of the text','Any digit','Repeat once','Upper and lower case'],0,'They anchor the pattern to the whole text.'],
 ['Which method checks whether a string matches a regex?',['re.match()','re.check()','re.test(str)','re.find()'],2,'`/pattern/.test("text")` returns true or false.'],
 ['Which line redirects the user to home.html?',['history.back()','window.location.href = "home.html";','window.status = "home.html";','location.reload()'],1,'Setting location.href loads the new page.'],
 ['Why do modern browsers ignore `window.status`?',['It was slow','Security: fake sites used it to hide link addresses','It only worked on phones','It needs PHP'],1,'It was misused for phishing; use a visible status element instead.'],
 ['What does `/^03\\d{9}$/.test("0300123456")` return?',['true','false','an error','undefined'],1,'That number has only 8 digits after 03; the pattern needs exactly 9.'],
 ['Which is the correct comparison?',['if (age = 18)','if (age === 18)','if (age == = 18)','if age is 18'],1,'`=` assigns; `===` compares value and type.'],
 ['Where should shared validation functions go?',['In every page, copied','In an external file such as validate.js','In the CSS file','In the PHP file only'],1,'Link it with `<script src="validate.js"></script>` and reuse it on every page.']
],
lab:{title:'Week 5 lab: Validated signup form (JS + Regex)',steps:['Create `validate.js` and link it at the bottom of your Week 2 `register.html`.','Write a reusable `validateForm()` called with `onsubmit="return validateForm()"`.','Check that Name is not empty (use `trim()`) and Password has at least 8 characters.','Validate the Email and a Pakistani mobile number (`/^03\\d{9}$/`) with regular expressions.','Show every error inside a red status `<div id="msg">` instead of alerts.','Add a **Back** button that calls `history.back()`.','Test wrong and right inputs, then commit your work to GitHub.'],note:'Remember: the server (PHP) must check the data again — JavaScript validation can be switched off by the user.'}
});
