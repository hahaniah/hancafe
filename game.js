var plate = document.getElementById("plate");
var plateStuff = [];
var customerBox = document.getElementById("customers");
var money = 0;
var happy = 100;
var streak = 0;
var unlocked = 1;
if (localStorage.getItem("cookUnlocked")) {
    unlocked = Number(localStorage.getItem("cookUnlocked"));
}
var bank = 0;
var upg = { patience: 0, tips: 0, time: 0 };
if (localStorage.getItem("cookBank")) {
    bank = Number(localStorage.getItem("cookBank"));
}
var stars = [0, 0, 0];
if (localStorage.getItem("cookStars")) {
    stars = JSON.parse(localStorage.getItem("cookStars"));
}
var tutOn = false;
var tutDone = localStorage.getItem("cookTutDone");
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
    { goal: 50, time: 75, maxCust: 2, rush: 1, dishes: ["burger", "slider", "soda"] },
    { goal: 90, time: 80, maxCust: 3, rush: 1, dishes: ["burger", "slider", "soda", "salad", "fries"] },
    { goal: 150, time: 90, maxCust: 3, rush: 1.1, double: 0.2, dishes: ["burger", "slider", "soda", "salad", "fries", "sandwich", "smoothie"] },
    { goal: 220, time: 100, maxCust: 4, rush: 1.2, double: 0.3, dishes: ["burger", "slider", "soda", "salad", "fries", "sandwich", "smoothie", "cookie"] },
    { goal: 320, time: 110, maxCust: 4, rush: 1.3, double: 0.4, dishes: ["burger", "slider", "soda", "salad", "fries", "sandwich", "smoothie", "cookie", "combo"] },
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
    ingredients[i].addEventListener("dragstart", function (e) {
        e.dataTransfer.setData("text", e.currentTarget.dataset.name);
    });
}

plate.addEventListener("dragover", function (e) {
    e.preventDefault();
});

plate.addEventListener("drop", function (e) {
    e.preventDefault();
    var name = e.dataTransfer.getData("text");
    if (needsStation[name]) {
        plate.innerText = "use the " + needsStation[name] + " first!";
        setTimeout(refreshPlate, 1000);
        return;
    }
    plateStuff.push(name);
    refreshPlate();
    wobble(plate);
    playSound("drop");
});
function newCustomer() {
    var names = levels[level].dishes;
    var dish = names[Math.floor(Math.random() * names.length)];
    var order = [dish];

    if (Math.random() < (levels[level].double || 0)) {
        var dish2 = names[Math.floor(Math.random() * names.length)];
        if (dish2 != dish) order.push(dish2);
    }
    var c = document.createElement("div");
    c.className = "customer pop";
    c.order = order;
    c.got = [];

    var orderHtml = "";
    for (var i = 0; i< order.length; i++) {
               orderHtml += "<span class='dishName'>" + order[i] + "</span>";
        if (i <order.length - 1) orderHtml += " + ";
    }
    c.innerHTML = "I want: " + orderHtml + "<div class ='bar'><div class='barfill'></div></div>";



    c.patience = 100;
    if (level > 0 && Math.random() < 0.17) {
        c.vip = true;
        c.classList.add("vip");
        c.insertAdjacentHTML("afterbegin", "<b>VIP</b><br>");
        c.patience = 70;
    }
    c.addEventListener("click", function () {
        serve(c);
    });
    // lmaoo its so funny to me
    setTimeout(function () {
        c.classList.remove("pop");
    }, 400);
    customerBox.appendChild(c);
}

setInterval(function () {
    if (!playing) return;
    if (customerBox.children.length < levels[level].maxCust) {
        newCustomer();
    }
}, 4000);

function plateMatches(dish) {
    var needed = recipes[dish];
    if (needed.length != plateStuff.length) {
        return false;
    }
    for (var i = 0; i < needed.length; i++) {
        if (plateStuff.indexOf(needed[i]) == -1) {
            return false;
        }
    }
    return true;
}

function changeHappy(amount) {
    happy += amount;
    if (happy > 100) happy = 100;
    happyBox.innerText = "happy:" + happy + "%";
    if (happy <= 0 && playing) {
        happy = 0;
        endLevel(true);

    }
}

