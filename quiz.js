document.getElementById("next-button").addEventListener('click', nextButtonHandler);
const sectionElement = document.getElementById("section");

var currentSection = 0; // 0 = instructions, 1-x = sections, -1 = results
var currentQuestion = Infinity; // 1 indexed, because why not

var scores = [];
var answers = [];
var currentScore = 0;

const ratingLabels = ["Not at all", "A little", "Somewhat", "Mostly", "Very much"];

function nextButtonHandler(event){
    const button = event.target;
    if (currentSection == 0){
        button.innerHTML = "Next";
        document.getElementById("intro").hidden = true;
        document.getElementById("action-note").textContent = "Choose what feels most like you.";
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
    const totalQuestions = questions.reduce((total, section) => total + section.questions.length, 0);
    const answeredQuestions = answers.length;
    document.getElementById("title").textContent = section.name + " Angelfish";
    document.getElementById("question-count").textContent = (answeredQuestions + 1) + " of " + totalQuestions;
    document.getElementById("progress").max = totalQuestions;
    document.getElementById("progress").value = answeredQuestions;
    const icon = document.getElementById("angelfish-type-section");
    icon.src = section.icon;
    icon.alt = section.name + " Angelfish";
    document.getElementById("question").textContent = question;
    document.getElementById("next-button").textContent = answeredQuestions === totalQuestions - 1 ? "See my result" : "Next question";
    document.getElementById("question").focus();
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
    statusElement.innerHTML = "";
    const rating = Number(value);
    answers.push(rating);
    currentScore += rating;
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
    for (var i = 0; i < scores.length; i++){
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
    result.hidden = false;
    const maxIndices = getMaxIndices();
    // i tried to do it properly but i just want to be done at this point. Globals are just so easy...
    document.getElementById("next-button").textContent = "Take the quiz again";
    document.getElementById("action-note").textContent = "A different day, a different angelfish.";
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "Your results are in";
    const title = document.createElement("h2");
    title.tabIndex = -1;
    title.textContent = maxIndices.length > 1 ? "A little of each. Uniquely you." : "Meet your inner angelfish.";
    const list = document.createElement("div");
    list.className = "matches";
    maxIndices.forEach(element => {
        const section = questions[element];
        const item = document.createElement("article");
        item.className = "match";
        const icon = document.createElement("img");
        icon.className = "angelfish-icon";
        icon.src = section.icon;
        icon.alt = section.name + " Angelfish";
        icon.width = 216;
        icon.height = 216;
        const content = document.createElement("div");
        const name = document.createElement("h3");
        name.textContent = section.name + " Angelfish";
        const description = document.createElement("p");
        description.textContent = section.description;
        const score = document.createElement("span");
        score.className = "score";
        score.textContent = scores[element] + " / " + section.questions.length * 5 + " points";
        content.append(name, description, score);
        item.append(content, icon);
        list.appendChild(item);
    });
    result.appendChild(eyebrow);
    result.appendChild(title);
    result.appendChild(list);
    result.appendChild(createAnswerSummary());
    currentSection = -1;
    title.focus();
}

function createAnswerSummary() {
    const summary = document.createElement("section");
    summary.className = "answer-summary";
    const title = document.createElement("h2");
    title.textContent = "Your answers";
    const note = document.createElement("p");
    note.textContent = "Your ratings at a glance, grouped by personality. Each section is scored out of its total possible points.";
    summary.append(title, note);
    let answerIndex = 0;
    questions.forEach((section, index) => {
        const group = document.createElement("details");
        group.open = true;
        const heading = document.createElement("summary");
        heading.textContent = section.name + " Angelfish";
        const total = document.createElement("span");
        total.className = "score";
        total.textContent = scores[index] + " / " + section.questions.length * 5;
        heading.appendChild(total);
        const list = document.createElement("ol");
        list.className = "answer-list";
        section.questions.forEach(question => {
            const rating = answers[answerIndex++];
            const item = document.createElement("li");
            item.textContent = question;
            const answer = document.createElement("span");
            answer.className = "score";
            answer.textContent = rating + " / 5 - " + ratingLabels[rating - 1];
            item.appendChild(answer);
            list.appendChild(item);
        });
        group.append(heading, list);
        summary.appendChild(group);
    });
    return summary;
}

var questions = [
    {
        "name": "Neutral",
        "icon": "icons/neutral.png",
        "questions": [
            "I always stay calm and rarely chat while watching Zuri's streams",
            "I don't react much while watching Zuri's streams"
        ],
        "description": "Normal and watches streams quietly"
    },
    {
        "name": "Sleepy",
        "icon": "icons/sleepy.png",
        "questions": [
            "Zuri's stream makes me feel cozy and relaxed",
            "Sometimes I fall asleep during Zuri's stream"
        ],
        "description": "Gets cozy and falls asleep easily"
    },
    {
        "name": "Angry",
        "icon": "icons/angry.png",
        "questions": [
            "Sometimes I get annoyed while watching the way Zuri plays game",
            "I easily get frustrated if things happened unexpectedly"
        ],
        "description": "Gets angry easily and snaps over small things"
    },
    {
        "name": "Timid",
        "icon": "icons/timid.png",
        "questions": [
            "I get scared easily, especially to jumpscares and loud noises",
            "I'm afraid of horror streams"
        ],
        "description": "Gets scared easily from jumpscares"
    },
    {
        "name": "Weird",
        "icon": "icons/weird.png",
        "questions": [
            "I like saying strange or random things during Zuri's stream",
            "I like to see others get confused or shocked by my comments"
        ],
        "description": "Says random things for no reason",
        "altname": "Strange"
    },
    {
        "name": "Chaotic",
        "icon": "icons/chaotic.png",
        "questions": [
            "I like to trick Zuri into doing risky and silly things",
            "I enjoy causing chaos in the chat"
        ],
        "description": "Likes to cause chaos and trick Zuri"
    }
]
