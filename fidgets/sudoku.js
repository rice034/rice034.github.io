import * as utils from "/utils.js";
import { minContentHeight } from "/template.js";
var root = getComputedStyle(document.documentElement);
var selectedRow = 0; var selectedCol = 0;
var finished = false;
var puzzle = [[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]];

window.page_init = function(){
    var gridDiv = document.getElementById("grid");
    for(let i=0; i<9; i++){
        for(let j=0; j<9; j++){
            let newDiv = document.createElement("div");
            newDiv.id = "cell"+i+""+j;
            newDiv.style = "font-weight:400; border:1px solid dimgray; display:flex; justify-content:center; align-items:center; font-size:2em; background-color:white;";
            if(j==2||j==5){newDiv.style.borderRight = "3px solid black";}
            if(i==2||i==5){newDiv.style.borderBottom = "3px solid black";}
            newDiv.textContent = "";
            newDiv.addEventListener("click", function(){clickHandler(i,j);});
            gridDiv.appendChild(newDiv);
        }
    }
    window.addEventListener("keydown", function(event){if(!finished){keyHandler(event);}});
    newpuzzle();
}

window.newpuzzle = function(){
    document.getElementById("status").style.color = 'black';
    document.getElementById("status").textContent="Generating puzzle... Might take a few seconds";
    window.requestAnimationFrame(function(){
        window.requestAnimationFrame(function(){
            let diff = 58;
            switch(document.getElementById("diff").value){
                case "0": diff = 1; break;
                case "1": diff = 17; break;
                case "2": diff = 34; break;
                case "3": diff = 52; break;
                case "4": diff = 60; break;
            }
            console.log(diff);
            puzzle = getNewPuzzle(diff, 256);
            reset();
            clickHandler(selectedRow, selectedCol);
            var tmpTxt = "";
            for(let i=0; i<9; i++){
                for(let j=0; j<9; j++){
                    tmpTxt = tmpTxt + puzzle[i][j];
                }
                tmpTxt += "<br>";
            }
            document.getElementById("puzzletxt").innerHTML=tmpTxt;
            document.getElementById("status").textContent="";
        })
    });

}

function clickHandler(row, col){
    if(finished){return;}
    document.getElementById("status").textContent = "";
    col = Math.max(Math.min(8,col),0);
    row = Math.max(Math.min(8,row),0);
    selectedCol = col; selectedRow = row;
    for(let i=0; i<=8; i++){
        for(let j=0; j<=8; j++){
            if(puzzle[i][j]==0){
                /*if(i==row||j==col){
                    document.getElementById("cell"+i+""+j).style.background = "var(--bg-colour-light)";
                }else{*/
                    document.getElementById("cell"+i+""+j).style.background = "white";
                //}
            }else{
                document.getElementById("cell"+i+""+j).style.background = "repeating-linear-gradient(90deg, var(--bg-colour-light) 0px, white 3px)";;
            }
            document.getElementById("cell"+i+""+j).style.color = "black";
        }
    }
    if(puzzle[row][col]==0){
        document.getElementById("cell"+row+""+col).style.background = "var(--accent-colour1)";
    }else{
        document.getElementById("cell"+row+""+col).style.background = "repeating-linear-gradient(90deg, var(--accent-colour1) 0px, white 3px)";
    }
}

function getCellVal(row, col){
    if(isNaN(document.getElementById("cell"+row+""+col).textContent)||document.getElementById("cell"+row+""+col).textContent==0){return 0;}
    return document.getElementById("cell"+row+""+col).textContent;
}
function setCellVal(row, col, val){
    if(isNaN(val)||val==0){val="";}
    document.getElementById("cell"+row+""+col).textContent = val;
}