function serve(c) {
    if (!playing) return;
    if (c.leaving) return;
    if (plateStuff.length == 0) return;

    var idx = -1;
    for (var i = 0; i < c.order.length; i++) {
        if (c.got.indexOf(i) == -1 && plateMatches(c.order[i])) {
            idx = i;
            break;
        }
        }
        if (idx != -1) { 

               var earned = prices[c.order[idx]] + Math.floor(c.patience / 10) + upg.tips * 3;
        streak += 1;
        earned += Math.min(streak - 1, 5) * 2;
        showStreak();
        if (c.vip) earned = earned * 2;
        money += earned;
         playSound("coin");
        moneyBox.innerText = "$" + money;
        changeHappy(2);
        floatText("+$" + earned, c);
        if (tutOn) {
            tutOn = false;
            tutDone = "yes";
            localStorage.setItem("cookTutDone", "yes");
            showHint("nice!! keep an eye on the patience bars");
            setTimeout(function () {
                showHint("");
            }, 4000);
        }
        flyCoins(c);
        c.got.push(idx);
        c.querySelectorAll(".dishName")[idx].classList.add("done");
        if (c.got.length == c.order.length) {
            leave(c, "happy");
        } else {
            c.patience = Math.min(100, c.patience +20);
        }
    } else {
        changeHappy(-5);
        playSound("boop");
        streak = 0;
        showStreak();
        c.classList.add("shake");
        setTimeout(function () {
            c.classList.remove("shake");
        }, 300);
    }

    plateStuff = [];
    plate.innerText = "drop stuff here";
}

document.getElementById("dumpBtn").addEventListener("click", function () {
    plateStuff = [];
    plate.innerText = "drop stuff here";
});

setInterval(function () {
    if (!playing) return;
        if (Date.now() < freezeUntil) return;
    var people = customerBox.children;
    for (var i = people.length - 1; i >= 0; i--) {
        var p = people[i];
        if (p.leaving) continue;
        var vipSpeed = p.vip ? 1.5 : 1;
        p.patience -= ( 1- upg.patience * 0.2) * levels[level].rush * vipSpeed;
        p.querySelector(".barfill").style.width = p.patience + "%";
        var bar = p.querySelector(".barfill");
        if (p.patience < 30) {
            bar.style.background = "#e07a5f";
        } else if (p.patience < 60) {
            bar.style.background = "#f2cc8f";
        }
        if (p.patience <= 0) {
            leave(p, "angry");
            playSound("boop");
            changeHappy(-10);
            streak = 0;
            showStreak();
        }
    }
}, 200);

