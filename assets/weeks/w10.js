/* Week 10 — Cookies, sessions, hidden fields, login management; PHP + DB practice. Baseline: course outline (Week 10). */
(function(){
const S=String.raw;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css='<style>body{font-family:Arial;padding:10px}input,button{padding:6px;margin:3px 0}button{background:#2563eb;color:#fff;border:0;border-radius:6px;padding:7px 14px}.card{border:1px solid #cbd5e1;border-radius:10px;padding:12px;max-width:300px}</style>';
const loginForm=err=>css+'<form method="post" class="card"><h3 style="margin:0 0 6px">Student login</h3><p style="color:red;margin:0">'+esc(err)+'</p><input name="user" placeholder="Username"><br><input name="pass" type="password" placeholder="Password"><br><label><input type="checkbox" name="remember"> Remember me</label><br><button>Login</button></form><p style="font-size:12px;color:#64748b">Try ali / 1234</p>';
const remForm=msg=>css+(msg?'<p style="color:#047857"><b>'+msg+'</b></p>':'')+'<form method="post" class="card"><input name="name" placeholder="Your name"><br><button>Remember me</button></form>';
WP.week(10,{
title:'Cookies, Sessions & Login',
summary:'Remember users with cookies and sessions, pass data in hidden fields, and build a login system with PHP.',
intro:'HTTP **forgets** you after every request: each page load is a stranger. This week we teach the web to **remember**: cookies are stored in the browser, sessions are stored on the server. Then we build a real login.',
goals:['Explain why HTTP is stateless and why we need cookies and sessions','Create, read and delete cookies with `setcookie()` and `$_COOKIE`','Use `session_start()` and `$_SESSION` to keep data across pages','Send extra data with hidden form fields','Build login, protected page and logout with sessions (and a remember-me cookie)'],
lessons:[
{title:'Why do we need cookies and sessions?',
 text:'HTTP is **stateless**: the server does not remember your last request. Without help, you would have to log in on **every** page. Two tools fix this: a **cookie** is a small text note the server asks the browser to keep; a **session** keeps your data on the server and gives the browser only an ID.',
 table:{head:['','Cookie','Session'],rows:[['Stored in','the **browser**','the **server**'],['PHP variable','`$_COOKIE`','`$_SESSION`'],['Create with','`setcookie()`','`session_start()` then `$_SESSION["key"] = …`'],['Lifetime','until its expiry date (or browser closes)','until logout / browser closes / timeout'],['Size','about 4 KB','much more'],['Good for','remember me, language, theme','logged-in user, shopping cart'],['Safe for passwords?','**No** — the user can read and change it','Yes — the user cannot see it']]},
 viz:{type:'cookie'},
 points:['The session ID itself travels in a cookie called `PHPSESSID`.','The browser sends its cookies **automatically** with every request to the same site.','Never store passwords or marks in a cookie: the user can edit cookies in F12.']},
{title:'Cookies in PHP: a visit counter',
 text:'`setcookie(name, value, expiry)` asks the browser to save a cookie. On the **next** request the browser sends it back, and PHP reads it from `$_COOKIE`. Expiry is a time in seconds: `time() + 86400` means “one day from now”.',
 code:{lang:'php',file:'counter.php',
  src:S`<?php
if (isset($_COOKIE["visits"])) {
    $visits = $_COOKIE["visits"] + 1;
} else {
    $visits = 1;
}
setcookie("visits", $visits, time() + 86400 * 30);
echo "You have visited this page $visits time(s).";
?>`,
  lines:[[1,'Start PHP.'],[2,'`isset()` checks whether the browser sent a cookie named `visits`.'],[3,'Yes → this is a return visit: take the old number and add 1.'],[4,'Otherwise…'],[5,'…this is the first visit, so start at 1.'],[6,'End of the if/else.'],[7,'`setcookie` saves the new number for **30 days** (86400 seconds = 1 day). It must come **before** any `echo`.'],[8,'Print the number of visits.','You have visited this page 3 time(s).'],[9,'End PHP.']],
  output:'You have visited this page 3 time(s).',
  note:'This is the output on the **third** visit. The first time it says 1; refresh in XAMPP and watch it grow. See the cookie in F12 → Application → Cookies.'},
 mistake:{wrong:'echo "Hello";\nsetcookie("user", "Ali");',right:'setcookie("user", "Ali");\necho "Hello";',why:'Cookies are sent in the HTTP **headers**, which go before the page body. After any output PHP says “headers already sent”.'},
 tip:'A cookie you set is not in `$_COOKIE` until the **next** page load, because the browser sends it back only then.'},
{title:'Saving and deleting a cookie from a form',
 text:'A “remember my name” form: PHP stores the name in a cookie for one hour. To **delete** a cookie, set it again with an expiry time in the **past**.',
 code:[{lang:'php',file:'remember.php',
  src:S`<?php
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $name = htmlspecialchars($_POST["name"] ?? "");
    setcookie("name", $name, time() + 3600);
    echo "<p>Saved! Next time we will greet you, $name.</p>";
}
?>
<form method="post">
  <input name="name" placeholder="Your name">
  <button>Remember me</button>
</form>`,
  lines:[[1,'Start PHP.'],[2,'Run this part only when the form was **submitted** with POST.'],[3,'Read the name safely: `?? ""` avoids a warning, `htmlspecialchars()` blocks HTML tricks.'],[4,'Save it in a cookie called `name` for **one hour** (3600 seconds).'],[5,'Confirm to the user.'],[6,'End of the if.'],[7,'End PHP; the rest is plain HTML.'],[8,'A form that posts back to this same page.'],[9,'The name box.'],[10,'A button inside a form submits it.'],[11,'End of the form.']],
  html:remForm(''),
  server:r=>({html:remForm('Saved! Next time we will greet you, '+esc(r.data.name)+'.')}),
  note:'Type a name and press the button: the preview shows the POST and the page PHP sends back.'},
 {lang:'php',file:'forget.php',
  src:S`<?php
setcookie("name", "", time() - 3600);
echo "Cookie deleted.";
?>`,
  lines:[[1,'Start PHP.'],[2,'Same name, empty value, and an expiry **one hour ago**: the browser throws the cookie away.'],[3,'Tell the user.','Cookie deleted.'],[4,'End PHP.']],
  output:'Cookie deleted.'}]},
{title:'Sessions: remember data on the server',
 text:'A session keeps data **on the server**. Every page that uses it must call `session_start()` first. Then `$_SESSION` works like an array that survives from page to page.',
 code:[{lang:'php',file:'page1.php',
  src:S`<?php
session_start();
$_SESSION["user"] = "Ayesha";
$_SESSION["semester"] = 7;
echo "Session saved. <a href='page2.php'>Go to page 2</a>";
?>`,
  lines:[[1,'Start PHP.'],[2,'`session_start()` starts a new session (or continues one) and sends the `PHPSESSID` cookie. Call it at the **top**.'],[3,'Store a value in the session under the key `user`.'],[4,'Store another value.'],[5,'Show a link to the second page.','Session saved. Go to page 2'],[6,'End PHP.']],
  html:'<p style="font-family:Arial">Session saved. <a href="page2.php">Go to page 2</a></p>'},
 {lang:'php',file:'page2.php',
  src:S`<?php
session_start();
echo "Hello " . $_SESSION["user"];
echo " from semester " . $_SESSION["semester"];
?>`,
  lines:[[1,'Start PHP.'],[2,'Continue the **same** session: PHP reads the `PHPSESSID` cookie and loads the saved data.'],[3,'Read the value saved on page 1.','Hello Ayesha'],[4,'Read the second value. The `.` joins strings.',' from semester 7'],[5,'End PHP.']],
  output:'Hello Ayesha from semester 7'}],
 table:{head:['Session function','What it does'],rows:[['`session_start()`','start or resume the session (first line of the page)'],['`$_SESSION["k"] = v`','save a value'],['`isset($_SESSION["k"])`','check if a value exists'],['`unset($_SESSION["k"])`','remove one value'],['`session_unset()`','remove all values'],['`session_destroy()`','end the session completely'],['`session_id()`','show the current session ID']]}},
{title:'Hidden form fields',
 text:'A **hidden field** (`<input type="hidden">`) sends a value with the form without showing it. Shops use it to send the product ID with “Add to cart”. Press the button and look at the data that is sent.',
 code:{lang:'html',file:'product.html',partial:false,
  src:S`<h3>Wireless Mouse — Rs. 1,500</h3>
<form method="post" action="cart.php">
  <input type="hidden" name="product_id" value="17">
  <input type="hidden" name="price" value="1500">
  Quantity: <input type="number" name="qty" value="1">
  <button>Add to cart</button>
</form>`,
  lines:[[1,'The product name the user sees.'],[2,'A form that POSTs to `cart.php`.'],[3,'**Hidden field**: the product ID goes with the form but is not shown on the page.'],[4,'Another hidden field with the price.'],[5,'A normal visible field for the quantity.'],[6,'The submit button.'],[7,'End of the form.']]},
 mistake:{wrong:'$price = $_POST["price"];   // trust the hidden price',right:'$price = getPriceFromDatabase($_POST["product_id"]);',why:'Hidden does **not** mean secret: anyone can change it with F12. Use it for IDs, and always take prices from the database.'}},
{title:'Login management with sessions and cookies',
 text:'A complete login system has three pages: **login.php** checks the password and saves the user in the session, **dashboard.php** lets only logged-in users in, and **logout.php** destroys the session. “Remember me” adds a 7-day cookie.',
 code:[{lang:'php',file:'login.php',
  src:S`<?php
session_start();
$error = "";
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $user = $_POST["user"] ?? "";
    $pass = $_POST["pass"] ?? "";
    if ($user === "ali" && $pass === "1234") {
        $_SESSION["user"] = $user;
        if (isset($_POST["remember"])) {
            setcookie("remember", $user, time() + 7 * 86400);
        }
        header("Location: dashboard.php");
        exit();
    }
    $error = "Wrong username or password";
}
?>
<form method="post">
  <p style="color:red"><?php echo $error; ?></p>
  <input name="user" placeholder="Username">
  <input name="pass" type="password" placeholder="Password">
  <label><input type="checkbox" name="remember"> Remember me</label>
  <button>Login</button>
</form>`,
  lines:[[1,'Start PHP.'],[2,'Start the session first.'],[3,'No error message yet.'],[4,'Only check when the form was submitted.'],[5,'Read the username (empty string if missing).'],[6,'Read the password.'],[7,'Check them. (Here fixed values for learning; the next lesson checks a **database**.)'],[8,'Correct → remember the user in the **session**.'],[9,'Was the “Remember me” box ticked? (A checkbox is sent only when ticked.)'],[10,'Yes → set a cookie for **7 days**.'],[11,'End of the remember part.'],[12,'**Redirect** the browser to the dashboard.'],[13,'`exit()` stops PHP so nothing else runs after the redirect.'],[14,'End of the correct-password part.'],[15,'If we reach here the login failed: set an error message.'],[16,'End of the POST part.'],[17,'End PHP.'],[18,'The login form posts to the same page.'],[19,'Show the error (empty on the first visit).'],['20-21','Username and password boxes. `type="password"` hides the typing.'],[22,'The remember-me checkbox.'],[23,'Submit button.'],[24,'End of the form.']],
  html:loginForm(''),
  server:r=>(r.data.user==='ali'&&r.data.pass==='1234')
    ?{html:css+'<p style="font-size:12px;color:#64748b">302 redirect → dashboard.php'+(r.data.remember?' · cookie remember=ali (7 days)':'')+'</p><div class="card"><h3 style="margin:0">Dashboard</h3><p>Welcome, ali!</p><a href="logout.php">Logout</a></div>'}
    :{html:loginForm('Wrong username or password')},
  note:'Try a wrong password, then **ali / 1234**. The preview simulates what login.php sends back.'},
 {lang:'php',file:'dashboard.php',
  src:S`<?php
session_start();
if (!isset($_SESSION["user"])) {
    header("Location: login.php");
    exit();
}
echo "<h3>Dashboard</h3>";
echo "<p>Welcome, " . $_SESSION["user"] . "!</p>";
echo "<a href='logout.php'>Logout</a>";
?>`,
  lines:[[1,'Start PHP.'],[2,'Resume the session.'],[3,'**Guard**: if no user is saved in the session, this visitor has not logged in…'],[4,'…send them to the login page…'],[5,'…and stop.'],[6,'End of the guard.'],[7,'Logged in: show the heading.','Dashboard'],[8,'Greet the user saved in the session.','Welcome, ali!'],[9,'A link to log out.','Logout'],[10,'End PHP.']],
  html:css+'<div class="card"><h3 style="margin:0">Dashboard</h3><p>Welcome, ali!</p><a href="logout.php">Logout</a></div>'},
 {lang:'php',file:'logout.php',
  src:S`<?php
session_start();
session_unset();
session_destroy();
setcookie("remember", "", time() - 3600);
header("Location: login.php");
exit();
?>`,
  lines:[[1,'Start PHP.'],[2,'Open the session so we can end it.'],[3,'Remove all session values.'],[4,'Destroy the session on the server.'],[5,'Delete the remember-me cookie (expiry in the past).'],[6,'Go back to the login page.'],[7,'Stop.'],[8,'End PHP.']],
  output:'(no text: the browser is redirected to login.php)'}],
 tip:'Put the guard (lines 2–6 of dashboard.php) at the top of **every** private page.'},
{title:'Practice: login with a MySQL table',
 text:'Real systems keep users in a database, and the password is stored as a **hash** (scrambled), never as plain text. `password_hash()` makes the hash when the user signs up; `password_verify()` checks it at login.',
 code:{lang:'php',file:'login_db.php',
  src:S`<?php
session_start();
$conn = mysqli_connect("localhost", "root", "", "uni");
$user = $_POST["user"] ?? "";
$pass = $_POST["pass"] ?? "";
$stmt = $conn->prepare("SELECT password FROM users WHERE username = ?");
$stmt->bind_param("s", $user);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
if ($row && password_verify($pass, $row["password"])) {
    $_SESSION["user"] = $user;
    echo "Login successful. Welcome, $user!";
} else {
    echo "Wrong username or password";
}
?>`,
  lines:[[1,'Start PHP.'],[2,'Start the session.'],[3,'Connect to MySQL: server, user `root`, empty password (XAMPP default), database `uni`.'],[4,'Read the username from the form.'],[5,'Read the password.'],[6,'**Prepared statement**: `?` is a placeholder, so typed text can never change the SQL (no SQL injection).'],[7,'Put the username into the `?`. `"s"` means string.'],[8,'Run the query.'],[9,'Get the result row as an array (or `null` if no such user).'],[10,'User found **and** the typed password matches the stored hash?'],[11,'Save the user in the session.'],[12,'Success message.','Login successful. Welcome, ayesha!'],[13,'Otherwise…'],[14,'…one message for both cases, so attackers cannot tell which part was wrong.'],[15,'End if/else.'],[16,'End PHP.']],
  output:'Login successful. Welcome, ayesha!',
  note:'Output for user **ayesha** with the right password, with a `users` table (id, username, password) in phpMyAdmin.'},
 task:'Create a `users` table in phpMyAdmin. Make a `signup.php` that saves `password_hash($pass, PASSWORD_DEFAULT)`, then log in with `login_db.php`.'}
],
quiz:[
 ['Why do websites need cookies or sessions?',['HTTP is stateless','HTML cannot show text','CSS needs them','To make pages load slower'],0,'HTTP forgets each request, so we need a way to remember the user.'],
 ['Where is session data stored?',['In the browser','On the server','In the URL','In the CSS file'],1,'Only the session ID is in the browser (PHPSESSID cookie).'],
 ['Which PHP function creates a cookie?',['cookie_set()','setcookie()','$_COOKIE()','session_start()'],1,'`setcookie(name, value, expiry)`.'],
 ['What must you call at the top of every page that uses $_SESSION?',['session_start()','session_destroy()','setcookie()','header()'],0,'Without `session_start()`, `$_SESSION` is empty.'],
 ['How do you delete a cookie?',['unset($_COOKIE)','Set it again with an expiry time in the past','session_destroy()','Close PHP'],1,'The browser removes an expired cookie.'],
 ['Why must `setcookie()` come before any echo?',['It is faster','Cookies travel in the HTTP headers, which are sent before the body','echo deletes cookies','It is not required'],1,'After output, the headers are already sent.'],
 ['Is a hidden form field secret?',['Yes, nobody can see it','No, anyone can see and change it with developer tools','Only on HTTPS','Only in Chrome'],1,'Hidden only means not shown on the page.'],
 ['Which pair logs a user out completely?',['session_start() + echo','session_unset() + session_destroy()','setcookie() + header()','isset() + exit()'],1,'Remove the values, then destroy the session.'],
 ['Which function checks a typed password against a stored hash?',['md5()','password_verify()','htmlspecialchars()','strcmp()'],1,'`password_verify($typed, $hash)` returns true or false.'],
 ['What does `time() + 86400` mean for a cookie?',['Expires in one hour','Expires in one day','Never expires','Expires now'],1,'86400 seconds = 24 hours.']
],
lab:{title:'Week 10 lab: Student portal login',steps:['Create `login.php` with a form (username, password, “Remember me”).','On correct login save the username in `$_SESSION`; if “Remember me” is ticked, also set a 7-day cookie.','Create `dashboard.php` with a guard that redirects to `login.php` when no session exists, and greet the user.','Add a page-visit counter using a cookie on the dashboard.','Create `logout.php` that unsets and destroys the session and deletes the cookie.','Extra: store users in a MySQL `users` table with `password_hash()` and check with `password_verify()`.'],note:'Check your cookies and the PHPSESSID cookie in F12 → Application → Cookies.'}
});
})();
