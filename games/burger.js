import * as utils from "/utils.js";
import { getContentHeight, minContentHeight} from "/template.js";
var root = getComputedStyle(document.documentElement);

/* GUI related */

var g;
var bi;
var imgsToLoad = [];
var itms = [];
var htmlLoaded = false;
var hintBuffer = 0;
var tool = "drag";
window.page_init = function(){
    utils.xhr_fetch("/imglist.txt", function(err, txt){
        if(err){return;}
        var list = txt.split(/\r?\n/).filter(function(line){return line.trim()!==""});
        for(let src of list){
            if(src.split("/").includes("burgersim")){
                utils.loadImg(src);
            }
        }
        for(var i=0; i<imgsToLoad.length; i++){
            utils.loadImg(imgsToLoad[i]);
        }
        htmlLoaded = true;
    });
    document.querySelectorAll("#pantry li").forEach(function(item){
        item.addEventListener("click", function(){
            getFromPantry(item.textContent);
        });
    });
    bi = document.getElementById("mainCanvas");
    setTool("grab");
    g = utils.imgGetGraphics(bi);
    setInterval(tick, 100);
    document.querySelectorAll("li, button").forEach(function(btn){
        btn.addEventListener("click", function(){
            if(btn.textContent){clickHandler(btn.textContent);}
            else{clickHandler(btn.id);}
        });
    });
    bi.addEventListener("mousedown", function(event){
        var rect = bi.getBoundingClientRect();
        var x = Math.floor((event.clientX-rect.left)*bi.width/rect.width);
        var y = Math.floor((event.clientY-rect.top)*bi.height/rect.height);
        x = Math.min(Math.max(0,x),Math.floor(bi.width)-1);
        y = Math.min(Math.max(0,y),Math.floor(bi.height)-1);
        canvasHandler("click_"+(event.button===0?"left":"right"), x, y); //middle click is right click too
    });
    document.getElementById("wrapperDiv").addEventListener("contextmenu", function(event){event.preventDefault();});
    bi.addEventListener("mousemove", function(event){
        var rect = bi.getBoundingClientRect();
        var x = Math.floor((event.clientX-rect.left)*bi.width/rect.width);
        var y = Math.floor((event.clientY-rect.top)*bi.height/rect.height);
        x = Math.min(Math.max(0,x),Math.floor(bi.width)-1);
        y = Math.min(Math.max(0,y),Math.floor(bi.height)-1);
        canvasHandler("move", x, y);
    });
    bi.addEventListener("mouseleave", function(event){document.getElementById("hintLbl").innerHTML = "Pointing at:<br>(none)";});
    bi.addEventListener("mouseup", function(event){
        var rect = bi.getBoundingClientRect();
        var x = Math.floor((event.clientX-rect.left)*bi.width/rect.width);
        var y = Math.floor((event.clientY-rect.top)*bi.height/rect.height);
        x = Math.min(Math.max(0,x),Math.floor(bi.width)-1);
        y = Math.min(Math.max(0,y),Math.floor(bi.height)-1);
        canvasHandler("release", x, y);
    });
    g = utils.imgGetGraphics(bi);
}

window.page_resize = function(){
    var wrapperDiv = document.getElementById("wrapperDiv");
    wrapperDiv.style.height="1px";
    wrapperDiv.style.height="calc("+document.getElementById("pageContent").scrollHeight+"px - 4em)";
    mainCanvas.width = 800;
    mainCanvas.height = 800*mainCanvas.getBoundingClientRect().height/mainCanvas.getBoundingClientRect().width;
    document.getElementById("info_bottom").style.height = 30/mainCanvas.height*mainCanvas.getBoundingClientRect().height+"px";
    bi = document.getElementById("mainCanvas");
    g = utils.imgGetGraphics(bi);
    refresh();
}

