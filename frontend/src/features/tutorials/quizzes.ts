import type { TutorialQuestion } from "./types";

const same = (text: string) => ({ km: text, en: text });

/** The quiz at the end of each tutorial, by slug. Every question is about something the steps teach. */
export const QUIZZES: Record<string, TutorialQuestion[]> = {
  html: [
    {
      question: { km: "ស្លាកមួយណាបង្កើតចំណងជើងធំ?", en: "Which tag makes a large heading?" },
      options: [same("<p>"), same("<h1>"), same("<ul>")],
      correct: 1,
      explanation: { km: "<h1> ជាចំណងជើងធំ។ <p> ជាកថាខណ្ឌ ហើយ <ul> ជាបញ្ជី។", en: "<h1> is a large heading. <p> is a paragraph and <ul> is a list." },
    },
    {
      question: { km: "ស្លាកមួយណាបង្កើតបញ្ជីមានលេខ?", en: "Which tag makes a list with numbers?" },
      options: [same("<ol>"), same("<ul>"), same("<li>")],
      correct: 0,
      explanation: { km: "<ol> ជាបញ្ជីមានលេខ។ <ul> មានចំណុច ហើយ <li> ជាធាតុមួយក្នុងបញ្ជី។", en: "<ol> has numbers. <ul> has dots, and <li> is one item of a list." },
    },
    {
      question: { km: "អាសយដ្ឋានរបស់តំណ ដាក់នៅកន្លែងណា?", en: "Where does the address of a link go?" },
      options: [
        { km: "ក្នុង <style>", en: "In <style>" },
        { km: "ចន្លោះ <a> និង </a>", en: "Between <a> and </a>" },
        { km: "ក្នុងគុណលក្ខណៈ href", en: "In the href attribute" },
      ],
      correct: 2,
      explanation: { km: "href រក្សាទុកអាសយដ្ឋាន។ អត្ថបទនៅចន្លោះ <a> និង </a> គឺជាអ្វីដែលអ្នកអានឃើញ។", en: "href holds the address. The text between <a> and </a> is what people see." },
    },
    {
      question: { km: "ច្បាប់ CSS មួយណាប្ដូរអក្សររបស់ចំណងជើងទៅជាពណ៌បៃតង?", en: "Which CSS rule makes the heading text green?" },
      options: [same("h1 { color: green; }"), same("green { h1: color; }"), same("<h1>green</h1>")],
      correct: 0,
      explanation: { km: "សរសេរស្លាកមុន រួចអ្វីដែលត្រូវប្ដូរ និងតម្លៃថ្មី។", en: "Write the tag first, then what to change and the new value." },
    },
  ],
  javascript: [
    {
      question: { km: "ពាក្យមួយណាសម្រាប់តម្លៃដែលមិនប្ដូរ?", en: "Which word is for a value that does not change?" },
      options: [same("let"), same("const"), same("return")],
      correct: 1,
      explanation: { km: "const សម្រាប់តម្លៃដែលមិនប្ដូរ ហើយ let សម្រាប់តម្លៃដែលអាចប្ដូរ។", en: "const is for a value that does not change, and let is for a value that can change." },
    },
    {
      question: {
        km: 'កូដនេះបង្ហាញអ្វី?\n\nconst score = 50;\nif (score >= 50) {\n  console.log("Passed");\n} else {\n  console.log("Try again");\n}',
        en: 'What does this code show?\n\nconst score = 50;\nif (score >= 50) {\n  console.log("Passed");\n} else {\n  console.log("Try again");\n}',
      },
      options: [same("Passed"), same("Try again"), { km: "គ្មានអ្វីទេ", en: "Nothing" }],
      correct: 0,
      explanation: { km: ">= មានន័យថា ធំជាង ឬស្មើ ដូច្នេះ 50 >= 50 ពិត។", en: ">= means greater than or equal to, so 50 >= 50 is true." },
    },
    {
      question: {
        km: 'រង្វិលជុំនេះដំណើរការប៉ុន្មានដង?\n\nfor (const city of ["Kampot", "Takeo", "Kep"]) {\n  console.log(city);\n}',
        en: 'How many times does this loop run?\n\nfor (const city of ["Kampot", "Takeo", "Kep"]) {\n  console.log(city);\n}',
      },
      options: [same("1"), same("2"), same("3")],
      correct: 2,
      explanation: { km: "រង្វិលជុំដំណើរការម្ដងសម្រាប់តម្លៃនីមួយៗ ហើយបញ្ជីមានតម្លៃ 3។", en: "The loop runs once for each value, and the list has 3 values." },
    },
    {
      question: {
        km: "toRiel(2) ផ្ដល់លទ្ធផលអ្វី?\n\nfunction toRiel(dollars) {\n  return dollars * 4000;\n}",
        en: "What does toRiel(2) give back?\n\nfunction toRiel(dollars) {\n  return dollars * 4000;\n}",
      },
      options: [same("4000"), same("8000"), same("2")],
      correct: 1,
      explanation: { km: "dollars ស្មើ 2 ដូច្នេះ 2 * 4000 ស្មើ 8000។", en: "dollars is 2, so 2 * 4000 is 8000." },
    },
  ],
  python: [
    {
      question: { km: "បន្ទាត់មួយណាបង្ហាញតម្លៃនៅក្នុង Python?", en: "Which line shows a value in Python?" },
      options: [same("console.log(total)"), same("show(total)"), same("print(total)")],
      correct: 2,
      explanation: { km: "Python ប្រើ print។ console.log ជារបស់ JavaScript។", en: "Python uses print. console.log is JavaScript." },
    },
    {
      question: { km: "Python ដឹងដោយរបៀបណាថាកូដណានៅក្នុង if?", en: "How does Python know which code is inside an if?" },
      options: [
        { km: "ដោយការចូលបន្ទាត់", en: "By the indentation" },
        { km: "ដោយសញ្ញា { }", en: "By { }" },
        { km: "ដោយពាក្យ end", en: "By the word end" },
      ],
      correct: 0,
      explanation: { km: "កូដនៅក្នុង if ចូលបន្ទាត់ដោយដកឃ្លា 4។", en: "Code inside the if starts with 4 spaces." },
    },
    {
      question: { km: "len([80, 65, 95]) ផ្ដល់លទ្ធផលអ្វី?", en: "What does len([80, 65, 95]) give back?" },
      options: [same("240"), same("3"), same("95")],
      correct: 1,
      explanation: { km: "len រាប់ចំនួនតម្លៃ។ sum បូកលេខទាំងអស់។", en: "len counts the values. sum adds them." },
    },
    {
      question: { km: "ពាក្យមួយណាបង្កើតអនុគមន៍នៅក្នុង Python?", en: "Which word makes a function in Python?" },
      options: [same("def"), same("function"), same("for")],
      correct: 0,
      explanation: { km: "def បង្កើតអនុគមន៍ ហើយ return ផ្ដល់លទ្ធផលត្រឡប់មកវិញ។", en: "def makes a function, and return gives the result back." },
    },
  ],
};
