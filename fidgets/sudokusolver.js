import * as utils from "/utils.js";
import { minContentHeight } from "/template.js";
var root = getComputedStyle(document.documentElement);
var selectedRow = 0; var selectedCol = 0;
var grid = [[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]];

window.page_init = function(){
    var gridDiv = document.getElementById("grid");
    for(let i=1; i<=9; i++){
        for(let j=1; j<=9; j++){
            let newDiv = document.createElement("div");
            newDiv.id = "cell"+i+""+j;
            newDiv.style = "font-weight:400; border:1px solid dimgray; display:flex; justify-content:center; align-items:center; font-size:2em; background-color:white;";
            if(j==3||j==6){newDiv.style.borderRight = "3px solid black";}
            if(i==3||i==6){newDiv.style.borderBottom = "3px solid black";}
            newDiv.textContent = "";
            newDiv.addEventListener("click", function(){clickHandler(i,j);});
            gridDiv.appendChild(newDiv);
        }
    }
    window.addEventListener("keydown", function(event){keyHandler(event)});
    clickHandler(1,1);
}

function clickHandler(row, col){
    col = Math.max(Math.min(9,col),1);
    row = Math.max(Math.min(9,row),1);
    selectedCol = col; selectedRow = row;
    for(let i=1; i<=9; i++){
        for(let j=1; j<=9; j++){
            if(i==row||j==col){
                document.getElementById("cell"+i+""+j).style.backgroundColor = "var(--bg-colour-light)";
            }else{
                document.getElementById("cell"+i+""+j).style.backgroundColor = "white";
            }
            document.getElementById("cell"+i+""+j).style.color = "black";
        }
    }
    document.getElementById("cell"+row+""+col).style.backgroundColor = "var(--bg-colour2-tint)";
    document.getElementById("cell"+row+""+col).style.color = "white";
}

function keyHandler(event){
    if(selectedCol<1||selectedRow<1){return;}
    switch(event.key){
        case "Backspace": case "Delete": case "0":
            document.getElementById("cell"+selectedRow+""+selectedCol).textContent = "";
            break;
        case "1": case "2": case "3": case "4": case "5": case "6": case "7": case "8": case "9":
            document.getElementById("cell"+selectedRow+""+selectedCol).textContent = event.key;
            break;
        case "ArrowUp": clickHandler(selectedRow-1, selectedCol); event.preventDefault(); break;
        case "ArrowDown": clickHandler(selectedRow+1, selectedCol); event.preventDefault(); break;
        case "ArrowLeft": clickHandler(selectedRow, selectedCol-1); event.preventDefault(); break;
        case "ArrowRight":clickHandler(selectedRow, selectedCol+1); event.preventDefault(); break;
    }
}

window.reset = function(){
    grid = [[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]];
    for(let i=1; i<=9; i++){
        for(let j=1; j<=9; j++){
            document.getElementById("cell"+i+""+j).style.fontWeight = "400";
            document.getElementById("cell"+i+""+j).textContent = "";
        }
    }
}

window.solveBtn = function(){
    console.log(load());
}

function load(){ // return codes: 1 - grid full, 2 - invalid input, 0 - loaded ok
    grid = [[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]];
    var hasZero = false;
    for(let i=1; i<=9; i++){
        for(let j=1; j<=9; j++){
            let cell = document.getElementById("cell"+i+""+j);
            if(cell.textContent != ""){
                cell.style.fontWeight = "900";
                grid[i-1][j-1] = Number(cell.textContent);    
            }else{hasZero=true;}
        }
    }
    if(!hasZero){
        for(let i=1; i<=9; i++){
            for(let j=1; j<=9; j++){
                let cell = document.getElementById("cell"+i+""+j);
                cell.style.fontWeight = "400";
                grid[i-1][j-1] = Number(cell.textContent);    
            }
        }
        return 1;
    }
    for(let i=0; i<9; i++){
        if(!rowOk(i)||!colOk(i)||!blockOk(Math.floor(i/3),i%3)){
            for(let i=1; i<=9; i++){
                for(let j=1; j<=9; j++){
                    let cell = document.getElementById("cell"+i+""+j);
                    cell.style.fontWeight = "400";
                    grid[i-1][j-1] = Number(cell.textContent);    
                }
            }
            return 2;
        }
    }
    return 0;
}

function rowOk(row){
    var found = [];
    for(var i=0; i<9; i++){
        if(grid[row][i]!=0){
            if(found.includes(grid[row][i])){return false;}
            found.push(grid[row][i]);
        }
    }
    return true;
}
function colOk(col){
    var found = [];
    for(var i=0; i<9; i++){
        if(grid[i][col]!=0){
            if(found.includes(grid[i][col])){return false;}
            found.push(grid[i][col]);
        }
    }
    return true;
}
function blockOk(blockRow, blockCol){
    var found = [];
    for(var i=0; i<3; i++){
        for(var j=0; j<3; j++){
            var val = grid[blockRow*3+i][blockCol*3+j];
            if(val==0){continue;}
            if(found.includes(val)){return false;}
            found.push(val);
        }
    }
    return true;
}