function startLevel() {
    money = 0;
    moneyBox.innerText = "$0";
    happy = 100;
    streak = 0;
    showStreak();
    happyBox.innerText = "happy: 100%";
    timeLeft = levels[level].time + upg.time * 10;
    timerBox.innerText = "time:" + timeLeft;
    document.getElementById("goal").innerText = "goal: $" + levels[level].goal;
    customerBox.innerHTML = "";
    plateStuff = [];
    plate.innerText = "drop stuff here";
    resetStations();
    applyUpgrades();
    tutOn = (level == 0 && !tutDone);
    if (tutOn) {
        showHint("read what the customer wants and drag the stuff onto the plate!");
    } else {
        showHint("");
    }
    freezeUntil = 0;
    customerBox.classList.remove("frozen");
    makeBoostBar();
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
        playSound("win");
        var got = 1;
        if (money >= levels[level].goal * 2) {
            got = 3;
        } else if (money >= levels[level].goal * 1.5) {
            got = 2;
        }
        if (got > (stars[level] || 0)) {
            stars[level] = got;
            localStorage.setItem("cookStars", JSON.stringify(stars));
        }
                if (level < levels.length - 1) {
            title.innerText = "level done! " + starText(got);
            btn.innerText = "continue";
        } else {
            title.innerText = "you beat the whole game!! " + starText(got);
            btn.innerText = "yay";
        }
    } else {
        lastWon = false;
        playSound("lose");
        title.innerText = "oh no, try again";
        btn.innerText = "retry";
    }
}
    document.getElementById("overlayBtn").addEventListener("click", function () {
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


    setInterval(function () {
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
        document.getElementById(name).style.display = "block";

    }
    function makeLevelButtons() {
        var box = document.getElementById("levelBtns");
        box.innerHTML = "";
        for (var i = 0; i < levels.length; i++) {
            var b = document.createElement("button");
            b.className = "levelBtn";
            if (i < unlocked) {
                b.innerHTML = "level " + (i + 1) + "<br>" + starText(stars[i] || 0);
                b.dataset.num = i;
                b.addEventListener("click", function (e) {
                    level = Number(e.target.dataset.num);
                    showScreen("game");
                    startLevel();
                    showStory();
                });
            } else {
                b.innerText = "locked";
                b.disabled = true;
            }
            box.appendChild(b);
        }
    }
    document.getElementById("playBtn").addEventListener("click", function () {
        makeLevelButtons();
        showScreen("levelScreen");
    });

    function saveStuff() {
        localStorage.setItem("cookBank", bank);
        localStorage.setItem("cookUpg", JSON.stringify(upg));
    }

    var shopItems = [
        { key: "patience", name: "calm customers", cost: 50 },
        { key: "tips", name: "better tips", cost: 60 },
        { key: "time", name: "extra time", cost: 80 },
        { key: "pan2", name: "2nd pan", cost: 120, max: 1 },
        { key: "fast_pan", name: "faster pan", cost: 70 },
        { key: "fast_board", name: "sharper knife", cost: 50},
        { key: "fast_fryer", name: "better fryer", cost: 70 },
        { key: "fast_blender", name: "turbo blender", cost: 60}, 
        { key: "fast_oven", name: "hotter oven", cost: 90 }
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
                b.innerText = "buy " + price + " coins";
                b.dataset.key = item.key;
                b.dataset.price = price;
                b.addEventListener("click", buyIt);
            }
            d.appendChild(b);
            box.appendChild(d);
        }
        makeBoostShop();
    }
    function buyIt(e) {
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
    
    document.getElementById("shopBtn").addEventListener("click", function () {
        makeShop();
        showScreen("shopScreen");
    });

    document.getElementById("shopBackBtn").addEventListener("click", function () {
        showScreen("levelScreen");
    });
    var needsStation = {
        patty: "pan",
        tomato: "board",
        lettuce: "board",
        potato: "fryer",
        berry: "blender",
        dough: "oven",
    };
    var cookTimes = { pan: 3000, board: 2000, fryer: 4000, blender: 2500, oven: 5000 };
    function cookTime(station) {
        var lvl = upg["fast_" + station] || 0;
        return cookTimes[station] * (1-lvl * 0.2);
    }
    var stations = document.querySelectorAll(".station");

    for (var i = 0; i < stations.length; i++) {
        stations[i].addEventListener("dragover", function (e) {
            e.preventDefault();
        });
        stations[i].addEventListener("drop", function (e) {
            e.preventDefault();
            useStation(e.currentTarget, e.dataTransfer.getData("text"));
        });
        stations[i].addEventListener("click", function (e) {
            takeFood(e.currentTarget);
        });
    }
    function refreshPlate() {
        if (plateStuff.length == 0) {
            plate.innerHTML = "drop stuff here";
            return;
        }
        var html = "";
        var extras = [];
        var hasBun = plateStuff.indexOf("bun") != -1;

        if (hasBun) html += layerImg("bun_bottom");
        for (var i = 0; i < plateStuff.length; i++) {
            var item = plateStuff[i];
            if (item == "bun") continue;
            if(layerArt[item]) {
                html += layerImg(layerArt[item]);
            } else {
                extras.push(item);
            }
        }
        if (hasBun) html += layerImg("bun_top");

        plate.innerHTML = '<div class="stack">' + html + '</div>';
        if (extras.length > 0) {
            plate.innerHTML += '<div class="extras">' + extras.join(",") + '</div>';
        }
        if (tutOn) {
            showHint("got the right stuff? click the customer to serve");
        }
    }
    function useStation(st, name) {
        if (!playing) return;
        if (needsStation[name] != st.dataset.station) {
            console.log("wrong station");
            return;
        }
        if (st.dataset.state == "cooking" || st.dataset.state == "ready") return;

        st.dataset.state = "cooking";
        st.dataset.food = name;
        st.innerText = name + "...";
        playSound("sizzle");
        if (tutOn) showHint("wait til its ready, then click the " + st.dataset.label);
        setTimeout(function () {
            if (st.dataset.state != "cooking") return;
            st.dataset.state = "ready";
            st.burnLeft = burnTime;
            st.innerText = name + " is ready! (click)";
            playSound("ding");
        }, cookTime(st.dataset.station));
    }

    function takeFood(st) {
        if (!playing) return;
        if (st.dataset.state == "burnt") {
            st.dataset.state = "";
            st.classList.remove("burnt");
            st.innerText = st.dataset.label;
            return;
        }
        if (st.dataset.state != "ready") return;
        plateStuff.push(st.dataset.food);
        refreshPlate();
        wobble(plate);
        playSound("drop");
        st.dataset.state = "";
        st.innerText = st.dataset.label;
        st.classList.remove("hot");
    }

    function resetStations() {
        for (var i = 0; i < stations.length; i++) {
            stations[i].dataset.state = "";
            stations[i].innerText = stations[i].dataset.label;
            stations[i].classList.remove("hot");
            stations[i].classList.remove("burnt");
        }
    }

    function floatText(txt, el) {
        var f = document.createElement("div");
        f.className = "floaty";
        f.innerText = txt;
        var r = el.getBoundingClientRect();
        f.style.left = (r.left + 20) + "px";
        f.style.top = (r.top + window.scrollY) + "px";
        document.body.appendChild(f);
        setTimeout(function () {
            f.remove();
        }, 1000);
    }
    function starText(n) {
        var s = "";
        for (var i = 0; i < 3; i++) {
            if (i < n) {
                s += "★";
            } else {
                s += "☆";
            }
        }
        return s;
    }
    function applyUpgrades() {
        var dishes = levels[level].dishes;
        var needed = [];

        for (var i = 0; i < dishes.length; i++) {
            var r = recipes[dishes[i]];
            for (var j = 0; j < r.length; j++) {
                if (needed.indexOf(r[j]) == -1) needed.push(r[j]);
            }
        }

        var shelfStuff = document.querySelectorAll(".ingredient");
        for (var k = 0; k < shelfStuff.length; k++) {
            if (needed.indexOf(shelfStuff[k].dataset.name) == -1) {
                shelfStuff[k].style.display = "none";
            } else {
                shelfStuff[k].style.display = "";
            }
        }

        var needStations = [];
        for (var n = 0; n < needed.length; n++) {
            if (needsStation[needed[n]]) needStations.push(needsStation[needed[n]]);
        }
        for (var m = 0; m < stations.length; m++) {
            if (needStations.indexOf(stations[m].dataset.station) == -1) {
                stations[m].style.display = "none";
            } else {
                stations[m].style.display = "flex";
            }
        }

        if (!upg.pan2) {
            document.getElementById("pan2").style.display = "none";
        }
    }
    function showHint(txt) {
        var h = document.getElementById("hint");
        h.innerText = txt;
        if (txt) {
            h.style.display = "block";
        } else {
            h.style.display = "none";
        }
    }

    document.getElementById("pauseBtn").addEventListener("click", function () {
        if (!playing) return;
        playing = false;
        document.getElementById("pauseScreen").style.display = "flex";
    });
    document.getElementById("resumeBtn").addEventListener("click", function () {
        document.getElementById("pauseScreen").style.display = "none";
        playing = true;
    });
    document.getElementById("quitBtn").addEventListener("click", function () {
        document.getElementById("pauseScreen").style.display = "none";
        makeLevelButtons();
        showScreen("levelScreen");
    });
    document.getElementById("resetBtn").addEventListener("click", function () {
        if (confirm("delete all progress, stars and coins?")) {
            localStorage.clear();
            location.reload();
        }
    });

    function firstLevel(dish) {
        for (var i = 0; i < levels.length; i++) {
            if (levels[i].dishes.indexOf(dish) != -1) return i;
        }
        return 0;
    }
    function makeBook() {
        var list = document.getElementById("bookList");
        list.innerHTML = "";
        for (var L = 0; L < levels.length; L++) {
            var dishes = levels[L].dishes;
            for (var d = 0; d < dishes.length; d++) {
                var dish = dishes[d];
                if (firstLevel(dish) != L) continue;
                var row = document.createElement("div");
                row.className = "bookRow";
                if (L < unlocked) {
                    var parts = recipes[dish];
                    var txt = "";
                    for (var j = 0; j < parts.length; j++) {
                        txt += parts[j];
                        if (needsStation[parts[j]]) {
                            txt += " (" + needsStation[parts[j]] + ")";
                        }
                        if (j < parts.length - 1) txt += "+";
                    }
                    row.innerHTML = "<b>" + dish + "</b>";
                    if (L == unlocked - 1) row.innerHTML += "<span class='newTag'>NEW</span>";
                    row.innerHTML += "<br>" + txt + " = $" + prices[dish];
                } else {
                    row.className = "bookRow locked";
                    row.innerHTML = "<b>???</b><br>unlocks at level " + (L + 1);
                               }
                list.appendChild(row);
            }
        }
    }
document.getElementById("bookBtn").addEventListener("click", function () {
    makeBook();
    document.getElementById("bookScreen").style.display = "flex";
});
document.getElementById("bookClose").addEventListener("click", function () {
    document.getElementById("bookScreen").style.display = "none";
});

function showStreak() {
    document.getElementById("streak").innerText = "streak:" + streak;
}

var chefName = "Chef Pip";
var chapters = [
    {name: "chapter 1: opening day ", says: "welcome to the cafe! our very first customers are lining up. take a deep breathe and cook your heart our!"},
    {name: "chapter 2: word gets out", says: "someone just posted about us online and the line is getting longer. new dishes on the menu today!"},
    {name: "chapter 3: lunch rush!", says: "lunch time!! these people are hungry and NOT patient. keep that streak going! "},
    {name: "chapter 4: the food critic", says: "a famous food critic just walked in today, be extra careful!"},
    {name: "chapter 5: the grand finale", says: "everyone in the town wants a meal today, u got this chef!"},
];
function showStory() {
    if (!chapters[level]) return;
    playing = false;
    document.getElementById("storyChapter").innerText = chapters[level].name;
    document.getElementById("storyText").innerText = chefName + ": " + chapters[level].says;
    document.getElementById("storyScreen").style.display = "flex";
}

document.getElementById("storyBtn").addEventListener("click", function() {
    document.getElementById("storyScreen").style.display = "none";
    playing = true;
});

var decorItems = [
    { id: "wallPink",name: "pink walls", price: 50, type: "wall", value: "#ffd6e0" },
    { id: "wallMint", name: "mint walls", price: 80, type: "wall", value: "#d8f3dc" },
    { id: "floorChecker", name: "checker floor", price: 60, type: "floor", value: "repeating-conic-gradient(#fff 0 25%, #f6c1c1 0 50%) 0 0 / 40px 40px" },
    { id: "floorWood",name: "wood floor", price: 100, type: "floor", value: "repeating-linear-gradient(90deg, #d4a373 0 38px, #bc8a5f 38px 40px)" },
    { id: "plant", name: "potted plant", price: 40, type: "thing", value: "🪴" },
    { id: "lights", name: "fairy lights", price: 120, type: "thing", value: "✨✨✨✨" },
    { id: "cat",name: "counter cat", price: 150, type: "thing", value: "🐈" }
];

var decorOwned = JSON.parse(localStorage.getItem("decorOwned") || "[]");
var decorOn = JSON.parse(localStorage.getItem("decorOn") || "{}");

function saveDecor() {
    localStorage.setItem("decorOwned", JSON.stringify(decorOwned));
    localStorage.setItem("decorOn", JSON.stringify(decorOn));
}

function findDecor(id) {
    for (var i = 0; i < decorItems.length; i++) {
        if (decorItems[i].id == id) return decorItems[i];
    }
    return null;
}
function applyDecor() {
    var wall = findDecor(decorOn.wall);
    document.body.style.background = wall? wall.value : "";

    var floor = findDecor(decorOn.floor);
    document.getElementById("kitchen").style.background = floor ? floor.value: "";

    var stuff = document.getElementById("decorStuff");
    stuff.innerHTML = "";
    decorItems.forEach(function(item) { 
        if (item.type == "thing" && decorOn[item.id]) {
            stuff.innerHTML += '<div class="deco deco-' + item.id + '">' + item.value + '</div>';
        }
    });
}
function makeDecorShop() {
    var box = document.getElementById("decorShop");
    box.innerHTML = "";

    decorItems.forEach(function(item) {
        var btn = document.createElement("button");
        var owned = decorOwned.indexOf(item.id) != -1;
        var using = decorOn[item.id] || decorOn[item.type] == item.id;

        if (!owned) btn.innerText = item.name + " - " + item.price + " coins";
        else if (using) btn.innerText = item.name + " ✓";
        else btn.innerText = item.name + " (use)";
        if (using) btn.classList.add("using");

        btn.addEventListener("click", function() {
            clickDecor(item, btn);
        });
        box.appendChild(btn);
    });
}

function clickDecor(item, btn) {
    if (decorOwned.indexOf(item.id) == -1) {
        if (bank < item.price) {
            btn.innerText = "need more coins";
            setTimeout(makeDecorShop, 1000);
            return;
        }
        bank -= item.price;
        decorOwned.push(item.id);
        document.getElementById("bankText").innerText = "coins:" + bank;
            document.getElementById("bankText").innerText = "coins: " + bank;
        saveStuff();
    }
    if (item.type == "thing") {
        decorOn[item.id] = !decorOn[item.id];
    } else {
        decorOn[item.type] = decorOn[item.type] == item.id ? null : item.id;
    }

    saveDecor();
    applyDecor();
    makeDecorShop();
}
var boostInfo = [
    { key: "freeze", name: "freeze patience", cost: 40, icon: "❄️" },
    { key: "time", name: "+15 seconds", cost: 50, icon: "⏰" },
    { key: "chef", name: "instant cook", cost: 60, icon: "🔥" }
];
var boosts = { freeze: 0, time: 0, chef: 0 };
if (localStorage.getItem("cookBoosts")) {
    boosts = JSON.parse(localStorage.getItem("cookBoosts"));
}
var freezeUntil = 0;

function saveBoosts() {
    localStorage.setItem("cookBoosts", JSON.stringify(boosts));
}

function makeBoostShop() {
    var box = document.getElementById("boostShop");
    box.innerHTML = "";
    boostInfo.forEach(function(b) {
        var btn = document.createElement("button");
        btn.innerText = b.icon + " " + b.name + " (have " + boosts[b.key] + ") - " + b.cost + " coins";
        btn.addEventListener("click", function() {
            if (bank < b.cost) {
                btn.innerText = "need more coins ";
                setTimeout(makeBoostShop, 1000);
                return;
            }
            bank -= b.cost;
            boosts[b.key]++;
            saveStuff();
            saveBoosts();
            document.getElementById("bankText").innerText = "coins: " + bank;
            makeBoostShop();
        });
        box.appendChild(btn);
    });
}

function makeBoostBar() {
    var bar = document.getElementById("boostBar");
    bar.innerHTML = "";
    boostInfo.forEach(function(b) {
        var btn = document.createElement("button");
        btn.innerText = b.icon + " x" + boosts[b.key];
        btn.title = b.name;
        if (boosts[b.key] <= 0) btn.disabled = true;
        btn.addEventListener("click", function() {
            useBoost(b.key);
        });
        bar.appendChild(btn);
    });
}

function useBoost(key) {
    if (!playing) return;
    if (boosts[key] <= 0) return;
    boosts[key]--;
    saveBoosts();

    if (key == "freeze") {
        freezeUntil = Date.now() + 5000;
        customerBox.classList.add("frozen");
        setTimeout(function() {
            customerBox.classList.remove("frozen");
        }, 5000);
    } else if (key == "time") {
        timeLeft += 15;
        timerBox.innerText = "time: " + timeLeft;
    } else if (key == "chef") {
        for (var i = 0; i < stations.length; i++) {
            if (stations[i].dataset.state == "cooking") {
                stations[i].dataset.state = "ready";
                stations[i].burnLeft = burnTime;
                stations[i].innerText = stations[i].dataset.food + " is ready! (click)";
            }
        }
    }
    makeBoostBar();
}
var audioCtx = null;
var muted = localStorage.getItem("cookMuted") == "yes";

function beep(freq, len, type, slideTo) {
    if (muted) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    var t = audioCtx.currentTime;
    var osc = audioCtx.createOscillator();
    var vol = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.linearRampToValueAtTime(slideTo, t + len);
    vol.gain.setValueAtTime(0.2, t);
    vol.gain.exponentialRampToValueAtTime(0.001, t + len);
    osc.connect(vol);
    vol.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + len);
}

function sizzle() {
    if (muted) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    var len = 0.6;
    var buf = audioCtx.createBuffer(1, audioCtx.sampleRate * len, audioCtx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    var src = audioCtx.createBufferSource();
    src.buffer = buf;
    var filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 3000;
    var vol = audioCtx.createGain();
    vol.gain.setValueAtTime(0.08, audioCtx.currentTime);
    vol.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + len);
    src.connect(filter);
    filter.connect(vol);
    vol.connect(audioCtx.destination);
    src.start();
}
function playSound(name) {
    if (name == "coin") {
        beep(900, 0.08, "square");
        setTimeout(function() { beep(1400, 0.15, "square"); }, 80);
    } else if (name == "boop") {
        beep(300, 0.3, "sawtooth", 150);
    } else if (name == "ding") {
        beep(1200, 0.4, "sine");
    } else if (name == "drop") {
        beep(500, 0.06, "triangle");
    } else if (name == "sizzle") {
        sizzle();
    } else if (name == "win") {
        beep(523, 0.15, "square");
        setTimeout(function() { beep(659, 0.15, "square"); }, 150);
        setTimeout(function() { beep(784, 0.3, "square"); }, 300);
    } else if (name == "lose") {
        beep(400, 0.25, "triangle", 300);
        setTimeout(function() { beep(300, 0.4, "triangle", 200); }, 250);
    }
}
var music = document.getElementById("music");
music.volume = 0.3;

function wobble(el) {
el.classList.remove("wobble");
void el.offsetWidth;
el.classList.add("wobble");
}
function leave(c, mood) {
    c.leaving = true;
    if (mood == "happy") {
        c.classList.add("leaveHappy");
    } else {
        c.classList.add("leaveAngry");
    }
    setTimeout(function() {
        c.remove();
    }, 500);
}

function flyCoins(from) {
    var start = from.getBoundingClientRect();
    var end = moneyBox.getBoundingClientRect();
    for (var i = 0; i < 5; i++) {
        makeCoin(start, end, i * 60);
    }
}

function makeCoin(start, end, delay) {
    var coin = document.createElement("div");
    coin.className = "flyCoin";
    coin.innerText = "🪙";
    coin.style.left = (start.left + start.width / 2 + Math.random() * 40 - 20) + "px";
    coin.style.top = (start.top + start.height / 2) + "px";
    document.body.appendChild(coin);

    setTimeout(function() {
        coin.style.left = end.left + "px";
        coin.style.top = end.top + "px";
        coin.style.opacity = "0.3";
    }, 30 + delay);

    setTimeout(function() {
        coin.remove();
        wobble(moneyBox);
    }, 700 + delay);
}

var burnTime = 6000;

setInterval(function() {
    if (!playing) return;
    for (var i = 0; i <stations.length; i++) {
        var st = stations[i];
        if (st.dataset.state != "ready") continue;

        st.burnLeft -= 200;
        if (st.burnLeft <= 2000) st.classList.add("hot");
        if (st.burnLeft <= 0) {
            st.dataset.state = "burnt";
            st.classList.remove("hot");
            st.classList.add("burnt");
            st.innerText = "burnt!! (click to toss)";
            playSound("boop");
        }
    }
}, 200);
function startMusic() {
    if (muted) return;
    music.play().catch(function() {});
}
function updateMuteBtn() {
    document.getElementById("muteBtn").innerText = muted ? "🔇" : "🔊";
}

document.getElementById("muteBtn").addEventListener("click", function() {
    muted = !muted;
    localStorage.setItem("cookMuted", muted ? "yes" : "no");
    if (muted) {
        music.pause();
    } else {
        startMusic();
    }
    updateMuteBtn();
});
document.getElementById("playBtn").addEventListener("click", startMusic);
updateMuteBtn();

var shelfArt = ["bun", "patty", "cheese", "tomato", "lettuce"];

var shelfStuff = document.querySelectorAll(".ingredient");
for(var i = 0; i < shelfStuff.length; i++) {
    var nm = shelfStuff[i].dataset.name;
    if (shelfArt.indexOf(nm) != -1) {
        shelfStuff[i].innerHTML = '<img src="art/ingredients/' + nm + '.png">' + nm;
    }
    }

var layerArt = {
    patty: "patty_cooked",
    cheese: "cheese_layer",
    tomato: "tomato_sliced",
    lettuce: "lettuce_chopped"
};

var layerHeight = {
    bun_top: 44,
    bun_bottom: 36,
    patty_cooked: 28,
    cheese_layer: 20,
    tomato_sliced: 18,
    lettuce_chopped: 24
};
function layerImg(name) {
        return '<img src="art/layers/' + name + '.png" style="height:' + layerHeight[name] + 'px">';
}

makeDecorShop();
applyDecor();

// impo, dont gota remove it
showScreen("titleScreen");
