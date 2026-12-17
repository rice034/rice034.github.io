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
var burger;
var lastMouseDown = undefined;
var curMouseDown = undefined;
var mouseFrom = undefined;
var mousedown = false;

window.page_init = function(){
    burger = new Burger([]);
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
    document.querySelectorAll(".tools").forEach(function(btn){
        btn.addEventListener("click", function(){
            if(btn.id=="pop" && burger){
                if(burger.getIngredients().length==0){utils.alert("Nothing to remove!"); return;}
                burger.pop();
            }
            else{
                document.querySelectorAll(".tools").forEach(function(btn){btn.style.backgroundColor='white'});
                btn.style.backgroundColor='yellow';
                setTool(btn.id);
            }
        });
    });
    bi.addEventListener("mousedown", function(event){
        var rect = bi.getBoundingClientRect();
        var x = Math.floor((event.clientX-rect.left)*bi.width/rect.width);
        var y = Math.floor((event.clientY-rect.top)*bi.height/rect.height);
        x = Math.min(Math.max(0,x),Math.floor(bi.width)-1);
        y = Math.min(Math.max(0,y),Math.floor(bi.height)-1);
        mousedown = true;
        lastMouseDown = curMouseDown;
        curMouseDown = {x: x, y: y};
        lastMouseDown = curMouseDown;
        canvasHandler("click_"+(event.button===0?"left":"right"), x, y); //middle click is right click too
    });
    document.getElementById("wrapperDiv").addEventListener("contextmenu", function(event){event.preventDefault();});
    bi.addEventListener("mousemove", function(event){
        var rect = bi.getBoundingClientRect();
        var x = Math.floor((event.clientX-rect.left)*bi.width/rect.width);
        var y = Math.floor((event.clientY-rect.top)*bi.height/rect.height);
        x = Math.min(Math.max(0,x),Math.floor(bi.width)-1);
        y = Math.min(Math.max(0,y),Math.floor(bi.height)-1);
        lastMouseDown = curMouseDown;
        curMouseDown = {x: x, y: y};
        canvasHandler("move", x, y);
    });
    bi.addEventListener("mouseleave", function(event){mousedown = false; document.getElementById("hintLbl").innerHTML = "<b>Pointing at:</b><br>(none)";});
    bi.addEventListener("mouseup", function(event){
        var rect = bi.getBoundingClientRect();
        var x = Math.floor((event.clientX-rect.left)*bi.width/rect.width);
        var y = Math.floor((event.clientY-rect.top)*bi.height/rect.height);
        x = Math.min(Math.max(0,x),Math.floor(bi.width)-1);
        y = Math.min(Math.max(0,y),Math.floor(bi.height)-1);
        canvasHandler("release", x, y);
        mousedown = false;
    });
    g = utils.imgGetGraphics(bi);
}

window.page_resize = function(){
    var wrapperDiv = document.getElementById("wrapperDiv");
    wrapperDiv.style.height="1px";
    wrapperDiv.style.height="calc("+document.getElementById("pageContent").scrollHeight+"px - 4em)";
    mainCanvas.width = 800;
    mainCanvas.height = 800*mainCanvas.getBoundingClientRect().height/mainCanvas.getBoundingClientRect().width;
    document.getElementById("info_bottom").style.height = 40/mainCanvas.height*mainCanvas.getBoundingClientRect().height+"px";
    bi = document.getElementById("mainCanvas");
    g = utils.imgGetGraphics(bi);
    itms.forEach(function(itm){
        if(itm.y+itm.img.height>bi.height){itm.y=-1;}
    });
    refresh();
}

window.clickHandler = function(str){
    str=str.toLowerCase();
    console.log("'"+str+"' clicked");
    switch(str){
        case "bin": if(utils.confirm("This will clear everything you have on the counter, not including the built sandwich. Proceed?")){itms=[];} break;
        case "brioche": case "potato bun": case "ciabatta":
        case "white bread slice": case "pretzel bun": case "pineapple bun":
            itms.push(new Ingredient(str, "/imgs/gallery/burgersim/"+str.replaceAll(" ","")+".png"));
            itms[itms.length-1].setPos(-1-utils.randInt(0,100), -1-utils.randInt(0,30));
            break;
    }
}
window.canvasHandler = function(type,x,y){
    if(type=="move"){
        if(hintBuffer>0){return;}
        var biHeight = bi.height;
        if(mousedown){
            switch(tool){
                case "knife":
                    if(lastMouseDown){
                        utils.setDrawingColour(g, "gold");
                        utils.drawLine(g, {x:lastMouseDown.x-1, y:lastMouseDown.y-1}, {x:x-1, y:y-1},1);
                        utils.setDrawingColour(g, "orange")
                        utils.drawLine(g, lastMouseDown, {x:x, y:y},1);
                    }
                    break;
            }
        }
        for(var i=itms.length-1; i>=0; i--){
            var itm = itms[i];
            if(itm.selected(x, y)){
                document.getElementById("hintLbl").innerHTML = "<b>Pointing at:</b><br>" + itm.id.toUpperCase();
                hintBuffer = 1;
                return;
            }
        };
        document.getElementById("hintLbl").innerHTML = "<b>Pointing at:</b><br>(none)";
        return;
    }
    if(type=="release"&&tool=="grab"){
        bi.style.cursor = "var(--cursor-grab)";
        for(var i=itms.length-1; i>=0; i--){
            if(itms[i].getTag("grabbing")==true){
                itms[i].setTag("grabbing", false);
                itms[i].setPos(Math.max(180,x-itms[i].getTag("grabX")), Math.max(0,y-itms[i].getTag("grabY")));
                if(itms[i].x>800-itms[i].img.width){itms[i].x=-1;}
                if(itms[i].getRealPos().y>bi.height-itms[i].img.height){itms[i].y=-1;}
                return;
            }
        }
    }
    if(type=="click_left"){
        switch(tool){
            case "grab":
                bi.style.cursor = "var(--cursor-grabbing)";
                for(var i=itms.length-1; i>=0; i--){
                    if(itms[i].selected(x, y)){
                        itms[i].setTag("grabX", x-itms[i].getRealPos().x);
                        itms[i].setTag("grabY", y-itms[i].getRealPos().y);
                        itms[i].setTag("grabbing", true);
                        itms[i].setTag("fallingAccerlation", 0);
                        return;
                    }
                }
                break;
                case "removeItem":
                    for(var i=itms.length-1; i>=0; i--){
                        if(itms[i].selected(x, y)){
                            itms.splice(i, 1);
                            return;
                        }
                    }
                break;
                case "push":
                    for(var i=itms.length-1; i>=0; i--){
                        if(itms[i].selected(x, y)){
                            var tmp = itms.splice(i, 1)[0];
                            tmp.x = 90 - Math.max(0,tmp.img.width/2); 
                            if(burger.ingredients.length==0){
                                tmp.y = -25;
                            }else{
                                tmp.y = burger.ingredients[burger.ingredients.length-1].y - burger.ingredients[burger.ingredients.length-1].img.height*.3;
                            }
                            burger.push(tmp);
                            console.log(burger.ingredients);
                            return;
                        }
                    }
                break;
        }
    }
    console.log("mouse "+type+" ("+x+","+y+")");
}

