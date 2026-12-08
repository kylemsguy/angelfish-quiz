document.getElementById("next-button").addEventListener('click', nextButtonHandler);
const sectionElement = document.getElementById("section");

var currentSection = 0; // 0 = instructions, 1-x = sections, -1 = results
var currentQuestion = Infinity; // 1 indexed, because why not

var scores = [];
var currentScore = 0;

var numSections = NaN;
var numQuestions = NaN;

function nextButtonHandler(event){
    const button = event.target;
    if (currentSection == 0){
        button.innerHTML = "Next";
        sectionElement.hidden = false;
    } else if (currentSection == -1){
        // Reset the game
        // i am lazy and it's almost 4am
        window.location.reload();
        return;
    }
    advanceQuestion();
}

function loadQuestion(){
    const section = questions[currentSection - 1];
    const question = section.questions[currentQuestion - 1];
    document.getElementById("title").innerHTML = "Question " + currentQuestion + " (" + section.name + ")";
    document.getElementById("question").innerHTML = question;
}

function advanceQuestion(){
    if (currentSection == 0){
        currentSection = 1;
        currentQuestion = 1;
        const checkedRadio = document.querySelector('#rating input[name="rating"]:checked');
        if (checkedRadio) {
            checkedRadio.checked = false;
        }
        loadQuestion();
        return;
    }
    const value = document.querySelector('#rating input[name="rating"]:checked')?.value;
    const statusElement = document.getElementById("status");
    if (!value) {
        statusElement.innerHTML = "Please select a rating first.";
        return;
    }
    console.log('Current section:', currentSection);
    console.log('Current question:', currentQuestion);
    console.log('Selected rating:', value);
    currentScore += parseInt(value);
    currentQuestion++;
    if (currentQuestion > questions[currentSection-1].questions.length){
        scores.push(currentScore);
        currentScore = 0;
        currentQuestion = 1;
        currentSection += 1;
    }
    if (currentSection > questions.length){
        showResult();
        return;
    }
    const checkedRadio = document.querySelector('#rating input[name="rating"]:checked');
    if (checkedRadio) {
        checkedRadio.checked = false;
    }
    loadQuestion();
}

function getMaxIndices() {
    // using a global rather than a param since i'm lazy
    var maxIndices = [];
    var maxValue = 0; // scores can never be smaller than <num_of_questions>
    // ignore 0, since that's always 0 (and is not a question)
    for (var i = 1; i < scores.length; i++){
        if (scores[i] > maxValue){
            maxIndices = [i];
            maxValue = scores[i];
        } else if (scores[i] == maxValue) {
            maxIndices.push(i);
        }
    }
    return maxIndices;
}

function showResult(){
    document.getElementById("status").hidden = true;
    document.getElementById("section").hidden = true;
    const result = document.getElementById("result");
    const maxIndices = getMaxIndices();
    // i tried to do it properly but i just want to be done at this point. Globals are just so easy...
    document.getElementById("next-button").innerHTML = "Restart";
    const title = document.createElement("h1");
    title.innerHTML = "Your Result"
    const list = document.createElement("ul");
    maxIndices.forEach(element => {
        console.log("You are an", questions[element]['name'], "Angelfish"); // support altname soon:tm:
        const item = document.createElement("li");
        item.innerHTML = questions[element]['name'] + " Angelfish (" + scores[element] + ")";
        list.appendChild(item);
    });
    result.appendChild(title);
    result.appendChild(list);
    currentSection = -1;
}

var questions = [
    {
        "name": "Neutral",
        "icon": "neutral.png",
        "questions": [
            "I always stay calm and rarely chat while watching Zuri's streams",
            "I don't react much while watching Zuri's streams"
        ],
        "description": "Normal and watches streams quietly"
    },
    {
        "name": "Sleepy",
        "icon": "sleepy.png",
        "questions": [
            "Zuri's stream makes me feel cozy and relaxed",
            "Sometimes I fall asleep during Zuri's stream"
        ],
        "description": "Gets cozy and falls asleep easily"
    },
    {
        "name": "Angry",
        "icon": "angry.png",
        "questions": [
            "Sometimes I get annoyed while watching the way Zuri plays game",
            "I easily get frustrated if things happened unexpectedly"
        ],
        "description": "Gets angry easily and snaps over small things"
    },
    {
        "name": "Timid",
        "icon": "timid.png",
        "questions": [
            "I get scared easily, especially to jumpscares and loud noises",
            "I'm afraid of horror streams"
        ],
        "description": "Gets scared easily from jumpscares"
    },
    {
        "name": "Weird",
        "icon": "weird.png",
        "questions": [
            "I like saying strange or random things during Zuri's stream",
            "I like to see others get confused or shocked by"
        ],
        "description": "Says random things for no reason",
        "altname": "Strange"
    },
    {
        "name": "Chaotic",
        "icon": "chaotic.png",
        "questions": [
            "I like to trick Zuri into doing risky and silly things",
            "I enjoy causing chaos in the chat"
        ],
        "description": "Likes to cause chaos and trick Zuri"
    }
]
