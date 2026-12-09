/* Week 2 — XAMPP, PHP, HTML forms (GET vs POST) and Git. Baseline: Week_02_XAMPP_PHP_Forms_and_Git.pptx + course outline. */
(function(){
const e=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const page=b=>'<!DOCTYPE html><html><body style="font-family:Arial;padding:12px">'+b+'</body></html>';

const LOGIN_FORM=page('<h2>Student Login</h2><form action="welcome.php" method="POST"><input type="text" name="student" placeholder="Your name" value="Ali"> <button type="submit">Login</button></form>');

const REG_HTML='<form action="process.php" method="POST">\n  <input type="text" name="name" value="Ayesha"><br>\n  <select name="sem">\n    <option>Semester 5</option>\n    <option selected>Semester 7</option>\n  </select><br>\n  <input type="radio" name="gender" value="Female" checked> Female\n  <input type="radio" name="gender" value="Male"> Male<br>\n  <input type="checkbox" name="hobby[]" value="Cricket"> Cricket\n  <input type="checkbox" name="hobby[]" value="Reading" checked> Reading<br>\n  <textarea name="bio" rows="3">I love coding.</textarea><br>\n  <input type="hidden" name="id" value="7">\n  <button type="submit">Register</button>\n</form>';

const regResult=d=>{const h=d.hobby||[];return page('<h2>Registered!</h2><p>Name: '+e(d.name)+'</p><p>Semester: '+e(d.sem)+'</p><p>Gender: '+e(d.gender)+'</p><p>Hobbies: '+e(h.join(', '))+'</p><p>Bio: '+e(d.bio)+'</p><p>Student ID: '+e(d.id)+'</p>')};

WP.week(2,{
title:'XAMPP, PHP, Forms & Git',
summary:'Run PHP on localhost with XAMPP, send form data with GET and POST, use every form control, and track code with Git.',
intro:'Last week our pages were **static**: the same for everyone. This week the server starts to **think**. We install a server on our own PC (XAMPP), write our first PHP, send form data to it, and save our work safely with **Git**.',
goals:['Start Apache in XAMPP and open a PHP file through `http://localhost/…`','Mix PHP code inside an HTML page with `<?php … ?>`','Choose GET or POST correctly and read the data with `$_GET` / `$_POST`','Build forms with dropdowns, radio buttons, checkboxes, a textarea and a hidden field','Use `git init`, `add`, `commit` and `push` to save and share your project'],
lessons:[
{title:'XAMPP and localhost',
 text:'PHP code must be run by a **web server**. **XAMPP** is a free package that turns your PC into one: **A**pache (web server), **M**ySQL / MariaDB (database), **P**HP and **P**erl (another server language; we do not use it in this course). Your PC is then called **localhost**.',
 points:['Open the **XAMPP Control Panel** and click **Start** next to Apache (port 80/443).','Save your files in `C:\\xampp\\htdocs\\` — for example `htdocs\\week2\\hello.php`.','Open them in the browser as `http://localhost/week2/hello.php`.','Apache runs the PHP and sends **pure HTML** back to the browser.'],
 viz:{type:'xampp'},
 code:{lang:'php',file:'hello.php',url:'localhost/week2/hello.php',
  src:'<?php\n  echo "Hello, World!";\n?>',
  lines:[[1,'`<?php` opens a block of PHP code. Apache hands everything inside to the PHP engine.'],[2,'`echo` sends text to the browser. Every PHP statement ends with a **semicolon** `;`.','Hello, World!'],[3,'`?>` closes the PHP block.']],
  output:'Hello, World!'},
 mistake:{wrong:'file:///C:/xampp/htdocs/week2/hello.php',right:'http://localhost/week2/hello.php',why:'Double-clicking a .php file opens it with `file://`, which skips Apache. Your PHP code then shows as plain text instead of running.'}},
{title:'PHP embedded in HTML',
 text:'A `.php` file can be a normal HTML page with small PHP blocks inside it. The server runs the PHP parts and replaces them with their output. The browser only ever sees HTML.',
 points:['Variables start with `$`: `$name = "Ali";`','Text in double quotes can show variables directly: `"Hello $name"`.','The dot `.` joins strings: `"Sem " . $sem`.','Right-click → **View page source** in the browser: you will see no PHP at all.'],
 code:{lang:'php',file:'profile.php',url:'localhost/week2/profile.php',
  src:'<!DOCTYPE html>\n<html>\n<body>\n  <h2>Student Profile</h2>\n  <?php\n    $name = "Ali";\n    $sem = 7;\n    echo "<p>Name: $name</p>";\n    echo "<p>Semester: " . $sem . "</p>";\n  ?>\n  <p>University: UCP Okara</p>\n</body>\n</html>',
  lines:[['1-3','Normal HTML: the doctype, `<html>` and `<body>`. PHP leaves it as it is.'],[4,'A normal heading.'],[5,'`<?php` — from here the server runs PHP.'],[6,'Create a **variable** `$name` and store the text "Ali" in it.'],[7,'`$sem` stores the number 7 (numbers need no quotes).'],[8,'`echo` prints an HTML paragraph. Inside double quotes, `$name` is replaced by **Ali**.','<p>Name: Ali</p>'],[9,'The dot `.` **joins** three pieces into one string.','<p>Semester: 7</p>'],[10,'`?>` — back to normal HTML.'],[11,'Plain HTML again, sent unchanged.'],['12-13','Close body and html.']],
  html:'<!DOCTYPE html><html><body style="font-family:Arial;padding:12px"><h2>Student Profile</h2><p>Name: Ali</p><p>Semester: 7</p><p>University: UCP Okara</p></body></html>',
  note:'PHP runs on the server (XAMPP). The browser receives only the HTML shown here — line by line, the outputs are the HTML each `echo` writes.'},
 tip:'Single quotes do **not** replace variables: `echo \'Hi $name\';` prints `Hi $name` literally.',
 task:'Add a variable `$city = "Okara";` and print it in a third paragraph.'},
{title:'Forms: GET vs POST',
 text:'A **form** collects input and sends it to a PHP file. The `action` attribute says **where** to send it; the `method` says **how**: **GET** puts the data in the URL, **POST** puts it in the hidden request body.',
 viz:{type:'getpost'},
 table:{head:['','GET','POST'],rows:[['Where the data goes','In the URL: `?q=php`','In the request body'],['Visible / bookmarkable?','Yes','No'],['Size limit','Small (URL length)','Large'],['Use it for','Search, filters, links','Passwords, sign-up, saving data'],['PHP reads it with','`$_GET["q"]`','`$_POST["q"]`']]},
 code:[
 {title:'A search form (GET)',lang:'html',file:'search.html',
  src:'<form action="search.php" method="GET">\n  <input type="text" name="q" value="php books">\n  <button type="submit">Search</button>\n</form>',
  lines:[[1,'`<form>` starts a form. `action` = the PHP file that will receive the data; `method="GET"` = put the data in the URL.'],[2,'A text box. `name="q"` is the **key** PHP will use: `$_GET["q"]`. Without a name, the value is never sent!'],[3,'A submit button. Clicking it sends the form. Try it: watch the URL get `?q=php+books`.'],[4,'Close the form.']],
  server:r=>({html:page('<h3>Results for: '+e(r.data.q)+'</h3><p>(search.php would read $_GET["q"])</p>')})},
 {title:'Reading POST data in PHP',lang:'php',file:'welcome.php',url:'localhost/week2/login.html',
  src:'<?php\n  $name = $_POST["student"];\n  echo "<h1>Welcome, $name!</h1>";\n?>',
  lines:[[1,'Open PHP.'],[2,'`$_POST` holds everything the form sent with POST. `"student"` is the input’s **name** attribute.'],[3,'Print a heading with the name inside it.'],[4,'Close PHP.']],
  html:LOGIN_FORM,
  server:r=>({html:page('<h1>Welcome, '+e(r.data.student)+'!</h1>')}),
  note:'Press **Run** to load the login form, type a name and press **Login**: the form POSTs to welcome.php and the panel shows the page PHP sends back.'}],
 mistake:{wrong:'<form method="GET">\n  <input type="password" name="pass">',right:'<form method="POST">\n  <input type="password" name="pass">',why:'GET shows the password in the URL bar, the history and server logs!'}},
{title:'Form controls',
 text:'Forms can do much more than text boxes. Each control needs a `name` so PHP can read it.',
 table:{head:['Control','Tag','Use'],rows:[['Dropdown','`<select>` + `<option>`','Choose one from a list'],['Radio buttons','`<input type="radio">`','Choose **one** (same `name` for the group)'],['Checkboxes','`<input type="checkbox">`','Choose **many** (use `name="hobby[]"`)'],['Text area','`<textarea>`','Several lines of text'],['Hidden field','`<input type="hidden">`','Send a value the user does not see (e.g. a record id)']]},
 code:[
 {title:'Registration form',lang:'html',file:'register.html',src:REG_HTML,
  lines:[[1,'The form POSTs to **process.php**.'],[2,'A text box named `name`. `value` fills it in at the start.'],[3,'`<select>` makes a **dropdown** named `sem`.'],[4,'Each `<option>` is one choice. With no `value`, the option text itself is sent.'],[5,'`selected` makes this option chosen at the start.'],[6,'Close the dropdown.'],[7,'A **radio** button. `checked` = selected at the start. The `value` is what PHP receives.'],[8,'Same `name="gender"` → the two radios form one group, so only **one** can be chosen.'],[9,'A **checkbox**. The `[]` in `hobby[]` tells PHP to collect all ticked boxes into an **array**.'],[10,'A second checkbox in the same group, ticked at the start.'],[11,'`<textarea>` is a multi-line box; `rows="3"` sets its height. Its start text goes between the tags.'],[12,'A **hidden** field: not shown on the page, but `id=7` is still sent.'],[13,'The submit button.'],[14,'Close the form.']],
  server:r=>({html:regResult(r.data)})},
 {title:'process.php reads every control',lang:'php',file:'process.php',url:'localhost/week2/register.html',
  src:'<?php\n  $name = $_POST["name"];\n  $sem = $_POST["sem"];\n  $gender = $_POST["gender"];\n  $hobbies = $_POST["hobby"] ?? [];\n  $bio = $_POST["bio"];\n  $id = $_POST["id"];\n  echo "<h2>Registered!</h2>";\n  echo "<p>Name: $name</p>";\n  echo "<p>Semester: $sem</p>";\n  echo "<p>Gender: $gender</p>";\n  echo "<p>Hobbies: " . implode(", ", $hobbies) . "</p>";\n  echo "<p>Bio: $bio</p>";\n  echo "<p>Student ID: $id</p>";\n?>',
  lines:[[1,'Open PHP.'],[2,'Read the text box.'],[3,'Read the dropdown: we get the chosen option, e.g. "Semester 7".'],[4,'Read the radio group: only the chosen `value` is sent.'],[5,'`hobby[]` arrives as an **array**. If no box is ticked nothing is sent, so `?? []` gives an empty array instead of a warning.'],[6,'Read the textarea.'],[7,'Read the hidden field — the user never saw it.'],['8-11','Print a heading and one paragraph per value.'],[12,'`implode(", ", $hobbies)` joins the array items into one string: "Cricket, Reading".'],['13-14','Print the bio and the hidden id.'],[15,'Close PHP.']],
  html:page(REG_HTML),
  server:r=>({html:regResult(r.data)}),
  note:'Run it, change the choices, then press **Register**: the panel shows the page process.php sends back.'}],
 tip:'PHP reads inputs by their **name**, never by their **id**: `<input id="email">` sends nothing.'},
{title:'XHTML rules: write clean HTML',
 text:'**XHTML** is HTML written with the strict rules of XML. Browsers forgive mistakes, but clean code is easier to read, style and debug. We follow these rules in every lab.',
 points:['Tags and attributes in **lowercase**: `<form>`, not `<FORM>`.','Every attribute value in **quotes**: `type="text"`.','Every element is **closed**; empty ones end with `/>`: `<br />`, `<input … />`.','Elements are **properly nested**: close the inner one first.','One root `<html>` element with `<head>` and `<body>` inside.'],
 code:{lang:'html',file:'contact.html',
  src:'<form action="contact.php" method="post">\n  <label for="em">Email:</label>\n  <input type="text" id="em" name="email" />\n  <br />\n  <input type="submit" value="Send" />\n</form>',
  lines:[[1,'Lowercase tag and attributes, values in quotes.'],[2,'`<label for="em">` is linked to the input with `id="em"`: clicking the label puts the cursor in the box.'],[3,'An empty element closed XHTML-style with ` />`. `name` is for PHP, `id` is for the label/CSS.'],[4,'`<br />` — even a line break is closed.'],[5,'`type="submit"` is another way to make a send button; `value` is its text.'],[6,'Close the form.']]},
 mistake:{wrong:'<INPUT TYPE=text NAME=email>',right:'<input type="text" name="email" />',why:'Lowercase names, quoted values and a closed element = valid XHTML.'}},
{title:'Version control with Git & GitHub',
 text:'A **Version Control System (VCS)** remembers every saved version of your project. **Git** runs on your PC; **GitHub** is a website that stores a copy online, so you never lose work and can share it with your team or teacher.',
 viz:{type:'git'},
 table:{head:['Command','What it does','When'],rows:[['`git init`','Starts tracking the folder (creates a hidden `.git` folder)','Once, at the start'],['`git status`','Shows changed and staged files','Before every commit'],['`git add .`','Stages all changed files','When the work is ready'],['`git commit -m "msg"`','Saves a snapshot with a message','After each finished step'],['`git push origin main`','Uploads commits to GitHub','To back up and share']]},
 code:{lang:'bash',file:'Git Bash',pipe:['⌨ Commands','⚙ Git','📁 Repository'],
  src:'cd C:/xampp/htdocs/week2\ngit init\ngit add .\ngit commit -m "Add registration form"\ngit remote add origin https://github.com/ali/week2.git\ngit push -u origin main',
  lines:[[1,'`cd` = change directory: go into the project folder.'],[2,'`git init` creates an empty repository here.','Initialized empty Git repository in C:/xampp/htdocs/week2/.git/'],[3,'`git add .` stages every file in the folder (the dot means “everything here”). It prints nothing.'],[4,'`git commit -m` saves the snapshot with a short message saying what changed.','[main (root-commit) 3f2a1c4] Add registration form\n 2 files changed, 38 insertions(+)'],[5,'Connect the local repo to an empty repository you created on github.com. `origin` is its nickname.'],[6,'Upload the commits. `-u` remembers the choice, so next time just type `git push`.','To https://github.com/ali/week2.git\n * [new branch]      main -> main']],
  output:'Initialized empty Git repository in C:/xampp/htdocs/week2/.git/\n[main (root-commit) 3f2a1c4] Add registration form\n 2 files changed, 38 insertions(+)\nTo https://github.com/ali/week2.git\n * [new branch]      main -> main'},
 tip:'Commit small and often, with clear messages like "Add login form", not "changes".'}
],
quiz:[
 ['Which XAMPP folder holds your PHP projects?',['C:\\xampp\\php','C:\\xampp\\htdocs','C:\\xampp\\mysql','My Documents'],1,'Apache serves files from htdocs: `htdocs\\week2\\a.php` → `localhost/week2/a.php`.'],
 ['What happens if you double-click a .php file?',['It runs normally','It opens with file:// and the PHP code is not run','Apache starts automatically','The file is deleted'],1,'PHP only runs when the page is requested through Apache on http://localhost.'],
 ['Which line prints text in PHP?',['print("Hi")','echo "Hi";','console.log("Hi");','<echo>Hi</echo>'],1,'`echo` sends output to the browser; statements end with `;`.'],
 ['Why must a login form not use method="GET"?',['GET is slower','GET puts the password in the URL and history','GET cannot send text','GET only works with PHP 8'],1,'GET appends data to the URL for everyone to see.'],
 ['Which attribute lets PHP read an input in $_POST?',['id','class','name','value'],2,'`$_POST["email"]` uses the input’s `name="email"`.'],
 ['How do you make radio buttons choose only one option?',['Give them the same id','Give them the same name','Put them in a <select>','Add checked to all'],1,'Radios with the same name form one group.'],
 ['What is a hidden input used for?',['Passwords','Sending a value (like a record id) that the user does not see','Hiding the form','Uploading files'],1,'`<input type="hidden" name="id" value="7">` sends id=7 invisibly.'],
 ['Which Git command saves a snapshot to local history?',['git add .','git push','git commit -m "msg"','git init'],2,'`add` stages, `commit` saves the snapshot, `push` uploads it.'],
 ['Which one is valid XHTML?',['<BR>','<input type=text>','<br />','<P>Hi'],2,'Lowercase, quoted, and closed.']
],
lab:{title:'Week 2 lab: Student registration form + Git',steps:['Start Apache in XAMPP and create the folder `htdocs\\week2`.','Create `register.html` with a text box, radio buttons, checkboxes, a `<select>`, a `<textarea>` and a hidden field.','Set `action="process.php"` and `method="POST"` on the form.','Write `process.php` that reads every `$_POST` value and shows a clean summary.','Test it at `http://localhost/week2/register.html` (not by double-clicking).','Run `git init` in the folder and make at least 2 meaningful commits.','Push the project to a GitHub repository and submit the link.'],note:'Keep the HTML XHTML-clean: lowercase tags, quoted attributes, closed elements.'}
});
})();
