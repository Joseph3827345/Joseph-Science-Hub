const biologyAnswers = {
    q1: {
        answer: "b",
        explanation: "The cell is the basic structural and functional unit of life."
    },
    q2: {
        answer: "c",
        explanation: "Mitochondria are the main sites of aerobic respiration in eukaryotic cells."
    },
    q3: {
        answer: "b",
        explanation: "Iodine solution turns blue-black when starch is present."
    },
    q4: {
        answer: "c",
        explanation: "Xylem transports water and mineral salts from the roots to other parts of the plant."
    },
    q5: {
        answer: "d",
        explanation: "Osmosis is the net movement of water through a selectively permeable membrane down a water potential gradient."
    }
};

const biologyQuiz = document.getElementById("biology-quiz");
const quizResult = document.getElementById("quiz-result");
const scoreText = document.getElementById("score-text");
const scoreMessage = document.getElementById("score-message");
const retryButton = document.getElementById("retry-quiz");

biologyQuiz.addEventListener("submit", function (event) {
    event.preventDefault();

    let score = 0;
    const total = Object.keys(biologyAnswers).length;

    for (const question in biologyAnswers) {
        const selected = biologyQuiz.querySelector(
            `input[name="${question}"]:checked`
        );

        const feedback = document.getElementById(
            `feedback${question.slice(1)}`
        );

        const correctAnswer = biologyAnswers[question].answer;
        const isCorrect = selected.value === correctAnswer;

        feedback.className = "question-feedback";

        if (isCorrect) {
            score++;
            feedback.classList.add("correct");
            feedback.textContent =
                "Correct! " + biologyAnswers[question].explanation;
        } else {
            feedback.classList.add("incorrect");
            feedback.textContent =
                "Incorrect. " + biologyAnswers[question].explanation;
        }
    }

    const percentage = Math.round((score / total) * 100);

    scoreText.textContent =
        `You scored ${score} out of ${total} (${percentage}%).`;

    if (percentage === 100) {
        scoreMessage.textContent =
            "Excellent work! You answered every question correctly.";
    } else if (percentage >= 60) {
        scoreMessage.textContent =
            "Good effort! Review any incorrect answers and keep practising.";
    } else {
        scoreMessage.textContent =
            "Keep learning! Review your Biology notes and try again.";
    }

    quizResult.hidden = false;
    quizResult.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

retryButton.addEventListener("click", function () {
    // Clear all selected answers
    biologyQuiz.reset();

    // Clear feedback for every question
    for (let i = 1; i <= 5; i++) {
        const feedback = document.getElementById(`feedback${i}`);
        feedback.textContent = "";
        feedback.className = "question-feedback";
    }

    // Clear the previous score and message
    scoreText.textContent = "";
    scoreMessage.textContent = "";

    // Hide the previous results
    quizResult.hidden = true;

    // Return to the first question
    biologyQuiz.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});