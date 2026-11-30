var plate = document.getElementById("plate");
var plateStuff =[];
var customerBox =document.getElementById("customers");
var money = 0;
var happy = 100;
var moneyBox = document.getElementById("money");
var happyBox = document.getElementById("happy");
var levels = [
    {goal: 100, time: 60},
    {goal: 200, time: 60},
    {goal: 350, time: 75},
];

var level = 0;
var timeLeft = 60;
var playing = true;
var lastWon = false;
vartimerBox = document.getElementById("timer");
var recipes = {
    burger: ["bun", "patty", "lettuce", "tomato", "cheese"],
    salad: ["lettuce", "tomato"]
}
var ingredients = document.querySelectorAll(".ingredient");
for (var i = 0; i < ingredients.length; i++) {
    ingredients[i].addEventListener("dragstart", function(e) {
        e.dataTransfer.setData("text", e.target.dataset.name);
    });
    }

plate.addEventListener("dragover", function(e) {
    e.preventDefault();
    var name = e.dataTransfer.getData("text");
    plateStuff.push(name);
    plate.innerText = plateStuff.join(",");
    console.log(plateStuff);
});
function newCustomer() {
    var names= Object.keys(recipes);
    var dish = names[Math.floor(Math.random() * names.length)];

    var c = document.createElement("dive");
    c.className = "customer";
    c.dataset.dish = dish;
    c.innerHTML = "I want a " + dish + "div class='bar'><div class='barfill'></div></div>";
    c.patience = 100;
    c.addEventListener("click", function() {
        ServiceWorker(c);
    });
    // lmaoo its so funny to me
    customerBox.appendChild(c);
}

setInterval(function() {
    if (!playing) return;
    if (customerBox.children.length < 3) {
        newCustomer();
    }
}, 4000);

function plateMatches(dish) {
    var needed = recipes[dish];
    if (needed.length != plateStuff.length) {
        return false;
    }
    for (var i = 0; i < needed.length; i++) {
        if ( plateStuff.indexOf(needed[i]) == -1) {
            return false;
        }
    }
    return true;
}

function changeHappy(amount) {
    happy += amount;
    if (happy > 100) happy = 100;
    happyBox.innerText = "happy:" + happy + "%";
    if ( happy <= 0 && playing) {
        happy = 0;
        endLevel(true);
        alert ("everyone left :(");
        location.reload();
    }
}

function serve(c) {
    if (!playing) return;
    if (plateStuff.length == 0) return;

    if (plateMatches(c.dataset.dish)) {
        money += 10 + Math.floor(c.patience /10);
        moneyBox.innerText = "$" +money;
        changeHappy(2);
        c.remove();
    } else {
        changeHappy(-5);
    }
    plateStuff = [];
    plate.innerText = "drop stuff here";
}

setInterval(function() {
    if (!playing) return;
    var people = customerBox.children;
    for (var i = people.length -1; i>0; i--) {
        var p = people[i];
        p.patience -= 1;
        p.querySelector(".barfill") .style.width = p.patience + "%";
        if (p.patience <= 0) {
            p.remove();
            changeHappy(-10);
        }
    }
}, 200);

function startLevel() {
    money = 0;
    moneyBox.innerText ="$0";
    happy = 100;
    happy.Box.innerText = "happy: 100%";
    timeLeft = levels[level].time;
    timerBox.innerText = "time:" + timeLeft;
    document.getElementById("goal").innerText = "goal: $" + levels [level].goal;
    customerBox.innerHTML = "";
    plateStuff = [];
    plate.innerText = "drop stuff here";
    playing = "true";
    newCustomer();
}
function endLevel(failed) {
    playing = false;
    var title = document.getElementById("overlayTitle");
    var btn = document.getElementById("overlayBtn");
    document.getElementById("overlay").style.display = "flex";

    if (!failed && money >= levels [level].goal) {
        lastWon = true;
        if ( level < levels.length -1) {
            title.innerText = "level done!";
            btn.innerText= "you cooked the game!";
            btn.innerText= "play again";
        }
    } else {
        lastWon = false;
        title.innerText = "oh no, try again";
        btn.innerText = "retry":
    }
}
document.getElementById("overlayBtn").addEventListener("click", function(){
    document.getElementById("overlay").style.display = "none";
    if (lastWon) {
        level ++;
        if (level >= levels.length) level = 0;
    }
    startLevel();
});

setInterval(function() {
    if (!playing) return;
    timeLeft -= 1;
    timerBox.innerText = "time: " + timeLeft;
    if (timeLeft <= 0) endLevel(false);
}, 1000);

startLevel();
