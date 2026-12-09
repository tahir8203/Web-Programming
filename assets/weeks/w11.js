/* Week 11 — Object-oriented PHP, PHP frameworks; Web services (XML, SOAP, WSDL). Baseline: course outline (Week 11). */
(function(){
const S=String.raw;
WP.week(11,{
title:'Object-Oriented PHP & Web Services',
summary:'Classes, objects, constructors, private data and inheritance in PHP; then XML, SOAP and WSDL web services.',
intro:'Session 1 organises PHP code into **classes and objects**, the way real frameworks (like Laravel) are built. Session 2 lets two programs talk over the web: a **web service** answers requests from other programs using **XML (SOAP)**.',
goals:['Write a PHP class with properties and methods, and create objects with `new`','Use a constructor, `$this`, and `public` / `private`','Reuse code with inheritance (`extends`, `parent::`)','Explain what a PHP framework and MVC are','Read simple XML and explain SOAP, WSDL and a PHP SOAP call'],
lessons:[
{title:'Classes and objects',
 text:'A **class** is a blueprint, like the design of a student ID card. An **object** is one real card made from that design. The class lists **properties** (data) and **methods** (functions the object can do). We create an object with `new` and use it with the arrow `->`.',
 viz:{type:'oop'},
 code:{lang:'php',file:'student.php',
  src:S`<?php
class Student {
    public $name;
    public $semester;

    function introduce() {
        return "Hi, I am $this->name from semester $this->semester.";
    }
}

$s1 = new Student();
$s1->name = "Ali";
$s1->semester = 7;
echo $s1->introduce();
?>`,
  lines:[[1,'Start PHP.'],[2,'`class Student` starts the blueprint. Class names usually start with a capital letter.'],[3,'A **property**: every student object will have its own `$name`.'],[4,'Another property.'],[6,'A **method**: a function that belongs to the class.'],[7,'`$this` means “**this** object”. `$this->name` is the name of the object that called the method.'],[8,'End of the method.'],[9,'End of the class. No object exists yet.'],[11,'`new Student()` builds a real object; `$s1` holds it.'],[12,'The arrow `->` reaches inside the object: set its name.'],[13,'Set its semester.'],[14,'Call the method and print what it returns.','Hi, I am Ali from semester 7.'],[15,'End PHP.']],
  output:'Hi, I am Ali from semester 7.'},
 points:['One class → many objects. `$s2 = new Student();` would be a second, separate student.','Properties are written **without** `$` after the arrow: `$s1->name`, not `$s1->$name`.'],
 mistake:{wrong:'function introduce() {\n    return "Hi, I am $name";\n}',right:'function introduce() {\n    return "Hi, I am $this->name";\n}',why:'Inside a method, properties are reached through `$this->`. A plain `$name` is an empty local variable.'}},
{title:'Constructor, $this and private data',
 text:'A **constructor** (`__construct`) runs automatically when an object is created, so we can fill its properties in one line. `private` hides a property from outside code; only the class’s own methods can change it. This protects the data — for example, nobody can set a bank balance directly.',
 code:{lang:'php',file:'account.php',
  src:S`<?php
class BankAccount {
    public $owner;
    private $balance;

    function __construct($owner, $balance) {
        $this->owner = $owner;
        $this->balance = $balance;
    }

    function deposit($amount) {
        if ($amount > 0) {
            $this->balance += $amount;
        }
    }

    function getBalance() {
        return $this->balance;
    }
}

$acc = new BankAccount("Ayesha", 5000);
$acc->deposit(1500);
echo $acc->owner . ": Rs. " . $acc->getBalance();
?>`,
  lines:[[1,'Start PHP.'],[2,'The class blueprint.'],[3,'`public`: anyone can read or change the owner.'],[4,'`private`: only methods **inside** this class can touch the balance.'],[6,'The **constructor**. Its two parameters arrive from `new BankAccount(…)`.'],[7,'Copy the parameter into this object’s property.'],[8,'Same for the balance.'],[9,'End of the constructor.'],[11,'A method to add money.'],[12,'Check the amount first — this is why we hide the balance: every change goes through a check.'],[13,'`+=` adds the amount to the balance.'],['14-15','Close the if and the method.'],[17,'A **getter** method: the safe way to read a private value.'],[18,'Return the balance.'],[19,'End of the method.'],[20,'End of the class.'],[22,'`new` creates the object and the constructor runs with "Ayesha" and 5000.'],[23,'Deposit 1500: the balance becomes 6500.'],[24,'Print the owner and the balance (read through the getter).','Ayesha: Rs. 6500'],[25,'End PHP.']],
  output:'Ayesha: Rs. 6500'},
 mistake:{wrong:'$acc->balance = 1000000;',right:'$acc->deposit(1500);',why:'`balance` is private, so PHP stops with an error: “Cannot access private property”. Use the class’s methods.'},
 table:{head:['Keyword','Who can use it'],rows:[['`public`','everyone (outside code too)'],['`private`','only this class'],['`protected`','this class and its child classes']]}},
{title:'Inheritance: reuse a class',
 text:'**Inheritance** lets a new class take everything from an existing class and add more. A `Student` **is a** `Person`, so it `extends Person` and gets the name for free. `parent::` calls the parent class’s version of a method.',
 code:{lang:'php',file:'inherit.php',
  src:S`<?php
class Person {
    protected $name;
    function __construct($name) {
        $this->name = $name;
    }
    function hello() {
        return "Hello, I am $this->name.";
    }
}

class Student extends Person {
    private $rollNo;
    function __construct($name, $rollNo) {
        parent::__construct($name);
        $this->rollNo = $rollNo;
    }
    function hello() {
        return parent::hello() . " My roll no is $this->rollNo.";
    }
}

$p = new Person("Mr. Tahir");
$s = new Student("Bilal", 101);
echo $p->hello() . "<br>";
echo $s->hello();
?>`,
  lines:[[1,'Start PHP.'],[2,'The **parent** class.'],[3,'`protected`: hidden from outside, but child classes can use it.'],[4,'The parent’s constructor takes a name…'],[5,'…and stores it.'],[6,'End of the constructor.'],[7,'A method every person has.'],[8,'Return a greeting.'],[9,'End of the method.'],[10,'End of `Person`.'],[12,'`extends Person`: Student gets the name property and the `hello()` method automatically.'],[13,'Something only students have: a roll number.'],[14,'The child’s own constructor with two parameters.'],[15,'`parent::__construct` lets the Person part store the name (no copy-paste).'],[16,'Then store the roll number.'],[17,'End of the constructor.'],[18,'**Override**: Student writes its own version of `hello()`.'],[19,'Reuse the parent’s greeting and add the roll number.'],[20,'End of the method.'],[21,'End of `Student`.'],[23,'A normal Person object.'],[24,'A Student object: name "Bilal", roll no 101.'],[25,'The Person’s `hello()`.','Hello, I am Mr. Tahir.'],[26,'The Student’s overridden `hello()`.','Hello, I am Bilal. My roll no is 101.'],[27,'End PHP.']],
  html:'<p style="font-family:Arial">Hello, I am Mr. Tahir.<br>Hello, I am Bilal. My roll no is 101.</p>'},
 tip:'Use inheritance only for a real “is a” relationship: a Student **is a** Person, a Car **is a** Vehicle.'},
{title:'PHP frameworks and MVC',
 text:'A **framework** is a ready-made skeleton for big websites, built with classes. Instead of writing login, database and routing code from zero, you fill in your own parts. Popular PHP frameworks: **Laravel**, **CodeIgniter**, **Symfony**. Most follow the **MVC** pattern.',
 table:{head:['MVC part','Job','Example in a student portal'],rows:[['**Model**','talks to the database','`Student` class that loads and saves students'],['**View**','what the user sees (HTML)','`students.blade.php` showing a table'],['**Controller**','receives the request, uses the Model, picks the View','`StudentController@index`']]},
 points:['A **route** connects a URL to a controller, e.g. `/students` → `StudentController`.','Separating M, V and C means a designer can change the View without touching database code.','Frameworks give safety by default: prepared queries, CSRF protection (stops another website from secretly submitting forms to your site while you are logged in), password hashing.','You need plain PHP + OOP first — that is why we learn classes before any framework.'],
 code:{lang:'php',file:'routes/web.php (Laravel)',
  src:S`<?php
use App\Models\Student;

Route::get('/students', function () {
    $students = Student::all();
    return view('students', ['students' => $students]);
});`,
  lines:[[1,'A Laravel route file is normal PHP.'],[2,'Use the `Student` **model** class (it maps to the `students` table).'],[4,'A **route**: when someone opens `/students` with GET, run this function (acting as the controller).'],[5,'`Student::all()` — the Model runs `SELECT * FROM students` for us.'],[6,'Send the list to the **View** called `students`, which builds the HTML table.'],[7,'End of the route.']],
  output:'GET /students  →  HTML table:\nid | name   | semester\n1  | Ali    | 7\n2  | Ayesha | 7',
  note:'This needs a Laravel project (installed with Composer). It is shown only so you can recognise MVC; we do not install Laravel in this course.'}},
{title:'XML: data with your own tags',
 text:'**XML** (eXtensible Markup Language) looks like HTML, but **you** invent the tags, and it describes **data**, not looks. Web services (SOAP) send their messages in XML. PHP can read XML easily with `simplexml_load_string()`.',
 code:[{lang:'xml',file:'students.xml',
  src:S`<?xml version="1.0" encoding="UTF-8"?>
<students>
  <student id="1">
    <name>Ali</name>
    <marks>78</marks>
  </student>
  <student id="2">
    <name>Ayesha</name>
    <marks>91</marks>
  </student>
</students>`,
  lines:[[1,'The **XML declaration**: version and character encoding.'],[2,'Exactly one **root element** wraps everything.'],[3,'A `<student>` element with an **attribute** `id`.'],[4,'A child element holding the name.'],[5,'A child element holding the marks.'],[6,'Every opening tag must be closed.'],['7-10','The second student has the same structure.'],[11,'Close the root element.']],
  output:'Valid XML ✓  (1 root element, all tags closed, attribute values in quotes)',
  note:'XML is data, not a program: it does not “run”. Programs read it.'},
 {lang:'php',file:'read_xml.php',
  src:S`<?php
$xml = simplexml_load_file("students.xml");
foreach ($xml->student as $st) {
    echo $st->name . " got " . $st->marks . " marks (id " . $st["id"] . ")<br>";
}
?>`,
  lines:[[1,'Start PHP.'],[2,'Load the XML file into an object. Each tag becomes a property.'],[3,'Loop over every `<student>` element.'],[4,'Child elements with `->`, attributes with `["id"]`.','Ali got 78 marks (id 1)\nAyesha got 91 marks (id 2)'],[5,'End of the loop.'],[6,'End PHP.']],
  html:'<p style="font-family:Arial">Ali got 78 marks (id 1)<br>Ayesha got 91 marks (id 2)</p>'}],
 table:{head:['','HTML','XML'],rows:[['Purpose','show data (looks)','store and carry data'],['Tags','fixed (`<p>`, `<h1>`)','you invent them (`<marks>`)'],['Rules','forgiving','strict: close every tag, one root, quote attributes']]}},
{title:'Web services: SOAP and WSDL',
 text:'A **web service** is a program on a server that **other programs** call over HTTP — for example a bank checking a CNIC with NADRA, or an app asking a result server for a grade. **SOAP** is a protocol where requests and replies are XML **envelopes**. **WSDL** is an XML file that describes the service: its operations, their inputs and outputs, and its address — like a menu.',
 viz:{type:'soap'},
 points:['**SOAP message** = Envelope → (optional Header) → Body → the call and its data.','**WSDL** = the menu: “I offer `getGrade(marks)` which returns a string, at this URL.”','The client and the service can be in different languages (PHP, Java, C#) because both understand XML.','Today many services use **REST + JSON** instead (Week 15), but banks and governments still use SOAP.'],
 table:{head:['','SOAP','REST (Week 15)'],rows:[['Message format','XML only','usually JSON'],['Description file','WSDL','often none (or OpenAPI)'],['Style','call a function','use a URL + HTTP method']]}},
{title:'A SOAP service in PHP',
 text:'PHP has built-in classes `SoapServer` and `SoapClient`. The server offers a `getGrade()` function; the client calls it like a normal function and PHP builds the XML envelopes for us. (Here we use **non-WSDL mode**: we give the address and a `uri` name ourselves.)',
 code:[{lang:'php',file:'soap/server.php',
  src:S`<?php
function getGrade($marks) {
    if ($marks >= 85) return "A";
    if ($marks >= 70) return "B";
    if ($marks >= 60) return "C";
    if ($marks >= 50) return "D";
    return "F";
}
$server = new SoapServer(null, ["uri" => "http://localhost/soap"]);
$server->addFunction("getGrade");
$server->handle();
?>`,
  lines:[[1,'Start PHP.'],[2,'A normal PHP function that we want to share with other programs.'],[3,'85 or more → A.'],['4-6','70+ → B, 60+ → C, 50+ → D. The first true `if` returns and stops.'],[7,'Anything lower → F.'],[8,'End of the function.'],[9,'Create the SOAP server. `null` = no WSDL file; `uri` is a name for this service.'],[10,'Publish `getGrade` so clients can call it.'],[11,'`handle()` reads the incoming XML envelope, runs the function and sends back an XML reply.'],[12,'End PHP.']],
  output:'(no page output: this file waits for SOAP requests)'},
 {lang:'php',file:'soap/client.php',
  src:S`<?php
$client = new SoapClient(null, [
    "location" => "http://localhost/soap/server.php",
    "uri" => "http://localhost/soap"
]);
$grade = $client->getGrade(78);
echo "Grade for 78 marks: $grade";
?>`,
  lines:[[1,'Start PHP.'],[2,'Create a SOAP client (no WSDL, so we give the details ourselves).'],[3,'`location`: the URL of the server file.'],[4,'`uri`: must match the server’s uri.'],[5,'End of the options.'],[6,'Call the remote function as if it were local. PHP sends a SOAP envelope with `<marks>78</marks>` and reads the reply.'],[7,'Print the result.','Grade for 78 marks: B'],[8,'End PHP.']],
  output:'Grade for 78 marks: B',
  note:'Put both files in `htdocs/soap/`, enable `extension=soap` in XAMPP’s php.ini, restart Apache, then open `localhost/soap/client.php`.'}],
 tip:'With a WSDL file you would write `new SoapClient("http://…/service?wsdl")` and the client learns every operation from the menu.',
 task:'Add a second function `getStatus($marks)` that returns "Pass" or "Fail", publish it with `addFunction`, and call it from the client.'}
],
quiz:[
 ['What is the difference between a class and an object?',['They are the same','A class is a blueprint; an object is one thing built from it','An object is a blueprint','A class is a variable'],1,'`new Student()` builds an object from the Student class.'],
 ['Which keyword creates an object in PHP?',['class','create','new','make'],2,'`$s = new Student();`'],
 ['Inside a method, how do you reach the object’s own `name` property?',['$name','this.name','$this->name','self.name'],2,'`$this` refers to the current object.'],
 ['When does `__construct()` run?',['When the page closes','Automatically when an object is created with new','Only when called by hand','Never'],1,'The constructor fills in the new object.'],
 ['A `private` property can be used…',['everywhere','only inside its own class','only in child classes','only in HTML'],1,'Outside code must use methods like `getBalance()`.'],
 ['Which keyword makes `Student` inherit from `Person`?',['implements','extends','inherits','uses'],1,'`class Student extends Person`.'],
 ['In MVC, which part talks to the database?',['Model','View','Controller','Route'],0,'Model = data, View = HTML, Controller = the request logic.'],
 ['What does a WSDL file describe?',['The CSS of a page','A web service: its operations, inputs, outputs and address','A database table','A cookie'],1,'WSDL is the service’s menu, written in XML.'],
 ['SOAP messages are written in…',['JSON','XML','CSV','Python'],1,'A SOAP Envelope with a Body, all in XML.'],
 ['Which is a rule of XML but not of HTML?',['Tags can be in any case','Every tag must be closed and there is one root element','You cannot use attributes','Only predefined tags are allowed'],1,'XML is strict; you also invent your own tags.']
],
lab:{title:'Week 11 lab (Assignment-3 practice): OOP result service',steps:['Write a class `Student` with private `$name` and `$marks`, a constructor, and getters.','Add a method `grade()` that returns A/B/C/D/F using the rules from the lesson.','Create a child class `ScholarshipStudent extends Student` that overrides a method to add “(scholarship)” to the name.','Create three objects and print a small HTML table: name, marks, grade.','Make `soap/server.php` that publishes `getGrade($marks)` and `soap/client.php` that calls it for three marks values.','Commit your work to GitHub.'],note:'Follow the Assignment-3 instructions given by the instructor in class; this lab is practice for it.'}
});
})();