function keyHandler(event){
    if(selectedCol<0||selectedRow<0){return;}
    switch(event.key){
        case "Backspace": case "Delete": case "0":
            if(puzzle[selectedRow][selectedCol]!=0){return;}
            setCellVal(selectedRow, selectedCol, 0);
            clickHandler(selectedRow, selectedCol);
            break;
        case "1": case "2": case "3": case "4": case "5": case "6": case "7": case "8": case "9":
            if(puzzle[selectedRow][selectedCol]!=0){return;}    
            setCellVal(selectedRow, selectedCol, event.key);
            clickHandler(selectedRow, selectedCol);
            finish();
            break;
        case "ArrowUp": clickHandler(selectedRow-1, selectedCol); event.preventDefault(); break;
        case "ArrowDown": clickHandler(selectedRow+1, selectedCol); event.preventDefault(); break;
        case "ArrowLeft": clickHandler(selectedRow, selectedCol-1); event.preventDefault(); break;
        case "ArrowRight":clickHandler(selectedRow, selectedCol+1); event.preventDefault(); break;
    }
}

window.reset = function(){
    finished = false;
    document.getElementById("resetbtn").disabled = false;
    document.getElementById("checkbtn").disabled = false;
    for(let i=0; i<9; i++){
        for(let j=0; j<9; j++){
            setCellVal(i, j, puzzle[i][j]);
            if(puzzle[i][j]==0){
                document.getElementById("cell"+i+""+j).style.fontWeight = "400";
            }else{
                document.getElementById("cell"+i+""+j).style.fontWeight = "700";
                document.getElementById("cell"+i+""+j).style.background = "repeating-linear-gradient(90deg, var(--bg-colour-light) 0px, white 3px)";
                document.getElementById("cell"+i+""+j).style.color = "black";
            }
        }
    }
    document.getElementById("status").textContent = "";
}

function finish(){
    switch(highlightMistakes(false)){
        case 0:
            finished=true;
            for(let i=0; i<9; i++){
                for(let j=0; j<9; j++){
                    if(puzzle[i][j]==0){
                        document.getElementById("cell"+i+""+j).style.background = "white";
                        document.getElementById("cell"+i+""+j).style.color = "black";
                        document.getElementById("status").textContent = "Game completed!! Hit [New puzzle] for another game."; 
                        document.getElementById("status").style.color = "darkgreen";
                    }
                }
            }
            document.getElementById("resetbtn").disabled = true;
            document.getElementById("checkbtn").disabled = true;
            break;
        case 1:
            document.getElementById("status").textContent = "";
            break;
        case 2:
            document.getElementById("status").textContent = "";
            break;
        case 3:
            document.getElementById("status").textContent = "";
            break;
    }
}

window.highlightMistakes = function(changeColour=true){ // 0: ok, 1: has empty cells, 2: has errors, 3: both issues present
    var hasErrors = false;
    var hasZeros = false;
    function highlight(row, col){
        var cellVal = getCellVal(row, col);
        if(cellVal==0){return;}
        hasErrors = true;
        if(!changeColour){return;}
        for(let i=0; i<9; i++){
            if(getCellVal(i, col)==cellVal){document.getElementById("cell"+i+""+col).style.color = "red";}
            if(getCellVal(row, i)==cellVal){document.getElementById("cell"+row+""+i).style.color = "red";}
            if(getCellVal(Math.floor(row/3)*3+Math.floor(i/3), Math.floor(col/3)*3+i%3)==cellVal){
                document.getElementById("cell"+(Math.floor(row/3)*3+Math.floor(i/3))+""+(Math.floor(col/3)*3+i%3)).style.color = "red";
            }
        }
    }
    for(let i=0; i<9; i++){
        let rowVals = [];
        let colVals = [];
        let blockVals = [];
        for(let j=0; j<9; j++){
            if(getCellVal(i,j)==0){hasZeros = true;}
            if(rowVals.includes(getCellVal(i,j))){
                highlight(i, j);
            }else{rowVals.push(getCellVal(i,j));}
            if(colVals.includes(getCellVal(j,i))){
                highlight(j,i);
            }else{colVals.push(getCellVal(j,i));}
            if(blockVals.includes(getCellVal(Math.floor(i/3)*3+Math.floor(j/3),(i%3)*3+(j%3)))){
                highlight(Math.floor(i/3)*3+Math.floor(j/3),(i%3)*3+(j%3));
            }else{blockVals.push(getCellVal(Math.floor(i/3)*3+Math.floor(j/3),(i%3)*3+(j%3)));}
        }
    }
    document.getElementById("status").style.color = "red";
    switch(hasZeros+hasErrors*2){
        case 0: 
            document.getElementById("status").textContent = "Game completed!! Hit [New puzzle] for another game."; 
            document.getElementById("status").style.color = "darkgreen";
            break;
        case 1: document.getElementById("status").textContent = "There are still blank spots to be filled."; break;
        case 2: case 3: document.getElementById("status").textContent = "Errors are highlighted in red."; break;
    }
    return hasZeros+hasErrors*2;
}