window.clickHandler = function(str){
    str=str.toLowerCase();
    console.log("'"+str+"' clicked");
    switch(str){
        case "bin": if(confirm("This will clear everything you have on the counter, not including the built sandwich. Proceed?")){itms=[];} break;
        case "brioche": case "potato bun": case "ciabatta":
        case "white bread slice": case "pretzel bun": case "pineapple bun":
            itms.push(new Ingredient(str, "/imgs/gallery/burgersim/"+str.replaceAll(" ","")+".png"));
            itms[itms.length-1].setPos(-1, -1);
            break;
    }
}
window.canvasHandler = function(type,x,y){
    if(type=="move"){
        if(hintBuffer>0){return;}
        var biHeight = bi.height;
        for(var i=itms.length-1; i>=0; i--){
            var itm = itms[i];
            if(itm.selected(x, y)){
                document.getElementById("hintLbl").innerHTML = "Pointing at:<br>" + itm.id.toUpperCase();
                hintBuffer = 1;
                return;
            }
        };
        document.getElementById("hintLbl").innerHTML = "Pointing at:<br>(none)";
        return;
    }
    if(type=="click_left"&&tool=="grab"){
        bi.style.cursor = "grabbing";
    }
    if(type=="release"&&tool=="grab"){
        bi.style.cursor = "grab";
    }
    console.log("mouse "+type+" ("+x+","+y+")");
}

function setTool(str){
    tool = str;
    bi.style.cursor = "url('/imgs/gallery/"+str+".png'), "+str+"";
}

var loaded = false;
function refresh(){
    if(!loaded){
        if(!htmlLoaded||utils.imgsLoaded()<imgsToLoad.length){
            return;
        }else{
            loaded=true;
            document.getElementById("wrapperDiv").style.display = "";
            document.getElementById("loadingLbl").style.display = "none";
            page_resize();
        }
    }
    utils.clear(g);
    utils.setDrawingColour(g, '#963');
    utils.fillRect(g, 0, bi.height-30, bi.width, 30);
    utils.setDrawingColour(g, 'saddlebrown');
    utils.drawRect(g, 0, bi.height-30, bi.width, 30);
    var plateImg = utils.getImg("/imgs/gallery/burgersim/plate.png");
    utils.drawImg(g, plateImg, {x:1,y:bi.height-60}, 180, null);
    itms.forEach(function(itm){
        itm.drawImg(g);
    });
}

function tick(){
    if(hintBuffer>0){hintBuffer--;}
    refresh();
}

function getFromPantry(str){
    str=str.trim().replaceAll(" ","");
}

class Ingredient{
    constructor(id, img){
        this.id = id;
        this.img = utils.getImg(img);
        this.tags = [];
        this.x = -1000;
        this.y = -1000;
    }
    drawImg(g){
        if(this.x==undefined||this.y==undefined){return;}
        utils.drawImg(g, this.img, {
            x:this.x>=0?this.x:(g.canvas.width+this.x-this.img.width),
            y:this.y>=0?this.y:(g.canvas.height+this.y-this.img.height)}
        );
    }
    selected(x, y){
        var itmX = this.x>=0?this.x:this.x+800-this.img.width;
        var itmY = this.y>=0?this.y:this.y+bi.height-this.img.height;
        return (x>=itmX&&y>=itmY&&x<=itmX+this.img.width&&y<=itmY+this.img.height);
    }
    setPos(x, y){
        this.x = x;
        this.y = y;
    }
    setTag(arg, val){
        for(var i=0; i<this.tags.length; i++){
            if(tags[i].arg==arg){
                tags[i].val=val;
                return;
            }
        }
        this.tags.push({arg:arg, val:val});
    }
    getTag(arg){
        for(var i=0; i<this.tags.length; i++){
            if(tags[i].arg==arg){
                return tags[i].val;
            }
        }
        return null;
    }
}

class Burger{
    constructor(arr){
        this.ingredients = [];
        for(var i of arr){
            this.ingredients.push(i);
        }
    }
    pop(){this.ingredients.pop();}
}