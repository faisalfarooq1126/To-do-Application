var firebaseConfig = {
  apiKey: "AIzaSyBFiUFmnNgMDGbrbmVKCyvQjlH0KtaIOTg",
  authDomain: "to-do-application-6a170.firebaseapp.com",
  databaseURL: "https://to-do-application-6a170-default-rtdb.firebaseio.com",
  projectId: "to-do-application-6a170",
  storageBucket: "to-do-application-6a170.firebasestorage.app",
  messagingSenderId: "79902198379",
  appId: "1:79902198379:web:27c4a6ccb8d92d61467f2e",
};

firebase.initializeApp(firebaseConfig);
var db = firebase.database();

var currentUser = null;


function signup() {
  var name = document.getElementById("name").value;
  var email = document.getElementById("email").value;
  var password = document.getElementById("password").value;

  if (!name || !email || !password) return alert("Please fill all fields");

  firebase.auth().createUserWithEmailAndPassword(email, password)
    .then(() => {
      localStorage.setItem("username", name);
      alert("Signup successful! Please login now.");
      window.location.href = "login.html";
    })
    .catch((error) => alert(error.message));
}

function login() {
  var email = document.getElementById("loginemail").value;
  var password = document.getElementById("loginpassword").value;

  if (!email || !password) {
    alert("Please enter both email and password");
    return;
  }

  firebase.auth().signInWithEmailAndPassword(email, password)
    .then((userCredential) => {
      var user = userCredential.user;
      localStorage.setItem("username", user.email);
      alert("Login successful!");
      window.location.href = "home.html";
    })
    .catch((error) => {
      console.error("Firebase login error:", error);
      alert(error.message);
    });
}


function signout() {
  firebase.auth().signOut()
    .then(() => {
      localStorage.clear();
      window.location.href = "login.html";
    });
}


firebase.auth().onAuthStateChanged(function (user) {
  currentUser = user;
  if (user && document.getElementById("getName")) {
    var getData = localStorage.getItem("username") || user.email;
    document.getElementById("getName").innerText = "Welcome, " + getData;
    loadTodos(user.uid);
  }
});

function addTodo() {
  if (!currentUser) return alert("Please login first!");

  var userInput = document.getElementById("todoInput");
  if (!userInput || userInput.value.trim() === "")
    return alert("Please enter a todo!");

  var todoText = userInput.value.trim();
  var newTodo = db.ref("users/" + currentUser.uid + "/todos").push();

  newTodo
    .set({ text: todoText })
    .then(() => {
      console.log("Todo added:", todoText);
      userInput.value = "";
    })
    .catch((error) => console.error("Error adding todo:", error));
}

  function loadTodos(uid) {
  var todoList = document.getElementById("list");
  if (!todoList) return;

  todoList.innerHTML = ""; 
  db.ref("users/" + uid + "/todos").off(); 


  db.ref("users/" + uid + "/todos").on("child_added", function (data) {
    var todo = data.val();
    if (todo && todo.text) {
      addTodoToDOM(todo.text, data.key);
    }
  });
}


function addTodoToDOM(todoText, todoKey) {
  var todoList = document.getElementById("list");
  if (!todoList) return;

  var li = document.createElement("li");
  li.setAttribute("data-key", todoKey);
  li.textContent = todoText;
  li.style.fontSize = "35px";
  li.style.marginBottom = "5px";

  var editBtn = document.createElement("button");
  editBtn.textContent = "Edit";
  editBtn.style.marginLeft = "10px";
  editBtn.style.backgroundColor = "black";
  editBtn.style.color = "white";
  editBtn.style.fontSize  = "15px";
  editBtn.style.borderRadius = "10px";

  editBtn.onclick = function () {
    editSingleItem(todoKey, li);
  };
  li.appendChild(editBtn);

  var delBtn = document.createElement("button");
  delBtn.textContent = "Delete";
  delBtn.style.marginLeft = "10px";
  delBtn.style.backgroundColor = "black";
  delBtn.style.color = "white";
  delBtn.style.fontSize = "15px";
  delBtn.style.borderRadius = "10px";

  delBtn.onclick = function () {
    deleteSingleItem(todoKey, li);
  };
  li.appendChild(delBtn);

  todoList.appendChild(li);
}

// edit todo item
function editSingleItem(todoKey, li) {
  var updatedValue = prompt("Enter updated value", li.childNodes[0].nodeValue);
  if (updatedValue && updatedValue.trim() !== "") {
    db.ref("users/" + currentUser.uid + "/todos/" + todoKey).update({
      text: updatedValue,
    });
    li.childNodes[0].nodeValue = updatedValue;
  }
}

// delete one todo
function deleteSingleItem(todoKey, li) {
  db.ref("users/" + currentUser.uid + "/todos/" + todoKey).remove();
  li.remove();
}

// delete all todos
function deleteAll() {
  if (!currentUser) return alert("Please login first!");
  db.ref("users/" + currentUser.uid + "/todos").remove();
  document.getElementById("list").innerHTML = "";
}