// PUZZLE GENERATION

function getNewPuzzle(max_empties=58, max_tries=256){
    var grid = genFullBoard();
    for(var i=0; i<max_empties; i++){
        for(var j=0; j<max_tries; j++){
            let row = utils.randInt(0,8);
            let col = utils.randInt(0,8);
            if(grid[row][col]==0){continue;}
            let orig = grid[row][col];
            grid[row][col] = 0;
            if(solNum(grid)!=1){
                grid[row][col] = orig;
            }else{break;}
        }
    }
    return grid;
}

function checkGrid(grid){ //0: completed, 1: has empties, 2: invalid entries, 3: has empties and invalid entries
    var hasZeros = false;
    var hasErrors = false;
    loop1: for(let i=0; i<9; i++){
        for(let j=0; j<9; j++){
            if(grid[i][j]==0){hasZeros=true; break loop1;}
        }
    }
    loop2: for(let i=0; i<9; i++){
        let rowVals = [];
        let colVals = [];
        let blockVals = [];
        for(let j=0; j<9; j++){
            if(rowVals.includes(grid[i][j])){
                hasErrors = true;
                break loop2;
            }else{
                if(grid[i][j]!=0){rowVals.push(grid[i][j]);}
            }
            if(colVals.includes(grid[j][i])){
                hasErrors = true;
                break loop2;
            }else{
                if(grid[j][i]!=0){colVals.push(grid[j][i]);}
            }
            var checkRow = Math.floor(i/3)*3 + Math.floor(j/3);
            var checkCol = (i%3)*3 + j%3;
            if(blockVals.includes(grid[checkRow][checkCol])){
                hasErrors = true;
                break loop2;
            }else{
                if(grid[checkRow][checkCol]!=0){blockVals.push(grid[checkRow][checkCol]);}
            }
        }
    }
    return hasZeros+hasErrors*2;
}

function leastMRVPos(grid){ //returns {row, col}
    function getMRV(grid, row, col){
        if(grid[row][col]!=0){return 100000000;}
        var arr = [0];
        for(let i=0; i<9; i++){
            if(!arr.includes(grid[i][col])){arr.push(grid[i][col]);}
            if(!arr.includes(grid[row][i])){arr.push(grid[row][i]);}
            let tmpRow = Math.floor(row/3)*3 + Math.floor(i/3);
            let tmpCol = Math.floor(col/3)*3 + i%3;
            if(!arr.includes(grid[tmpRow][tmpCol])){arr.push(grid[tmpRow][tmpCol]);}
        }
        return 10-arr.length;
    }
    var result = undefined;
    var lowestMRV = 100000000;
    for(var i=0; i<9; i++){
        for(var j=0; j<9; j++){
            var mrv = getMRV(grid, i, j);
            if(lowestMRV>mrv){
                result = {row: i, col: j};
                lowestMRV = mrv;
            }
        }
    }
    return result;
}

function solNum(puzzle){ // 0 if none, 1 if unique sol, 2 else 
    var solCount = 0;
    var grid = structuredClone(puzzle);
    grid = fillUniques(grid);
    switch(checkGrid(grid)){
        case 0: return 1; // done, return grid
        case 2: case 3: return 0; // invalid board; SHOULDNT REACH HERE
        case 1: // has some empties AND is valid
            var pos = leastMRVPos(grid);
            if(pos==undefined){return 1;} //done, shouldn't reach here but just in case
                for(let i=1; i<=9; i++){
                    grid[pos.row][pos.col] = i;
                    if(cellOk(grid, pos.row, pos.col)){
                        solCount += solNum(grid);
                    }
                    if(solCount>=2){return 2;}
                } 
            break;
    }
    return solCount;
}

