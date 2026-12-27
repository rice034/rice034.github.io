import * as utils from "/utils.js";
import { minContentHeight } from "/template.js";
var root = getComputedStyle(document.documentElement);

var list = 1;
window.page_init = function(){
    utils.xhr_fetch("./imglist.txt", function(err, txt){
        if(err){return;}
        list = txt.split(/\r?\n/).filter(function(line){return line.trim()!==""});
        utils.arr_shuffle(list);
        var area = document.getElementById("contentDiv");
        for(let src of list){
            let img = document.createElement("img");
            img.src = src;
            img.onclick = function(){clickHandler(src, true)};
            img.style.cursor = clickHandler(src, false)?'var(--cursor-pointer)':'var(--cursor-default)';
            img.onload = function(){
                var spanColumn = img.naturalWidth/8;
                var spanRow = img.naturalHeight/8; 
                if(img.src.slice(-4).toLowerCase()!=".gif"&&(spanColumn>12||spanRow>12)){
                    console.log('x');
                    spanColumn *= .5;
                    spanRow *= .5;
                }
                if(spanColumn>12||spanRow>12){
                    var max = Math.max(spanColumn, spanRow);
                    spanColumn=spanColumn/max*12;
                    spanRow=spanRow/max*12;
                }
                img.style.gridColumn = "span "+Math.max(1,Math.round(spanColumn));
                img.style.gridRow = "span "+ Math.max(1,Math.round(spanRow));
                area.appendChild(img);
            }
        }
        //document.getElementById("headerDiv").parentElement.style.background = 'linear-gradient(to bottom, var(--accent-bg1), var(--colour-white))';
    });
}

window.clickHandler = function(src, enabled){ // return: only works if enabled=false
    switch(src){
        case "/imgs/badges/github.png": 
            if(!enabled){return true;}
            window.open("https://github.com/rice034/", '_blank').focus();
            break;
            case "/imgs/badges/blackjack.gif": 
            if(!enabled){return true;}
            window.location.href = "/fidgets/blackjack.html";
            break;
        case "/imgs/badges/bs.gif": 
            if(!enabled){return true;}
            window.location.href = "/";
            break;
        case "/imgs/gallery/rick.gif": 
            if(!enabled){return true;}
            window.open("https://www.youtube.com/watch?v=dQw4w9WgXcQ", '_blank').focus();
            break;
        case "imgs/gallery/fortunecookie.png": case "imgs/gallery/fortunecookie.gif": 
            if(!enabled){return true;}
            window.location.href = "/fidgets/fortunecookie.html";
            break;    
    }
    return false;
}