import * as utils from "/utils.js";
import { minContentHeight, HAS_MOUSE } from "/template.js";
var root = getComputedStyle(document.documentElement);

var star1; var star3; var uselessBtnsTxt;
var tickCounter = 0;
window.flashUselessBtnsTxt = false;
window.page_init = function(){
    star1=document.getElementById("star1");
    star3=document.getElementById("star3");
    uselessBtnsTxt=document.getElementById("uselessBtnsTxt");
    tick();
    setInterval(tick, 500); //updates per 1000ms i.e. 1s
    guestbook_refresh();
    var now = new Date();
    document.getElementById("today").innerHTML = utils.numToDay(now.getDay()) + ", " + now.getDate() 
    + "<sup>" + utils.cardinalSuffix(now.getDate()) + "</sup> " 
    + utils.numToMonth(now.getMonth()+1) + " " + (1900+now.getYear()) + ".";
    updateCursorImg();
    if(HAS_MOUSE){
        console.log("x");
        document.getElementById("browseWithComputer").hidden = true;
    }
    utils.xhr_fetch("/lastUpdated.txt", function(err, txt){
        if(err){return;}
        var datetime = new Date(txt.trim().replace(/^\uFEFF/, "")); 
        console.log(txt);
        document.getElementById("websiteLastUpdated").innerHTML = datetime.getDate() + "<sup>" + utils.cardinalSuffix(datetime.getDate()) + "</sup> " + utils.numToMonth(datetime.getMonth()+1,true) + ", " + (1900+datetime.getYear());
    });
}

window.page_resize = function(){
    
}

function tick(){
    tickCounter++;
    if(tickCounter>=25200){tick=0;}
    if(tickCounter%3==0){
        star1.innerHTML = star1.innerHTML=="✦"?"✧":"✦";
        //star2.innerHTML = star2.innerHTML=="★"?"⚝":"★";
        star3.innerHTML = star1.innerHTML;    
    }
    if(flashUselessBtnsTxt){
        uselessBtnsTxt.style.color='red';
        uselessBtnsTxt.style.fontWeight = uselessBtnsTxt.style.fontWeight==700?400:700; 
    }

}

window.updateCursorImg = function(){
    var str = root.getPropertyValue('--cursor-default').trim().split(",")[0].split("'")[1];
    document.getElementById("cursor_pic").src = str;
    str=str.substring(13, str.length-4).replaceAll("-"," ");
    str=str.charAt(0).toUpperCase() + str.slice(1);
    document.getElementById("cursor_name").textContent = str;
}


/* GUESTBOOK */

var GUESTBOOK_SHEET = "https://docs.google.com/spreadsheets/d/18VC0X7G2_rFiaWQgWLoE-3zH5gp0MBqXD7hnCRGU-Eg/gviz/tq?tqx=out:csv&gid=0";
var GUESTBOOK_ENDPOINT = "https://script.google.com/macros/s/AKfycbyGBZtBHUqeXWdZ2hpCJovOf3xNLz8b9AB-4KXjUElWwJQjvH22mu9ixgJplxwBcpyzxw/exec";
var GUESTBOOK_LOAD_LIMIT = 50;

window.guestbook_refresh = function(){
    document.getElementById("msgs").replaceChildren();
    var loadingmsg = document.createElement("h3");
    loadingmsg.textContent = "Loading guestbook...";
    document.getElementById("msgs").appendChild(loadingmsg);
    function addMsg(name, datetime_isoString, msg){
        var box = document.createElement("div");
        var nameTxt = document.createElement("h4");
        nameTxt.style="margin:0;";
        nameTxt.innerHTML = name;
        box.appendChild(nameTxt);
        var datetime = new Date(datetime_isoString);
        var datetimeTxt = document.createElement("span");
        datetimeTxt.style.color = "var(--colour-darkgrey)";
        datetimeTxt.innerHTML = "<i>" + datetime.getDate() + " " + utils.numToMonth(datetime.getMonth()+1,false).toUpperCase() + " '" + datetime.getYear()%100 + " "
        + String(datetime.getHours()).padStart(2, '0') + ":" + String(datetime.getMinutes()).padStart(2, '0') + "</i>";
        box.appendChild(datetimeTxt);
        var paragraph = document.createElement("p");
        paragraph.textContent = msg;
        paragraph.style="margin-top:0.5em; margin-bottom:0.25em;";
        box.appendChild(paragraph);
        box.style="width:100%; margin: 0.25em 0; padding:.5em; border:1px solid var(--colour-black); background:var(--colour-white)";
        document.getElementById("msgs").prepend(box);
    }
    utils.xhr_fetch(GUESTBOOK_SHEET + encodeURIComponent("SELECT * ORDER BY A DESC LIMIT "+GUESTBOOK_LOAD_LIMIT), function(err, txt){
        document.getElementById("msgs").replaceChildren();
        if(err){
            var status = document.getElementById("guestbook_status");
            status.style.color = 'red';
            console.log(err);
            status.textContent = "Cannot load guestbook! Please reload website and try again.";
        }else{
            txt.split("\n").forEach(function(line){
                var tokens = utils.parseCSVLine(line);
                if(!isNaN(new Date(tokens[0]).getTime())){
                    addMsg(tokens[1], tokens[0], tokens[2]);   
                }
            });
        }
    });
}

window.guestbook_send = function(){
    var name = document.getElementById("guestbook_name").value;
    var msg = document.getElementById("guestbook_text").value;
    if(name.trim()==""||msg.trim()==""){
        utils.alert("Both the name/alias and message fields are required.");
        return;
    }
    var status = document.getElementById("guestbook_status");
    status.style.color = 'black';
    status.textContent = "Posting...";
    var payload = {
        tab: "contact",
        fields: Object.fromEntries(new FormData(document.getElementById("guestbook_form")))
    };
    utils.xhr_fetch(GUESTBOOK_ENDPOINT, function(err, txt){
        if(err){
            status.style.color = 'red';
            status.textContent = "Not submitted - try again.";
        }else{
            var data;
            try{data=JSON.parse(txt);}
            catch(e){
                status.style.color = 'red';
                status.textContent = "Server was unable to receive message - try again.";
                return;
            }
            if(data.result==="success"){
                status.style.color = "green";
                status.textContent = "Posted!";
                guestbook_refresh();
                document.getElementById("guestbook_form").reset();
            }else{status.style.color = 'red'; status.textContent = "Something went wrong. Please try again later."}
        }
    },{
        method: "POST",
        headers:{"Content-Type":"text/plain"},
        body: JSON.stringify(payload)
    });
}