var plate = document.getElementById("plate");
var plateStuff =[];
var customerBox =document.getElementById("customers");
var money = 0;
var happy = 100;
var unlocked = 1;
if (localStorage.getItem("cookUnlocked")) {
    unlocked = Number(localStorage.getItem("cookUnlocked"));
}
var bank = 0;
var upg = { patience: 0, tips: 0, time: 0};
if (localStorage.getItem("cookBank")) {
    bank = Number(localStorage.getItem("cookBank"));
}
var stars = [0,0,0];
if(localStorage.getItem("cookStars")) {
    stars = JSON.parse(localStorage.getItem("cookStars"));
}
if (localStorage.getItem("cookUpg")) {
    upg = JSON.parse(localStorage.getItem("cookUpg"));
}
if (localStorage.getItem("cookUpg")) {
    upg = JSON.parse(localStorage.getItem("cookUpg"))
}
var moneyBox = document.getElementById("money");
var moneyBox = document.getElementById("money");
var happyBox = document.getElementById("happy");
var levels = [
    {goal: 50, time: 75, maxCust: 2, rush: 1, dishes: ["slider", "soda" ]},
    {goal: 90}
];

var level = 0;
var timeLeft = 60;
var playing = false;
var lastWon = false;
var timerBox = document.getElementById("timer");
var recipes = {
    burger: ["bun", "patty", "lettuce", "tomato", "cheese"],
    salad: ["lettuce", "tomato"],
    slider: ["bun", "patty"],
    sandwich: ["bun", "lettuce", "tomato"],
    fries: ["potato"],
    soda: ["cola", "ice"],
    smoothie: ["berry", "ice"],
    cookie: ["dough"],
    combo: ["bun", "patty", "potato", "cola"]
};
var prices = { soda: 6, salad: 8, fries: 9, slider: 10, cookie: 12, sandwich: 14, smoothie: 16, burger: 22, combo: 32 };
var ingredients = document.querySelectorAll(".ingredient");
for (var i = 0; i < ingredients.length; i++) {
    ingredients[i].addEventListener("dragstart", function(e) {
        e.dataTransfer.setData("text", e.target.dataset.name);
    });
    }

plate.addEventListener("dragover", function(e) {
    e.preventDefault();
});

plate.addEventListener("drop", function(e) {
    e.preventDefault();
    var name = e.dataTransfer.getData("text");
    if (needsStation[name]) {
        plate.innerText = "use the " + needsStation[name] + " first!";
        setTimeout(refreshPlate, 1000);
        return;
    }
    plateStuff.push(name);
    refreshPlate();
});
function newCustomer() {
    var names= levels[level].dishes;
    var dish = names[Math.floor(Math.random() * names.length)];

    var c = document.createElement("div");
    c.className = "customer pop";
    c.dataset.dish = dish;
    c.innerHTML = "I want a " + dish + "<div class='bar'><div class='barfill'></div></div>";
    c.patience = 100;
    c.addEventListener("click", function() {
        serve(c);
    });
    // lmaoo its so funny to me
    setTimeout(function() {
        c.classList.remove("pop");
    }, 400);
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

    }
}

function serve(c) {
    if (!playing) return;
    if (plateStuff.length == 0) return;

    if (plateMatches(c.dataset.dish)) {
    var earned = prices[c.dataset.dish] + Math.floor(c.patience/10) + upg.tips * 3;
    money += earned;
        moneyBox.innerText = "$" +money;
        changeHappy(2);
        floatText("+$" + earned, c);
        c.remove();
    } else {
        changeHappy(-5);
        c.classList.add("shake");
        setTimeout(function() {
            c.classList.remove("shake");
        }, 300);
        }
    
    plateStuff = [];
    plate.innerText = "drop stuff here";
    }
document.getElementById("dumpBtn").addEventListener("click", function() {
    plateStuff = [];
    plate.innerText = "drop stuff here";
});

