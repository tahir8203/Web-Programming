/* Week 7 — PHP + MySQL, form handling, redirection, AJAX & XMLHttpRequest. Baseline: Week_07_PHP_Database_and_AJAX.pptx + course outline. */
(function(){
const h=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const rows=[['1','Ali','ali@ucp.edu.pk']];
const addForm='<form method="post" action="save.php">\n  Name: <input name="name" value="Ayesha" required><br>\n  Email: <input name="email" value="ayesha@ucp.edu.pk"><br>\n  <button type="submit">Save</button>\n</form>';
/* stand-in for check.php so the AJAX example can run without a PHP server (explained in the note) */
const fakeServer='<script>(function(){var TAKEN=["ali","ayesha","bilal"];window.XMLHttpRequest=function(){var x=this;x.readyState=0;x.status=0;x.responseText="";'+
 'x.open=function(m,u,a){x.url=u;x.readyState=1};x.send=function(){setTimeout(function(){var u=decodeURIComponent((x.url.split("u=")[1]||"")).toLowerCase();x.readyState=4;x.status=200;x.responseText=TAKEN.indexOf(u)>=0?"Taken":"Available";'+
 'if(x.onreadystatechange)x.onreadystatechange();if(x.onload)x.onload()},800)}}})();<\/script>';

WP.week(7,{
title:'PHP + MySQL & AJAX',
summary:'Connect PHP to MySQL, save and read records safely, redirect after POST, then AJAX with XMLHttpRequest.',
intro:'Data that disappears when the page closes is not much use. This week PHP **saves** form data in a **MySQL database** and reads it back. Then we meet **AJAX**: JavaScript talks to the server in the background, so only part of the page changes — no full reload.',
goals:['Create a database and table in phpMyAdmin with SQL','Connect PHP to MySQL with `mysqli_connect()`','Insert form data with a **prepared statement** and redirect with `header()` + `exit()`','Explain AJAX and use `XMLHttpRequest` asynchronously'],
lessons:[
{title:'MySQL: database, table and rows',
 text:'**MySQL** is the database that comes with XAMPP. Open **localhost/phpmyadmin**, click **SQL** and type commands. A **database** holds **tables**; a table holds **rows** (records) and **columns** (fields) — just like a spreadsheet.',
 points:['`CREATE TABLE` defines the columns and their types.','`INT AUTO_INCREMENT PRIMARY KEY` gives every row a unique number automatically.','`VARCHAR(50)` = text up to 50 characters.','`INSERT` adds a row; `SELECT` reads rows.'],
 code:{lang:'sql',file:'uni.sql',pipe:['📄 uni.sql','⚙ MySQL','📋 Result'],
  src:"CREATE DATABASE uni;\nUSE uni;\nCREATE TABLE students (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(50) NOT NULL,\n  email VARCHAR(100)\n);\nINSERT INTO students (name, email) VALUES ('Ali', 'ali@ucp.edu.pk');\nSELECT * FROM students;",
  lines:[[1,'Create a new database called **uni**.','Query OK, 1 row affected'],[2,'`USE` = work inside the uni database from now on.','Database changed'],[3,'Create a table called **students**.'],[4,'Column **id**: a whole number that MySQL fills in (1, 2, 3…) and that is unique (**primary key**).'],[5,'Column **name**: text up to 50 characters; `NOT NULL` = it must have a value.'],[6,'Column **email**: text up to 100 characters (may be empty).'],[7,'Close the column list.','Query OK, 0 rows affected'],[8,'Add one row. We give name and email; MySQL gives id = 1.','Query OK, 1 row affected'],[9,'`SELECT *` = read all columns of all rows.','+----+------+----------------+\n| id | name | email          |\n+----+------+----------------+\n|  1 | Ali  | ali@ucp.edu.pk |\n+----+------+----------------+\n1 row in set']],
  output:'Query OK, 1 row affected\nDatabase changed\nQuery OK, 0 rows affected\nQuery OK, 1 row affected\n+----+------+----------------+\n| id | name | email          |\n+----+------+----------------+\n|  1 | Ali  | ali@ucp.edu.pk |\n+----+------+----------------+\n1 row in set'},
 task:'In phpMyAdmin, add two more students with INSERT, then run SELECT again.'},
{title:'Connecting PHP to MySQL',
 text:'PHP opens a connection with `mysqli_connect(host, user, password, database)`. On XAMPP the user is **root** with an **empty password**. If the connection fails, stop with a clear message.',
 viz:{type:'db'},
 code:{lang:'php',file:'connect.php',
  src:'<?php\n$conn = mysqli_connect("localhost", "root", "", "uni");\nif (!$conn) {\n    die("Connection failed: " . mysqli_connect_error());\n}\necho "Connected to the uni database!";\n?>',
  lines:[[1,'Start PHP.'],[2,'Connect: server **localhost**, user **root**, password "" (empty on XAMPP), database **uni**. The connection is kept in `$conn`.'],[3,'`!$conn` = the connection failed (e.g. MySQL is stopped).'],[4,'`die()` prints a message and **stops** the script. `mysqli_connect_error()` says why.'],[5,'End of if.'],[6,'We only reach this line if the connection worked.','Connected to the uni database!'],[7,'End PHP.']],
  output:'Connected to the uni database!'},
 tip:'Start **MySQL** in the XAMPP control panel first, otherwise you get “Connection failed”.'},
{title:'Saving a form + redirection',
 text:'To save a form we run an `INSERT`. **Never** paste user input straight into SQL: use a **prepared statement** with `?` placeholders. After saving, **redirect** with `header("Location: …")` so that pressing refresh does not save the row twice (**Post → Redirect → Get**).',
 code:{lang:'php',file:'save.php',url:'localhost/add.html',
  src:'<?php\n$conn = mysqli_connect("localhost", "root", "", "uni");\n$name = $_POST["name"] ?? "";\n$email = $_POST["email"] ?? "";\n$stmt = $conn->prepare("INSERT INTO students (name, email) VALUES (?, ?)");\n$stmt->bind_param("ss", $name, $email);\nif ($stmt->execute()) {\n    header("Location: list.php");\n    exit();\n}\necho "Error: could not save.";\n?>',
  lines:[[1,'Start PHP. Nothing (not even a space) may be printed before `header()`.'],[2,'Connect to the database.'],[3,'Read the name from the POSTed form.'],[4,'Read the email.'],[5,'`prepare()` sends the SQL with two `?` placeholders. The data is NOT inside the SQL text.'],[6,'`bind_param("ss", …)`: two **s**trings fill the two `?`. MySQL treats them only as data → no **SQL injection**.'],[7,'`execute()` runs the INSERT; it returns true on success.'],[8,'`header("Location: list.php")` tells the browser to go to list.php.'],[9,'`exit()` stops PHP right here, so nothing else runs after the redirect.'],[10,'End of if.'],[11,'Only reached if the insert failed.'],[12,'End PHP.']],
  html:'<!DOCTYPE html><html><body style="font-family:Arial"><p>add.html</p>'+addForm+'</body></html>',
  server:req=>{if((req.data.name||'').trim()!=='')rows.push([String(rows.length+1),req.data.name,req.data.email||'']);
    return{html:'<!DOCTYPE html><html><body style="font-family:Arial"><p style="color:#64748b;font-size:12px">↪ 302 redirect to list.php</p><h3>Students</h3><table border="1" cellpadding="5"><tr><th>id</th><th>name</th><th>email</th></tr>'+rows.map(r=>'<tr><td>'+r.map(h).join('</td><td>')+'</td></tr>').join('')+'</table></body></html>'}},
  note:'Press **Run**, then **Save**. PHP runs on the server, so this panel imitates it: the new row is added and the browser is redirected to list.php.'},
 mistake:{wrong:'$sql = "INSERT INTO students (name) VALUES (\'$name\')";\n\necho "OK";\nheader("Location: list.php");',right:'$stmt = $conn->prepare("INSERT INTO students (name) VALUES (?)");\n\nheader("Location: list.php");\nexit();',why:'Joining `$name` into SQL lets an attacker change the query (SQL injection). And any output before `header()` causes “Headers already sent”.'}},
{title:'Reading rows from the database',
 text:'To show records we run a `SELECT`, then fetch the result **one row at a time** with `mysqli_fetch_assoc()`. Each row comes back as an **associative array** (Week 6!) whose keys are the column names.',
 code:{lang:'php',file:'list.php',
  src:'<?php\n$conn = mysqli_connect("localhost", "root", "", "uni");\n$result = mysqli_query($conn, "SELECT id, name FROM students");\necho "<h3>Students</h3><ul>";\nwhile ($row = mysqli_fetch_assoc($result)) {\n    echo "<li>" . $row["id"] . ". " . htmlspecialchars($row["name"]) . "</li>";\n}\necho "</ul>";\necho "Total: " . mysqli_num_rows($result);\n?>',
  lines:[[1,'Start PHP.'],[2,'Connect.'],[3,'`mysqli_query` runs a SELECT (no user input here, so a plain query is fine).'],[4,'Start the HTML list.'],[5,'`mysqli_fetch_assoc` returns the next row as an array, or **null** when no rows are left — that ends the loop.'],[6,'Print id and name; escape the name because a user typed it.'],[7,'End of loop.'],[8,'Close the list.'],[9,'`mysqli_num_rows` = how many rows the SELECT found.'],[10,'End PHP.']],
  html:'<!DOCTYPE html><html><body style="font-family:Arial"><h3>Students</h3><ul><li>1. Ali</li><li>2. Ayesha</li></ul>Total: 2</body></html>',
  note:'PHP runs on the server. The panel shows the page list.php sends back when the table holds Ali and Ayesha.'},
 tip:'Pattern to remember: **connect → query → loop with fetch → print**.'},
{title:'What is AJAX?',
 text:'**AJAX** (Asynchronous JavaScript And XML) lets JavaScript ask the server for data **in the background** and update **only one part** of the page. Today the reply is usually plain text or **JSON** (a short text format for data, covered in Week 12) instead of XML. You use it every day: username checks, search suggestions, like buttons.',
 viz:{type:'ajax'},
 table:{head:['','Traditional request','AJAX request'],rows:[['Who sends it','The browser (link / form)','JavaScript (XMLHttpRequest)'],['Server sends back','The **whole** HTML page','Only a little data'],['Page','Reloads, screen flashes','Stays; one `<div>` changes'],['User','Waits','Keeps working'],['Data used','More','Much less']]},
 points:['Benefit 1: **faster** — less data travels.','Benefit 2: **smoother** — no white flash, the user keeps typing.','Benefit 3: **less server work** — no need to rebuild the whole page.']},
{title:'XMLHttpRequest: a live username check',
 text:'`XMLHttpRequest` (XHR) is the browser object behind classic AJAX. Every request has four steps: **create → open → (set the handler) → send**. The handler runs when the reply is complete: `readyState === 4` and `status === 200`.',
 viz:{type:'xhr'},
 table:{head:['Method / property','Job'],rows:[['`open(method, url, async)`','set up the request; async should be **true**'],['`send()`','send it (POST data goes inside the brackets)'],['`onreadystatechange` / `onload`','function that runs when the state changes / when it has loaded'],['`readyState`','0 → 4; 4 = done'],['`status`','HTTP code; 200 = OK'],['`responseText`','the server’s reply as text']]},
 code:[{title:'The browser side (JavaScript)',lang:'js',file:'check.js',
  html:'<p>Username: <input id="user" value="ali" onkeyup="checkUser()"> <button onclick="checkUser()">Check</button> <b id="result"></b></p>'+fakeServer,
  src:'function checkUser() {\n  const u = document.getElementById("user").value;\n  const out = document.getElementById("result");\n  const xhr = new XMLHttpRequest();\n  xhr.open("GET", "check.php?u=" + encodeURIComponent(u), true);\n  xhr.onreadystatechange = function () {\n    if (xhr.readyState === 4 && xhr.status === 200) {\n      out.textContent = xhr.responseText;\n      console.log("Server said: " + xhr.responseText);\n    }\n  };\n  xhr.send();\n  out.textContent = "Checking…";\n  console.log("Request sent, the page still works!");\n}',
  lines:[[1,'The function runs on every key press in the box (onkeyup) or on the Check button.'],[2,'Read the typed username.'],[3,'The <b> element where the answer will appear.'],[4,'Step 1: **create** the XHR object.'],[5,'Step 2: **open** — method GET, URL with `?u=…` (encodeURIComponent makes spaces etc. safe), and `true` = **asynchronous**.'],[6,'Step 3: the **handler** — this function runs each time readyState changes.'],[7,'Only act when the reply is complete (4) and OK (200).'],[8,'Put the reply ("Taken" or "Available") into the page — only this element changes.'],[9,'Also log it to the console.','Server said: Taken'],[10,'End of if.'],[11,'End of the handler.'],[12,'Step 4: **send** the request. JavaScript does NOT wait here.'],[13,'This runs immediately, before the reply arrives.'],[14,'Proof: this line is printed first, while the server is still answering.','Request sent, the page still works!'],[15,'End of the function.']],
  note:'This preview has no PHP server, so a small stand-in answers for check.php after 0.8 s (“Taken” for ali, ayesha and bilal, otherwise “Available”). On XAMPP the real check.php below answers. Type a new name and watch the console order.'},
 {title:'The server side (check.php)',lang:'php',file:'check.php',url:'localhost/check.php?u=ali',
  src:'<?php\n$u = $_GET["u"] ?? "";\n$conn = mysqli_connect("localhost", "root", "", "uni");\n$st = $conn->prepare("SELECT id FROM users WHERE username = ?");\n$st->bind_param("s", $u);\n$st->execute();\n$st->store_result();\necho ($st->num_rows > 0) ? "Taken" : "Available";\n?>',
  lines:[[1,'Start PHP.'],[2,'Read `u` from the URL (`check.php?u=ali`).'],[3,'Connect to the database.'],[4,'Prepared SELECT: is there a user with this username?'],[5,'Fill the `?` with the username (a string).'],[6,'Run the query.'],[7,'`store_result()` loads the result so we can count the rows.'],[8,'`condition ? a : b` = short if/else. Echo only one word — that is the whole AJAX reply.','Taken'],[9,'End PHP.']],
  output:'Taken',note:'PHP runs on the server. For `?u=ali` (a row exists in the users table) the whole response body is just the word shown.'}],
 mistake:{wrong:'xhr.open("GET", "check.php", false);',right:'xhr.open("GET", "check.php", true);',why:'`false` makes the call **synchronous**: the tab freezes until the server answers. Always use `true` (asynchronous).'},
 task:'Type `bilal`, then `bilal2`. Look at the console: “Request sent…” always appears before “Server said…”. That is asynchronous behaviour.'}
],
quiz:[
 ['Why use prepared statements instead of joining variables into SQL?',['They are shorter','They prevent SQL injection','They need no database','They make pages colourful'],1,'Placeholders keep user data separate from the SQL command.'],
 ['Why must `exit()` follow `header("Location: …")`?',['To close the database','To stop the rest of the PHP script from running','To print the page','It is not needed'],1,'header() only asks the browser to move; exit() stops the script.'],
 ['What is the main advantage of AJAX?',['It removes the need for a server','It updates part of the page without a full reload','It replaces HTML','It makes SQL faster'],1,'Only the needed data travels and only one part of the page changes.'],
 ['Which two values mean the XHR reply is finished and OK?',['readyState 1 and status 404','readyState 4 and status 200','readyState 0 and status 500','readyState 2 and status 200'],1,'4 = done, 200 = OK.'],
 ['What happens if the third argument of `xhr.open()` is `false`?',['The request is cancelled','The browser freezes until the reply arrives','It uses POST','Nothing changes'],1,'false = synchronous.'],
 ['Which XHR property holds the server’s text reply?',['xhr.body','xhr.reply','xhr.responseText','xhr.data'],2,'responseText contains the reply as a string.'],
 ['What are the XAMPP MySQL defaults used with `mysqli_connect()`?',['user admin, password admin','user root, empty password','user xampp, password 1234','no user needed'],1,'On a fresh XAMPP install: root with an empty password.'],
 ['What does `mysqli_fetch_assoc($result)` return when no rows are left?',['0','An empty string','null, which ends the while loop','An error'],2,'Returning null makes the while condition false.'],
 ['What does PRG (Post → Redirect → Get) prevent?',['Slow pages','Saving the same record twice when the user refreshes','Wrong colours','SQL injection'],1,'After the redirect, a refresh only repeats the harmless GET.']
],
lab:{title:'Week 7 lab: Live username check + DB save',steps:['In phpMyAdmin create the database `uni` and a table `users` (id, username, email).','On `keyup` in the username box, send an **async** XHR GET to `check.php?u=…`.','`check.php` queries MySQL with a prepared statement and echoes **Taken** or **Available** into a live `<div>` (no reload).','On submit, `save.php` inserts the user with a prepared statement (`prepare` + `bind_param`).','After saving, redirect with `header("Location: thanks.php"); exit();`.','Check the new row in phpMyAdmin, export the `.sql` file and commit everything to GitHub.'],note:'Quiz-2 is this week and covers Weeks 5–7 (JS & regex, DOM, PHP + MySQL and AJAX).'}
});
})();
