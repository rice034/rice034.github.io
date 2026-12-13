import * as utils from "/utils.js";
import { minContentHeight } from "/template.js";
var root = getComputedStyle(document.documentElement);

var msgs = [
    "Would you stop eating all these cookies?", "The fortune you seek is in another cookie.", "Confucius says: no.",
    "Love is in the air", "Outlook not so good", "Buy a trench coat", "An old acquaintance will re-enter your life.",
    "This is not real Chinese food y'know", "Give your parents a call.", "Your hard work may or may not pay off.",
    "Your problems will solve themselves with a bit of luck.", "Printer low on ink", "Just keep working hard, and you will pay taxes.",
    "Dream on! Back to bed you go.", "Just remember, it could be worse.", "Trust me, you will be miserable with or without your 'dream' job.",
    "Take a hike, get some sunshine, drink water.", "Fuck you. No fortune for you.", "The solution to your troubles is a billion dollars.", 
    "Don't worry, be happy.", "Injury lawsuits? Call 1-800-5553LAW(529)!", "I'd think twice if I were you.", "Chicken butt",
    "If you love your job, you still have to pay tax.", "Hell nah", "YEEEHAWWW!!", "Third time's a charm", "Comparison is the thief of joy.",
    "Be grateful; nothing is granted.", "Confucius says a slur.", "Confucius says this message is left blank as an exercise to the reader.", "Don't overwater your plants.",
    "The county town of Kent, England is Maidstone.", "The creator of '.gif' file format has declared that it is pronounced as 'gif' and not 'gif'.",
    "Have a little faith in yourself for fuck's sake", "Just move on", "It's whatever", "Do not eat this paper", 
    "Money will never be a concern to you. A lack of money, however...", "Do not rely on a snack for personal advice", 
    "The answer is down the hallway to the left", "Check your pockets", "Ask your mum", "It is more joyous to give than to take.",
    "Confucius says: fuck you", "Confucius says: AAAAAAAAAAARGH", "Confucius says maybe give it a go",
    "Ignorance is bliss. Really.", "Don't cross the bridge until you come to it.",
    "If your problems can be fixed by money, they are not problems.", "Still, could be worse.", "Good things come to those who wait.",
    "Who the hell actually likes eating these things??", "Don't fret for nothing is certain. Besides death and taxes.",
    "Before taking a shit, remember to check if there is toilet paper.", "Never gonna give you up, never gonna let you down.",
    "Young man, there's no need to feel down.", "Before you leave, check if you have everything on you.", "Mind the gap.",
    "Insanity is doing the same thing over and over again and expecting different results.",
    "Banjul, the capital city of the Gambia was called Bathurst up till 1973."
];

var isFirstCookie = true;
var inProgress = false;

window.next = function(){
    if(inProgress){return;}
    inProgress = true;
    var txt = document.getElementById("txt");
    var txt2 = document.getElementById("txt2");
    var gif = document.getElementById("gif");
    txt.innerHTML = "";
    txt.style.color = "black";
    txt2.innerHTML = "";
    if(utils.randInt(1,80)==4 && !isFirstCookie){
        //Chocolate chip cookie
        gif.src = "/imgs/gallery/chocolateChipCookie.png";
        txt2.innerHTML="No fortune cookies for you this time.<br>Here's a choco chip cookie instead.";
        inProgress = false;
        return;
    }
    isFirstCookie = false;
    gif.src = "./fortunecookie.gif";
    setTimeout(function(){
        if(utils.randInt(1,50)==4){
            gif.src = "";
            txt.innerHTML = "You ripped the bloody paper!!";
            inProgress = false;
            return;
        }else{
            gif.src = "./fortunecookie_paper.png";
            txt.innerHTML=msgs[utils.randInt(0, msgs.length-1)];
            if(txt.textContent == "Printer low on ink"){
                txt.style.color = "silver";
            }
            inProgress = false;
        }
    }, 1000);
}