setInterval(function() {
    if (!playing) return;
    var people = customerBox.children;
    for (var i = people.length -1; i>=0; i--) {
        var p = people[i];
        p.patience -= (1 -upg.patience * 0.2);
        p.querySelector(".barfill") .style.width = p.patience + "%";
        var bar = p.querySelector(".barfill");
        if (p.patience < 30) {
            bar.style.background = "e07a5f";
        } else if (p.patience < 60) {
            bar.style.background = "#f2cc8f";
        }
        if (p.patience <=0) {
            p.remove();
            changeHappy(-10);
        }
    }
}, 200);

function startLevel() {
    money = 0;
    moneyBox.innerText ="$0";
    happy = 100;
    happyBox.innerText = "happy: 100%";
    timeLeft = levels[level].time + upg.time * 10;
    timerBox.innerText = "time:" + timeLeft;
    document.getElementById("goal").innerText = "goal: $" + levels [level].goal;
    customerBox.innerHTML = "";
    plateStuff = [];
    plate.innerText = "drop stuff here";
    resetStations();
    applyUpgrades();
    playing = true;
    newCustomer();
}
function endLevel(failed) {
    playing = false;
    bank += money;
    saveStuff();
    var title = document.getElementById("overlayTitle");
    var btn = document.getElementById("overlayBtn");
    document.getElementById("overlay").style.display = "flex";

    if (!failed && money >= levels[level].goal) {
    lastWon = true;
        if (level < levels.length - 1) {
            title.innerText = "level done!"  + starText(got);
            btn.innerText = "continue";
            } else {
            title.innerText = "you cooked the game!"; + starText(got);
            title.innerText = "level done!" 
            btn.innerText = "play again";
        }
    } else {
        lastWon = false;
        title.innerText = "oh no, try again";
        btn.innerText = "retry";
    }
}

document.getElementById("overlayBtn").addEventListener("click", function() {
    document.getElementById("overlay").style.display = "none";
    if (lastWon) {
        if (level + 2 > unlocked && level + 2 <= levels.length) {
            unlocked = level + 2;
            localStorage.setItem("cookUnlocked", unlocked);
    }
    makeLevelButtons();
    showScreen("levelScreen");
  } else {
    startLevel(); 
  } 
});


setInterval(function() {
    if (!playing) return;
    timeLeft -= 1;
    timerBox.innerText = "time: " + timeLeft;
    if (timeLeft <= 0) endLevel(false);
}, 1000);

