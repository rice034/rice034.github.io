import * as utils from "/utils.js";
import { minContentHeight } from "/template.js";
var root = getComputedStyle(document.documentElement);

window.page_init = function(){
    controlPanel = document.getElementById("controlPanel");
    tick();
    setInterval(tick, 1000); //updates per 1000ms i.e. 1s
}

window.page_resize = function(){

}

var controlPanel;
window.addEventListener('scroll', function(){
    controlPanel.style.top = "calc(.5em + " + window.scrollY + "px)";
});


function tick(){
    
}