function setTool(str){
    console.log(str);
    tool = str;
    switch(str){
        case "grab": bi.style.cursor = "var(--cursor-grab)"; return;
        case "push": bi.style.cursor = "url('/imgs/pushToStack-cursor.png'), var(--cursor-default)"; return;
        case "knife": bi.style.cursor = "url('/imgs/gallery/burgersim/knife.png'), var(--cursor-default)"; return;
    }
    bi.style.cursor = "url('/imgs/"+str+"-cursor.png'), var(--cursor-default)";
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
    utils.fillRect(g, 0, bi.height-40, bi.width, 40);
    utils.setDrawingColour(g, 'saddlebrown');
    utils.drawRect(g, 0, bi.height-40, bi.width, 40);
    var plateImg = utils.getImg("/imgs/gallery/burgersim/plate.png");
    utils.drawImg(g, plateImg, {x:1,y:bi.height-60}, 180, null);
    for(var i=15; i+15<bi.height-40; i+=25){
        utils.drawLine(g, {x:180, y:i}, {x:180, y:i+15});
    }
    itms.forEach(function(itm){
        itm.drawImg(g);
    });
    //draw burger
    if(burger && g){ 
        burger.getIngredients().forEach(function(itm){
            itm.drawImg(g);
        });
    }
}

function tick(){
    refresh();
    if(!loaded){return;}
    if(hintBuffer>0){hintBuffer--;}
    for(var i=itms.length-1; i>=0; i--){
        if(itms[i].getRealPos().y+itms[i].img.height<bi.height-30&&itms[i].y>=0){
            if(!itms[i].getTag("fallingAccerlation")){
                itms[i].setTag("fallingAccerlation", 1);
            }
            itms[i].y += itms[i].getTag("fallingAccerlation");
            itms[i].setTag("fallingAccerlation", itms[i].getTag("fallingAccerlation")+3);
            if(itms[i].getRealPos().y+itms[i].img.height>=bi.height-30){
                itms[i].y = (itms[i].y+itms[i].img.height)-bi.height;
                itms[i].y = itms[i].y>=0?-1:itms[i].y
                itms[i].setTag("fallingAccerlation", 0);
            }
        }
        if(itms[i].decay>0){itms[i].decay--;}
    }
    var i=0;
    while(i<itms.length){
        if(itms[i].decay==0){
            itms.splice(i);
        }else{i++;}
    }
}

function getFromPantry(str){
    str=str.trim().replaceAll(" ","");
}

class Ingredient{
    constructor(id, img, decay=-1){
        this.id = id;
        this.img = utils.getImg(img);
        this.tags = [];
        this.x = -1000;
        this.y = -1000;
        this.decay = decay;
    }
    drawImg(g){
        if(this.x==undefined||this.y==undefined){return;}
        if(this.getTag("grabbing")){g.globalAlpha = .5;}
        utils.drawImg(g, this.img,
            {x:this.x>=0?this.x:(g.canvas.width+this.x-this.img.width),
            y:this.y>=0?this.y:(g.canvas.height+this.y-this.img.height)}
        );
        g.globalAlpha = 1;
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
    getRealPos(){
        return {x: this.x>=0?this.x:(800+this.x-this.img.width), y: this.y>=0?this.y:(bi.height+this.y-this.img.height)};
    }
    setTag(arg, val){
        for(var i=0; i<this.tags.length; i++){
            if(this.tags[i].arg==arg){
                this.tags[i].val=val;
                return;
            }
        }
        this.tags.push({arg:arg, val:val});
    }
    getTag(arg){
        for(var i=0; i<this.tags.length; i++){
            if(this.tags[i].arg==arg){
                return this.tags[i].val;
            }
        }
        return undefined;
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
    push(itm){this.ingredients.push(itm);}
    getIngredients(){return this.ingredients;}
}