function showScreen(name) {
    document.getElementById("titleScreen").style.display = "none";
    document.getElementById("levelScreen").style.display = "none";
    document.getElementById("game").style.display = "none";
    document.getElementById("shopScreen").style.display = "none";
    document.getElementById(name).style.display ="block";
    
}
function makeLevelButtons() {
    var box = document.getElementById("levelBtns");
    box.innerHTML= "";
    for (var i = 0; i < levels.length; i++) {
        var b = document.createElement("button");
        b.className = "levelBtn";
        if ( i < unlocked) {
                    b.innerHTML = "level " + (i + 1) + "<br>" + starText(stars[i] || 0);
            b.dataset.num = i;
            b.addEventListener("click", function(e) {
                level = Number(e.target.dataset.num);
                showScreen("game");
                startLevel();
            });
        } else {
            b.innerText = "locked";
            b.disabled = true;
            }
            box.appendChild(b);
        }
    }
    document.getElementById("playBtn").addEventListener("click", function() {
  makeLevelButtons();
  showScreen("levelScreen");
    });

    function saveStuff() {
        localStorage.setItem("cookBank", bank);
        localStorage.setItem("cookUpg", JSON.stringify(upg));
    }

    var shopItems = [
        { key: "patience", name: "calm customers", cost: 50},
        { key: "tips", name:"better tips", cost: 60 },
        { key: "time", name: "extra time", cost: 80},
        { key: "pan2", name: "2nd pan", cost: 120, max: 1}
    ];
    var maxUpg = 3;
    
    function makeShop() {
        var box = document.getElementById("shopItems");
        box.innerHTML = "";
        document.getElementById("bankText").innerText = "coins: " + bank;

        for (var i = 0; i < shopItems.length; i++) {
            var item = shopItems[i];
            var owned = upg[item.key] || 0;
            var maxOwn = item.max || maxUpg;
            var price = item.cost * (owned + 1);
            var d = document.createElement("div");
            d.className = "shopItem";
            d.innerHTML = item.name + " ( " + owned + "/" + maxOwn + ")<br>"

            var b = document.createElement("button");
            if (owned >= maxOwn) {
                b.innerText = "maxed";
                b.disabled = true;
            } else {
                b.innerText = "buy $" + price;
                b.dataset.key = item.key;
                b.dataset.price = price;
                b.addEventListener("click", buyIt);
            }
            d.appendChild(b);
            box.appendChild(d);
        }
    }
     function buyIt (e) {
        var price = Number(e.target.dataset.price);
        if (bank < price) {
            alert("not enough coins!");
            return;
        }
        bank -= price;
        upg[e.target.dataset.key] = (upg[e.target.dataset.key] || 0) + 1;
        saveStuff();
        makeShop();
     }       
     document.getElementById("shopBtn").addEventListener("click", function() {
  makeShop();
  showScreen("shopScreen");
     });

     document.getElementById("shopBackBtn").addEventListener("click", function(){
        showScreen("levelScreen");
     });
     var needsStation = {
        patty: "pan",
        tomato: "board",
        lettuce: "board"
     };
     var cookTimes = { pan: 3000, board: 2000};
     var stations = document.querySelectorAll(".station");

     for (var i = 0; i < stations.length; i++) {
        stations[i].addEventListener("dragover",function(e) {
            e.preventDefault();
        });
        stations[i].addEventListener("drop", function(e) {
            e.preventDefault();
            useStation(e.currentTarget, e.dataTransfer.getData("text"));
        });
        stations[i].addEventListener("click", function(e) {
            takeFood(e.currentTarget);
        });
     }
     function refreshPlate() {
        if (plateStuff.length == 0) {
            plate.innerText = "drop stuff here";
        } else {
            plate.innerText = plateStuff.join(", ");
        }
     }

     function useStation(st,name) {
        if (!playing) return;
        if (needsStation[name] != st.dataset.station) {
            console.log("wrong station");
            return;
        }
        if (st.dataset.state == "cooking" || st.dataset.state == "ready") return;

        st.dataset.state = "cooking";
        st.dataset.food = name;
        st.innerText = name + "...";
        setTimeout(function() {
            if (st.dataset.state != "cooking") return;
            st.dataset.state = "ready";
            st.innerText = name + " is ready! (click)";
        }, cookTimes[st.dataset.station]);
        }

        function takeFood(st) {
            if (!playing) return;
            if(st.dataset.state !="ready")return;
                plateStuff.push(st.dataset.food);
                refreshPlate();
                st.dataset.state = "";
                st.innerText = st.dataset.label;
        }

        function resetStations() {
            for (var i = 0; i < stations.length; i++) {
                stations[i].dataset.state = "";
                stations[i].innerText = stations[i].dataset.label;
            }
        }

        function floatText(txt, el) {
            var f = document.createElement("div");
            f.className= "floaty";
            f.innerText = txt;
            var r = el.getBoundingClientRect();
            f.style.left = (r.left + 20) + "px";
            f.style.top = (r.top + window.scrollY) + "px";
        document.body.appendChild(f);
        setTimeout(function() {
            f.remove();
        }, 1000);
        }
        function starText(n) {
            var s = "";
            for (var i =0; i <3; i++) {
                if (i < n) {
                    s+= "*";
                }else {
                    s += "*";
                }
            }
            return s;
        }
        function applyUpgrades() {
            if (upg.pan2) {
                document.getElementById("pan2").style.display = "flex";
            } else {
                document.getElementById("pan2").style.display = "none";
            }
        }









     showScreen("titleScreen");
    