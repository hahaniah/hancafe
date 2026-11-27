var plate = document.getElementById("plate");
var plateStuff =[];
var customerBox =document.getElementById("customers");
var money = 0;
var happy = 100;
var moneyBox = document.getElementById("money");
var happyBox = document.getElementById("happy");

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

newCustomer();

setInterval(function() {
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
    if ( happy <= 0) {
        alert ("everyone left :(");
        location.reload();
    }
}

function serve(c) {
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