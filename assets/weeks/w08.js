/* Week 8 — AJAX + PHP + DOM, PHP file handling, revision. Baseline: Week_08_AJAX_PHP_Files_and_Revision.pptx + course outline. */
(function(){
const S=String.raw;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
WP.week(8,{
title:'AJAX, PHP Files & Revision',
summary:'Read, write and append files in PHP, join AJAX + PHP + DOM into one loop, and revise Weeks 1–8.',
intro:'This week we tie everything together. PHP learns to **save data in a text file**, and we build the full loop: **DOM event → AJAX → PHP → DOM update**. Then we revise Weeks 1–8 for the mid term.',
goals:['Open, read, write, append and close files with `fopen`, `fwrite`, `fclose`','Choose the right file mode: `r`, `w` or `a`','Check `file_exists()` before reading a file','Trace the AJAX → PHP → DOM loop step by step','Revise the main ideas of Weeks 1–8'],
lessons:[
{title:'Why files? Opening and closing a file',
 text:'A PHP page forgets everything when it finishes. To **keep** data (a visitor log, a guestbook), PHP can write it into a **text file** on the server. Every file job has three steps: **open** the file, **work** with it, **close** it.',
 points:['`fopen("notes.txt", "a")` opens a file and gives back a **handle** (a pointer to the open file).','The second argument is the **mode**: what you want to do with the file.','`fwrite($handle, "text")` writes text using the handle.','`fclose($handle)` closes the file so the data is really saved and the file is free for others.'],
 table:{head:['Mode','Meaning','If the file exists','If the file is missing'],rows:[['`"r"`','read only','reads from the start','error (warning)'],['`"w"`','write','**erases** old content first','creates it'],['`"a"`','append','keeps old lines, adds at the **end**','creates it']]},
 viz:{type:'file'},
 tip:'Logs and guestbooks always use `"a"`. Use `"w"` only when you really want to replace the whole file.'},
{title:'Writing and appending a file',
 text:'Here PHP adds one line to `log.txt` each time the page runs. Because we use mode `"a"`, old lines stay. The `.` operator joins two strings, and `"\n"` is a new line.',
 code:{lang:'php',file:'file_log.php',
  src:S`<?php
$line = "Ali logged in";
$f = fopen("log.txt", "a");
fwrite($f, $line . "\n");
fclose($f);
echo "Saved: $line";
?>`,
  lines:[[1,'`<?php` starts PHP code.'],[2,'Store the text we want to save in the variable `$line`.'],[3,'Open `log.txt` in **append** mode `"a"`. If it does not exist, PHP creates it. `$f` is the file handle.'],[4,'`fwrite` writes the text plus `"\\n"` (a new line), so the next entry starts on its own line.'],[5,'`fclose` closes the file: the text is flushed to disk and the file is unlocked.'],[6,'Tell the user it worked. Inside double quotes PHP replaces `$line` with its value.','Saved: Ali logged in'],[7,'`?>` ends PHP code.']],
  output:'Saved: Ali logged in',
  note:'Run it 3 times in XAMPP and open `htdocs/log.txt`: it will have 3 lines. With `"w"` it would always have just 1.'},
 mistake:{wrong:'$f = fopen("log.txt", "w");   // for a log',right:'$f = fopen("log.txt", "a");',why:'`"w"` wipes all previous log lines every time the script runs.'}},
{title:'Reading a file safely',
 text:'Before reading, check that the file is there with `file_exists()`. `file_get_contents()` reads the whole file in one step. Text files use `\n` for new lines, but HTML ignores them, so `nl2br()` turns each new line into `<br>`.',
 code:{lang:'php',file:'read_log.php',
  src:S`<?php
$file = "log.txt";
if (file_exists($file)) {
    $txt = file_get_contents($file);
    echo nl2br(htmlspecialchars($txt));
} else {
    echo "No log yet.";
}
?>`,
  lines:[[1,'Start PHP.'],[2,'Keep the file name in a variable so we type it only once.'],[3,'`file_exists()` returns **true** if the file is on the server. This avoids a warning for a missing file.'],[4,'`file_get_contents()` reads the **whole file** into one string `$txt`.'],[5,'`htmlspecialchars()` makes any `<` or `>` safe to show; `nl2br()` turns new lines into `<br>` so each entry shows on its own line.','Ali logged in\nAyesha logged in\nBilal logged in'],[6,'If the file is **not** there…'],[7,'…show a friendly message instead of an error.'],[8,'End of the if/else.'],[9,'End PHP.']],
  html:'<p style="font-family:Arial">Ali logged in<br>Ayesha logged in<br>Bilal logged in</p>',
  note:'Assume `log.txt` already holds three lines. The panel shows the page the browser receives.'},
 table:{head:['Function','What it does'],rows:[['`file_exists($f)`','true / false: is the file there?'],['`file_get_contents($f)`','read the whole file as one string'],['`file($f)`','read the file into an **array**, one line per element'],['`fgets($handle)`','read **one line** from an open file'],['`file_put_contents($f, $t, FILE_APPEND)`','open + write + close in one call']]},
 tip:'Always escape file text with `htmlspecialchars()` before echoing it: a visitor may have typed HTML or a script into your guestbook.'},
{title:'Reading line by line with a loop',
 text:'`file()` gives back an **array** with one element per line. Then a `foreach` loop (Week 6) can print each line as a list item. This is how a guestbook shows its messages.',
 code:{lang:'php',file:'show_notes.php',
  src:S`<?php
$lines = file("notes.txt", FILE_IGNORE_NEW_LINES);
echo "<ul>";
foreach ($lines as $note) {
    echo "<li>" . htmlspecialchars($note) . "</li>";
}
echo "</ul>";
echo count($lines) . " notes";
?>`,
  lines:[[1,'Start PHP.'],[2,'`file()` reads `notes.txt` into an **array**. `FILE_IGNORE_NEW_LINES` removes the `\\n` at the end of each line.'],[3,'Start an HTML bulleted list.'],[4,'`foreach` visits every line; each time the current line is in `$note`.'],[5,'Print one `<li>` per note, made safe with `htmlspecialchars()`.','• Buy milk\n• Submit Assignment-2\n• Revise for mid term'],[6,'End of the loop.'],[7,'Close the list.'],[8,'`count()` tells how many elements the array has.','3 notes'],[9,'End PHP.']],
  html:'<ul style="font-family:Arial"><li>Buy milk</li><li>Submit Assignment-2</li><li>Revise for mid term</li></ul><span style="font-family:Arial">3 notes</span>',
  note:'Assume `notes.txt` holds three lines. The panel shows the HTML that PHP sends to the browser.'}},
{title:'The way forward: AJAX → PHP → DOM',
 text:'Now we join Weeks 6, 7 and 8. The user types a note and clicks **Add**. JavaScript sends it **in the background** (AJAX), PHP **appends** it to a file and sends back the full list, and JavaScript **updates the `<ul>`** — no page reload.',
 points:['**1. DOM event**: JS listens for the button click and reads the input value.','**2. AJAX POST**: `XMLHttpRequest` sends the note to `save_note.php`.','**3. PHP + file**: PHP appends the note to `notes.txt` and returns the list.','**4. DOM update**: JS puts the reply into the list. The page never flashes.'],
 viz:{type:'ajax'},
 code:[{title:'The server side: save_note.php',lang:'php',file:'save_note.php',
  src:S`<?php
$note = htmlspecialchars($_POST["note"] ?? "");
if ($note !== "") {
    $f = fopen("notes.txt", "a");
    fwrite($f, $note . "\n");
    fclose($f);
}
$all = file("notes.txt", FILE_IGNORE_NEW_LINES);
echo implode("|", $all);
?>`,
  lines:[[1,'Start PHP.'],[2,'Read the posted note. `?? ""` gives an empty string if nothing was sent; `htmlspecialchars()` makes it safe.'],[3,'Only save it if the note is not empty.'],[4,'Open `notes.txt` in **append** mode.'],[5,'Write the note and a new line.'],[6,'Close the file.'],[7,'End of the if.'],[8,'Read all notes back into an array.'],[9,'`implode("|", …)` joins the array into one string with `|` between notes, and `echo` sends it to JavaScript.','Buy milk|Submit Assignment-2|Revise for mid term'],[10,'End PHP.']],
  output:'Buy milk|Submit Assignment-2|Revise for mid term',
  note:'This runs in XAMPP. The output is not a page: it is a short text reply that JavaScript reads.'},
 {title:'The browser side: guestbook.html',lang:'html',run:'js',file:'notes.html',
  text:'In XAMPP this page talks to the real `save_note.php`. In this preview there is no PHP, so lines 8–13 use a tiny **pretend server** that does the same job, with a short delay like a real network.',
  src:S`<input id="note" placeholder="Write a note">
<button id="add">Add</button>
<ul id="list"></ul>
<script>
const box = document.getElementById("note");
const list = document.getElementById("list");
let saved = [];
function sendToServer(note, done) {
  setTimeout(function () {
    saved.push(note);
    done(saved.join("|"));
  }, 600);
}
document.getElementById("add").onclick = function () {
  if (box.value.trim() === "") return;
  sendToServer(box.value, function (reply) {
    list.innerHTML = "";
    reply.split("|").forEach(function (n) {
      const li = document.createElement("li");
      li.textContent = n;
      list.appendChild(li);
    });
    console.log("Server replied: " + reply);
  });
  box.value = "";
};
</script>`,
  lines:[[1,'A text box where the user types a note.'],[2,'The **Add** button.'],[3,'An empty list that JavaScript will fill.'],[4,'Start JavaScript.'],[5,'Find the text box in the DOM.'],[6,'Find the list in the DOM.'],[7,'The pretend server keeps notes in this array (the real one uses `notes.txt`).'],[8,'**Pretend server** — in XAMPP this would be an `XMLHttpRequest` POST to `save_note.php`.'],[9,'`setTimeout` waits 600 ms, like a real network trip. The page keeps working meanwhile (**asynchronous**).'],[10,'Save the note (like `fwrite` with mode `"a"`).'],[11,'Reply with all notes joined by `|`, exactly like `echo implode("|", $all)`.'],['12-13','Close the timer and the function.'],[14,'**1. DOM event**: run this function when Add is clicked.'],[15,'Do nothing if the box is empty (simple validation).'],[16,'**2. Send** the note; the function inside runs when the reply arrives.'],[17,'**4. DOM update** starts: clear the old list.'],[18,'Split the reply back into separate notes and loop over them.'],[19,'Create a new `<li>` element.'],[20,'Put the note text in it (`textContent` is safe from HTML injection).'],[21,'Attach it to the list: it appears on screen.'],[22,'End of the loop.'],[23,'Show the raw reply in the console.'],[24,'End of the reply function.'],[25,'Empty the box for the next note.'],[26,'End of the click handler.'],[27,'End JavaScript.']],
  note:'Type a note and press **Add**: the list changes but the page never reloads.'}],
 tip:'The 4-step loop (event → request → server → DOM update) is the same idea used later by Angular and REST APIs.'},
{title:'Revision of Weeks 1–8',
 text:'Week 9 is the **mid term**. Use this map to check yourself: for each row, can you explain the idea and write a tiny example from memory?',
 table:{head:['Weeks','Topics','Key syntax / ideas'],rows:[['1','Web, client/server, 3 tiers, HTTP, URL, HTML tags, tables','request/response, `200` / `404`, `<table>`, `colspan`'],['2','XAMPP, PHP basics, forms, GET vs POST, Git','`<?php echo ?>`, `$_GET`, `$_POST`, `git add/commit/push`'],['3','CSS types, background, text, fonts, links, borders','`<link rel="stylesheet">`, `a:hover`, grouping `h1, p`'],['4','display, position, alignment, gallery, pseudo-classes','`display:flex`, `position:sticky`, `margin:0 auto`, `:nth-child`'],['5','JavaScript, validation, regular expressions, navigation','`onsubmit="return validate()"`, `/^03\\d{9}$/.test(p)`'],['6','DOM methods, PHP forms, arrays, functions','`getElementById`, `textContent`, `foreach`, `htmlspecialchars`'],['7','PHP + MySQL, redirection, AJAX, XHR','`prepare()` + `bind_param()`, `header("Location: …")`, `xhr.open/send`'],['8','PHP files, AJAX + PHP + DOM','`fopen/fwrite/fclose`, modes `r/w/a`, `file_exists()`']]},
 points:['**Front end** (browser): HTML structure + CSS look + JavaScript behaviour.','**Back end** (server): PHP receives forms, works with arrays, files and MySQL.','**Between them**: HTTP requests — normal page loads or AJAX in the background.','**Safety**: validate in JS for the user, check again in PHP, use `htmlspecialchars()` and prepared statements.'],
 viz:{type:'xhr'},
 task:'Open the **Mid Term** page (Week 9) and answer the mixed questions. Revisit any lesson you get wrong.'}
],
quiz:[
 ['Which `fopen()` mode adds new text without erasing the old text?',['"r"','"w"','"a"','"x"'],2,'`"a"` = append: new text goes at the end.'],
 ['What does `fopen("data.txt", "w")` do if the file already has text?',['Adds to the end','Erases it first','Gives an error','Reads it'],1,'`"w"` truncates (empties) the file before writing.'],
 ['Why should you call `fclose($f)` after `fwrite()`?',['To delete the file','To flush the data and release the file','To print the file','It is not allowed'],1,'Closing saves buffered data and unlocks the file.'],
 ['Which function checks whether a file is there before reading it?',['is_file_ok()','file_exists()','fopen_check()','exists()'],1,'`file_exists("log.txt")` returns true or false.'],
 ['What does `nl2br()` do?',['Removes new lines','Turns new lines into <br> tags','Counts lines','Reads a file'],1,'HTML ignores `\\n`, so `nl2br()` adds `<br>` for each new line.'],
 ['`file("notes.txt")` returns…',['one string','an array with one element per line','the number of lines','true/false'],1,'Use `file_get_contents()` for one string, `file()` for an array of lines.'],
 ['In the AJAX → PHP → DOM loop, which part changes the HTML on screen?',['PHP','The text file','JavaScript (DOM)','MySQL'],2,'PHP only sends a reply; JavaScript updates the DOM.'],
 ['What is the safest way to stop SQL injection in PHP?',['Use GET instead of POST','Prepared statements with ? placeholders','Hide the form','Use alert()'],1,'Prepared statements keep data separate from the SQL command.'],
 ['Why is an AJAX request usually asynchronous (`true`)?',['It is more secure','The page keeps working while waiting for the reply','It uses less PHP','It deletes old data'],1,'A synchronous call freezes the page until the reply arrives.']
],
lab:{title:'Week 8 lab: Live AJAX guestbook (file-backed)',steps:['Create `guestbook.html` with a styled form card (CSS) and JS validation: name and message must not be empty.','On submit, stop the page reload and send name + message with an **XHR POST** to `save.php`.','In `save.php`, read the data with `htmlspecialchars($_POST["msg"] ?? "")` and append one line to `messages.txt` using `fopen(…, "a")`, `fwrite()` and `fclose()`.','Return the updated list of messages from PHP (for example joined with `|`).','In JavaScript, update the `<ul id="feed">` with the reply — no page refresh.','Test it in XAMPP, then commit your code with Git before the mid term.'],note:'Must include: CSS card, JS validation, XHR POST, `fopen` with `"a"`, `fclose()`, and a DOM `<ul>` update.'}
});
})();