function firstZeroPos(grid){ // returns {row, col}
    for(var i=0; i<9; i++){
        for(var j=0; j<9; j++){
            if(grid[i][j]==0){return {row: i, col: j};}
        }
    }
    return undefined;
}

function fillUniques(puzzle){
    function uniqueRemainingVal(grid, row, col){ // returns if grid[row][col] is unfilled and has only one possible value to be filled, zero otherwise
        if(grid[row][col]!=0){return 0;}
        var arr = [0];
        for(let i=0; i<9; i++){
            if(!arr.includes(grid[i][col])){arr.push(grid[i][col]);}
            if(!arr.includes(grid[row][i])){arr.push(grid[row][i]);}
            let tmpRow = Math.floor(row/3)*3 + Math.floor(i/3);
            let tmpCol = Math.floor(col/3)*3 + i%3;
            if(!arr.includes(grid[tmpRow][tmpCol])){arr.push(grid[tmpRow][tmpCol]);}
        }
        if(arr.length==9){
            for(let i=1; i<=9; i++){
                if(!arr.includes(i)){return i;}
            }
        }
        return 0;
    }
    var grid = structuredClone(puzzle);
    if(gridFull(grid)){return grid;}
    var hasCandidateVal = true;
    while(hasCandidateVal){
        hasCandidateVal = false;
        for(let i=0; i<9; i++){
            for(let j=0; j<9; j++){
                let candidateVal = uniqueRemainingVal(grid, i, j);
                if(candidateVal!=0){
                    grid[i][j] = candidateVal;
                    hasCandidateVal = true;
                }
            }    
        }
    }
    return grid;
}

function gridFull(grid){
    for(let i=0; i<9; i++){
        for(let j=0; j<9; j++){
            if(grid[i][j]==0){return false;}
        }
    }
    return true;
}

function cellOk(grid, row, col){
    var val = grid[row][col];
    for(let i=0; i<9; i++){
        if(grid[row][i]==val && i!=col){return false;}
        if(grid[i][col]==val && i!=row){return false;}
        var checkRow = Math.floor(row/3)*3+Math.floor(i/3);
        var checkCol = Math.floor(col/3)*3+i%3;
        if((checkRow!=row||checkCol!=col)&&grid[checkRow][checkCol]==val){return false;}
    }  
    return true;
}

function genFullBoard(){
    function f1(grid, tried){
        // tried: in the format of [{cellnum, val}...]
        for(let i=0; i<81; i++){
            let row=Math.floor(i/9);
            let col=i%9;
            if(grid[row][col]!=0){continue;}
            let notOkCells = []
            for(let j=1; j<=9; j++){
                grid[row][col] = j;
                if(!cellOk(grid, row, col)){
                    notOkCells.push(j);
                }
            }
            grid[row][col] = 0;
            tried.forEach(function(x){
                if(x.cellnum==i&&!notOkCells.includes(x.val)){notOkCells.push(x.val);}
            });
            let candidates = [];
            for(let j=1; j<=9; j++){if(!notOkCells.includes(j)){candidates.push(j);}}
            if(candidates.length==0){
                if(i<=0){console.log("generation error"); return grid;}
                tried = tried.filter(function(x){return x.cellnum <= i-1});
                tried.push({cellnum:i-1, val: grid[Math.floor((i-1)/9)][(i-1)%9]});
                
                grid[Math.floor((i-1)/9)][(i-1)%9] = 0;
            }else{
                grid[row][col] = candidates[utils.randInt(0, candidates.length-1)];
            }
            break;
        }

        if(grid[8][8]==0){
            return f1(grid, tried);
        }else{
            return grid;
        }
    }
    var grid = [[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]];
    return f1(grid, []);
}