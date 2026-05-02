/**
 * Practice question bank — replace or extend as needed.
 * category: "verbal" | "spatial" | "logic"
 */
export const QUESTIONS = [
    {
        id: 1,
        category: "verbal",
        prompt: "Which word is closest in meaning to *sparse*?",
        choices: ["crowded", "thinly scattered", "loud", "quick"],
        correctIndex: 1,
    },
    {
        id: 2,
        category: "verbal",
        prompt: "Book is to *read* as instrument is to…",
        choices: ["play", "hear", "build", "store"],
        correctIndex: 0,
    },
    {
        id: 3,
        category: "verbal",
        prompt: "Which word does **not** belong with the others?",
        choices: ["sonnet", "novel", "haiku", "triangle"],
        correctIndex: 3,
    },
    {
        id: 4,
        category: "verbal",
        prompt: "*Ephemeral* most nearly means…",
        choices: ["lasting", "fleeting", "angry", "heavy"],
        correctIndex: 1,
    },
    {
        id: 5,
        category: "spatial",
        prompt: "What comes next in the pattern: circle, square, circle, square, ___?",
        choices: ["circle", "triangle", "line", "star"],
        correctIndex: 0,
    },
    {
        id: 6,
        category: "spatial",
        prompt: "A small cube is built from 8 identical smaller cubes (2 wide, 2 deep, 2 tall). How many small cubes are there in total?",
        choices: ["4", "6", "8", "12"],
        correctIndex: 2,
    },
    {
        id: 7,
        category: "spatial",
        prompt: "If the letter **b** is reflected in a vertical mirror, which shape is closest to what you see?",
        choices: ["d", "p", "q", "b"],
        correctIndex: 0,
    },
    {
        id: 8,
        category: "spatial",
        prompt: "You fold a square piece of paper in half once, then in half again. You punch one hole through all layers at a corner. When unfolded, how many holes appear?",
        choices: ["1", "2", "4", "8"],
        correctIndex: 2,
    },
    {
        id: 9,
        category: "logic",
        prompt: "What number comes next: 3, 7, 15, 31, ___?",
        choices: ["47", "55", "63", "64"],
        correctIndex: 2,
    },
    {
        id: 10,
        category: "logic",
        prompt: "All roses in this garden are flowers. This plant is a rose in this garden. What follows?",
        choices: ["It is a flower", "It is red", "It has thorns", "It is rare"],
        correctIndex: 0,
    },
    {
        id: 11,
        category: "logic",
        prompt: "Mia is taller than Jon. Jon is taller than Ella. Who is the shortest?",
        choices: ["Mia", "Jon", "Ella", "Cannot tell"],
        correctIndex: 2,
    },
    {
        id: 12,
        category: "logic",
        prompt: "In a row of three houses, the middle house is green. The left house is not green. The right house is next to the green one. Which house must be green?",
        choices: ["Left only", "Middle only", "Right only", "Left and right"],
        correctIndex: 1,
    },
];

export const CATEGORY_LABELS = {
    verbal: "language and verbal reasoning",
    spatial: "spatial and pattern thinking",
    logic: "logic and numbers",
};
