import type { Tutorial } from "./types";

/** The free tutorials. They are part of the website, so they need no login and no API. */
export const TUTORIALS: Tutorial[] = [
  {
    slug: "html",
    language: "html",
    title: { km: "HTML៖ ទំព័រដំបូងរបស់អ្នក", en: "HTML: your first page" },
    summary: {
      km: "បង្កើតទំព័របណ្ដាញដែលមានចំណងជើង បញ្ជី តំណ និងពណ៌។",
      en: "Make a web page with a heading, a list, a link and colors.",
    },
    steps: [
      {
        title: { km: "ចំណងជើង និងកថាខណ្ឌ", en: "Headings and paragraphs" },
        text: {
          km: "HTML ប្រើស្លាក (tag) ដើម្បីប្រាប់កម្មវិធីរុករកថាអត្ថបទនីមួយៗជាអ្វី។\n\n<h1> ជាចំណងជើងធំ ហើយ <p> ជាកថាខណ្ឌ។ ស្លាកភាគច្រើនមានស្លាកបើក និងស្លាកបិទ ដូចជា <p> និង </p>។\n\nសាកល្បង៖ ប្ដូរឈ្មោះទៅជាឈ្មោះរបស់អ្នក ហើយចុចដំណើរការ។",
          en: "HTML uses tags to tell the browser what each piece of text is.\n\n<h1> is a large heading and <p> is a paragraph. Most tags have an opening and a closing tag, such as <p> and </p>.\n\nTry it: change the name to your own name and press Run.",
        },
        code: "<h1>សួស្ដី!</h1>\n<p>My name is Dara.</p>\n<p>I am learning HTML.</p>\n",
      },
      {
        title: { km: "បញ្ជី", en: "Lists" },
        text: {
          km: "<ul> ជាបញ្ជីមានចំណុច ហើយ <ol> ជាបញ្ជីមានលេខ។ ធាតុនីមួយៗនៅក្នុង <li>។\n\nសាកល្បង៖ បន្ថែមម្ហូបមួយទៀតទៅក្នុងបញ្ជី រួចប្ដូរ <ul> ទៅជា <ol>។",
          en: "<ul> is a list with dots and <ol> is a list with numbers. Each item goes inside <li>.\n\nTry it: add one more dish to the list, then change <ul> to <ol>.",
        },
        code: "<h2>Khmer food</h2>\n<ul>\n  <li>Amok</li>\n  <li>Lok lak</li>\n  <li>Num banh chok</li>\n</ul>\n",
      },
      {
        title: { km: "តំណ", en: "Links" },
        text: {
          km: "<a> បង្កើតតំណ។ អាសយដ្ឋានដាក់ក្នុង href ហើយអត្ថបទដែលអ្នកអានឃើញ នៅចន្លោះស្លាកបើក និងស្លាកបិទ។\n\nhref ហៅថាគុណលក្ខណៈ (attribute)។ វាផ្ដល់ព័ត៌មានបន្ថែមដល់ស្លាក។\n\nសាកល្បង៖ ប្ដូរអត្ថបទរបស់តំណ។",
          en: "<a> makes a link. The address goes in href, and the text that people see goes between the opening and closing tags.\n\nhref is called an attribute. It gives a tag more information.\n\nTry it: change the text of the link.",
        },
        code: '<p>\n  Read more about\n  <a href="https://en.wikipedia.org/wiki/Angkor_Wat">Angkor Wat</a>.\n</p>\n',
      },
      {
        title: { km: "ពណ៌ជាមួយ CSS", en: "Colors with CSS" },
        text: {
          km: "CSS កំណត់រូបរាងទំព័រ។ សរសេរវានៅក្នុង <style>។\n\nច្បាប់ CSS ប្រាប់ថាត្រូវប្ដូរស្លាកណា (h1) អ្វីត្រូវប្ដូរ (color) និងតម្លៃថ្មី (crimson)។\n\nសាកល្បង៖ ប្ដូរ crimson ទៅជា navy ឬ green។",
          en: "CSS sets how a page looks. Write it inside <style>.\n\nA CSS rule says which tag to change (h1), what to change (color) and the new value (crimson).\n\nTry it: change crimson to navy or green.",
        },
        code: "<style>\n  body { font-family: sans-serif; background: ivory; color: black; }\n  h1 { color: crimson; }\n  p { font-size: 20px; }\n</style>\n\n<h1>Phnom Penh</h1>\n<p>The capital city of Cambodia.</p>\n",
      },
    ],
  },
  {
    slug: "javascript",
    language: "javascript",
    title: { km: "JavaScript៖ មូលដ្ឋានគ្រឹះ", en: "JavaScript: the basics" },
    summary: {
      km: "រៀនអំពីអថេរ លក្ខខណ្ឌ រង្វិលជុំ និងអនុគមន៍។",
      en: "Learn variables, conditions, loops and functions.",
    },
    steps: [
      {
        title: { km: "អថេរ", en: "Variables" },
        text: {
          km: "អថេរ (variable) រក្សាទុកតម្លៃមួយក្រោមឈ្មោះមួយ។ const សម្រាប់តម្លៃដែលមិនប្ដូរ ហើយ let សម្រាប់តម្លៃដែលអាចប្ដូរ។\n\nconsole.log បង្ហាញតម្លៃនៅក្នុងលទ្ធផល។\n\nសាកល្បង៖ ប្ដូរឈ្មោះ និងអាយុ។",
          en: "A variable keeps a value under a name. Use const for a value that does not change and let for a value that can change.\n\nconsole.log shows a value in the output.\n\nTry it: change the name and the age.",
        },
        code: 'const name = "Sophea";\nlet age = 20;\n\nage = age + 1;\n\nconsole.log("Hello, " + name);\nconsole.log("Next year you are " + age);\n',
      },
      {
        title: { km: "លក្ខខណ្ឌ", en: "Conditions" },
        text: {
          km: "if ដំណើរការកូដតែពេលលក្ខខណ្ឌពិត។ else ដំណើរការពេលលក្ខខណ្ឌមិនពិត។\n\n>= មានន័យថា ធំជាង ឬស្មើ។\n\nសាកល្បង៖ ប្ដូរពិន្ទុទៅជា 40 ហើយមើលអ្វីដែលប្រែប្រួល។",
          en: "if runs code only when a condition is true. else runs when it is not true.\n\n>= means greater than or equal to.\n\nTry it: change the score to 40 and see what is different.",
        },
        code: 'const score = 75;\n\nif (score >= 50) {\n  console.log("You passed!");\n} else {\n  console.log("Try again.");\n}\n',
      },
      {
        title: { km: "បញ្ជី និងរង្វិលជុំ", en: "Lists and loops" },
        text: {
          km: "បញ្ជី (array) រក្សាទុកតម្លៃច្រើននៅក្នុង [ ]។\n\nរង្វិលជុំ for ដំណើរការកូដដដែលម្ដងសម្រាប់តម្លៃនីមួយៗ។\n\nសាកល្បង៖ បន្ថែមខេត្តមួយទៀតទៅក្នុងបញ្ជី។",
          en: "An array keeps many values inside [ ].\n\nA for loop runs the same code once for each value.\n\nTry it: add one more province to the list.",
        },
        code: 'const provinces = ["Kampot", "Takeo", "Siem Reap"];\n\nfor (const province of provinces) {\n  console.log(province);\n}\n\nconsole.log("Total: " + provinces.length);\n',
      },
      {
        title: { km: "អនុគមន៍", en: "Functions" },
        text: {
          km: "អនុគមន៍ (function) ជាកូដដែលមានឈ្មោះ ហើយអាចប្រើឡើងវិញ។ តម្លៃចូលនៅក្នុង ( ) ហើយ return ផ្ដល់លទ្ធផលត្រឡប់មកវិញ។\n\nឧទាហរណ៍នេះប្ដូរដុល្លារទៅជារៀល ដោយប្រើអត្រា 4000។\n\nសាកល្បង៖ ហៅ toRiel ជាមួយចំនួនផ្សេង។",
          en: "A function is code with a name that you can use again. Values go in through ( ) and return gives the result back.\n\nThis example changes dollars to riel with a rate of 4000.\n\nTry it: call toRiel with another number.",
        },
        code: "function toRiel(dollars) {\n  return dollars * 4000;\n}\n\nconsole.log(toRiel(1));\nconsole.log(toRiel(5));\n",
      },
    ],
  },
  {
    slug: "python",
    language: "python",
    title: { km: "Python៖ មូលដ្ឋានគ្រឹះ", en: "Python: the basics" },
    summary: {
      km: "រៀន Python ជាមួយឧទាហរណ៍ខ្លីៗអំពីលេខ បញ្ជី និងអនុគមន៍។",
      en: "Learn Python with short examples about numbers, lists and functions.",
    },
    steps: [
      {
        title: { km: "បង្ហាញ និងគណនា", en: "Print and calculate" },
        text: {
          km: "print បង្ហាញតម្លៃ។ អ្នកអាចគណនាដោយប្រើ + - * និង /។\n\nPython មិនត្រូវការពាក្យ const ឬ let ទេ។ គ្រាន់តែសរសេរឈ្មោះ សញ្ញា = និងតម្លៃ។\n\nសាកល្បង៖ ប្ដូរតម្លៃ និងចំនួន។",
          en: "print shows a value. You can calculate with + - * and /.\n\nPython does not need const or let. Write a name, the = sign and a value.\n\nTry it: change the price and the amount.",
        },
        code: 'price = 2500\namount = 3\ntotal = price * amount\n\nprint("Total:", total, "riel")\n',
      },
      {
        title: { km: "លក្ខខណ្ឌ", en: "Conditions" },
        text: {
          km: "Python ប្រើការចូលបន្ទាត់ (ដកឃ្លា 4) ដើម្បីដឹងថាកូដណានៅក្នុង if។ កុំភ្លេចសញ្ញា : នៅចុងបន្ទាត់។\n\nelif មានន័យថា «បើមិនដូច្នោះទេ ហើយបើ»។\n\nសាកល្បង៖ ប្ដូរសីតុណ្ហភាពទៅជា 28 រួច 20។",
          en: "Python uses indentation (4 spaces) to know which code is inside the if. Do not forget the : at the end of the line.\n\nelif means “else, if”.\n\nTry it: change the temperature to 28, then to 20.",
        },
        code: 'temperature = 35\n\nif temperature > 32:\n    print("It is hot")\nelif temperature > 24:\n    print("It is warm")\nelse:\n    print("It is cool")\n',
      },
      {
        title: { km: "បញ្ជី និងរង្វិលជុំ", en: "Lists and loops" },
        text: {
          km: "បញ្ជី (list) រក្សាទុកតម្លៃច្រើន។ រង្វិលជុំ for យកតម្លៃម្ដងមួយៗ។\n\nsum បូកលេខទាំងអស់ ហើយ len រាប់ចំនួនតម្លៃ។\n\nសាកល្បង៖ បន្ថែមពិន្ទុមួយទៀត ហើយមើលមធ្យមភាគថ្មី។",
          en: "A list keeps many values. A for loop takes them one at a time.\n\nsum adds all the numbers and len counts the values.\n\nTry it: add one more score and see the new average.",
        },
        code: 'scores = [80, 65, 95]\n\nfor score in scores:\n    print("Score:", score)\n\nprint("Average:", sum(scores) / len(scores))\n',
      },
      {
        title: { km: "អនុគមន៍", en: "Functions" },
        text: {
          km: "def បង្កើតអនុគមន៍។ តម្លៃចូលនៅក្នុង ( ) ហើយ return ផ្ដល់លទ្ធផលត្រឡប់មកវិញ។\n\nអក្សរ f នៅមុខអត្ថបទ អនុញ្ញាតឱ្យដាក់អថេរនៅក្នុង { }។\n\nសាកល្បង៖ ស្វាគមន៍មិត្តភក្ដិម្នាក់ទៀត។",
          en: "def makes a function. Values go in through ( ) and return gives the result back.\n\nThe letter f before a text lets you put variables inside { }.\n\nTry it: greet one more friend.",
        },
        code: 'def greet(name):\n    return f"សួស្ដី {name}!"\n\nprint(greet("Dara"))\nprint(greet("Bopha"))\n',
      },
    ],
  },
];

export const isTutorial = (slug: string) => TUTORIALS.some((tutorial) => tutorial.slug === slug);
