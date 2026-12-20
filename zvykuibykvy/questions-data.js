/**
 * Questions and Phonetics Database for "Звуки і букви" (zvykuibykvy)
 * Based on official Ukrainian language grammar rules for primary school.
 */

const PHONETICS_DATA = {
    // General info on Ukrainian sounds
    summary: {
        vowelSounds: ["а", "о", "у", "е", "и", "і"], // 6 голосних звуків
        vowelLetters: ["а", "о", "у", "е", "и", "і", "я", "ю", "є", "ї"], // 10 букв
        alwaysTwoSounds: {
            "ї": ["[й']", "[і]"],
            "щ": ["[ш]", "[ч]"]
        },
        zeroSoundLetters: ["ь"],
        iotatedLetters: ["я", "ю", "є"]
    },

    // 8 Game Levels
    levels: [
        {
            id: 1,
            title: "Голосні та приголосні букви",
            subtitle: "Рівень 1",
            icon: "🔤",
            description: "Навчися розрізняти букви, що позначають голосні та приголосні звуки!",
            questions: [
                {
                    id: "l1_q1",
                    instruction: "Обери букви, що позначають голосні звуки.",
                    type: "multi-select",
                    gridCols: 4,
                    options: [
                        { text: "А", isCorrect: true, type: "letter" },
                        { text: "М", isCorrect: false, type: "letter" },
                        { text: "О", isCorrect: true, type: "letter" },
                        { text: "Т", isCorrect: false, type: "letter" },
                        { text: "И", isCorrect: true, type: "letter" },
                        { text: "К", isCorrect: false, type: "letter" },
                        { text: "Е", isCorrect: true, type: "letter" },
                        { text: "Н", isCorrect: false, type: "letter" },
                        { text: "У", isCorrect: true, type: "letter" },
                        { text: "Р", isCorrect: false, type: "letter" },
                        { text: "І", isCorrect: true, type: "letter" },
                        { text: "С", isCorrect: false, type: "letter" }
                    ],
                    explanation: "В українській мові 6 голосних звуків: [а], [о], [у], [е], [и], [і]!"
                },
                {
                    id: "l1_q2",
                    instruction: "Обери букви, що позначають ПРИГОЛОСНІ звуки.",
                    type: "multi-select",
                    gridCols: 4,
                    options: [
                        { text: "Б", isCorrect: true, type: "letter" },
                        { text: "В", isCorrect: true, type: "letter" },
                        { text: "А", isCorrect: false, type: "letter" },
                        { text: "Г", isCorrect: true, type: "letter" },
                        { text: "Д", isCorrect: true, type: "letter" },
                        { text: "О", isCorrect: false, type: "letter" },
                        { text: "Ж", isCorrect: true, type: "letter" },
                        { text: "З", isCorrect: true, type: "letter" },
                        { text: "И", isCorrect: false, type: "letter" },
                        { text: "К", isCorrect: true, type: "letter" },
                        { text: "Л", isCorrect: true, type: "letter" },
                        { text: "У", isCorrect: false, type: "letter" }
                    ],
                    explanation: "Приголосні звуки утворюються за допомогою шуму та голосу або тільки шуму!"
                },
                {
                    id: "l1_q3",
                    instruction: "Скільки в українській мові ГОЛОСНИХ ЗВУКІВ?",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "6 звуків", isCorrect: true, note: "[а], [о], [у], [е], [и], [і]" },
                        { text: "10 звуків", isCorrect: false, note: "Це кількість букв" },
                        { text: "33 звуки", isCorrect: false, note: "Це кількість букв в абетці" }
                    ],
                    explanation: "Звуків усього 6: [а], [о], [у], [е], [и], [і], а букв для їх позначення — 10!"
                }
            ]
        },

        {
            id: 2,
            title: "Особливі букви Ї та Щ",
            subtitle: "Рівень 2",
            icon: "⭐",
            description: "Дізнайся про букви-супергерої, які завжди позначають два звуки!",
            questions: [
                {
                    id: "l2_q1",
                    instruction: "Які з цих букв ВЗАЖДИ позначають ДВА звуки?",
                    type: "multi-select",
                    gridCols: 3,
                    options: [
                        { text: "Ї", isCorrect: true, note: "[й' і]" },
                        { text: "А", isCorrect: false, note: "[а]" },
                        { text: "Щ", isCorrect: true, note: "[ш ч]" },
                        { text: "М", isCorrect: false, note: "[м]" },
                        { text: "О", isCorrect: false, note: "[о]" },
                        { text: "Ь", isCorrect: false, note: "без звука" }
                    ],
                    explanation: "Букви Ї [й'і] та Щ [шч] завжди позначають два звуки!"
                },
                {
                    id: "l2_q2",
                    instruction: "Які 2 звуки позначає буква Щ?",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "[ш] і [ч]", isCorrect: true },
                        { text: "[с] і [ц]", isCorrect: false },
                        { text: "[й'] і [і]", isCorrect: false }
                    ],
                    explanation: "Буква Щ завжди вимовляється як два звуки [ш] + [ч]!"
                },
                {
                    id: "l2_q3",
                    instruction: "Порахуй букви і звуки у слові ЇЖАК.",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "4 букви, 5 звуків", isCorrect: true, note: "[й' і ж а к]" },
                        { text: "4 букви, 4 звуки", isCorrect: false },
                        { text: "5 букв, 4 звуки", isCorrect: false }
                    ],
                    explanation: "Буква Ї дає 2 звуки [й' і], тому звуків на 1 більше ніж букв!"
                }
            ]
        },

        {
            id: 3,
            title: "Таємниця м'якого знака (Ь)",
            subtitle: "Рівень 3",
            icon: "🤫",
            description: "М'який знак не вимовляється, але робить приголосні лагідними та м'якими!",
            questions: [
                {
                    id: "l3_q1",
                    instruction: "Скільки звуків позначає буква Ь (м'який знак)?",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "Жодного (0 звуків)", isCorrect: true },
                        { text: "1 звук", isCorrect: false },
                        { text: "2 звуки", isCorrect: false }
                    ],
                    explanation: "М'який знак (Ь) не позначає жодного звуку, він лише пом'якшує попередній приголосний!"
                },
                {
                    id: "l3_q2",
                    instruction: "Обери слова, у яких ЗВУКІВ МЕНШЕ, ніж букв через м'який знак.",
                    type: "multi-select",
                    gridCols: 3,
                    options: [
                        { text: "ДЕНЬ", isCorrect: true, note: "4б, 3з" },
                        { text: "СІЛЬ", isCorrect: true, note: "4б, 3з" },
                        { text: "МАМА", isCorrect: false, note: "4б, 4з" },
                        { text: "ОЛЕНЬ", isCorrect: true, note: "5б, 4з" },
                        { text: "РИБА", isCorrect: false, note: "4б, 4з" },
                        { text: "ТІНЬ", isCorrect: true, note: "4б, 3з" }
                    ],
                    explanation: "Через м'який знак (Ь) у цих словах звуків менше, ніж букв!"
                },
                {
                    id: "l3_q3",
                    instruction: "Яку роботу виконує м'який знак у слові ЛЯЛЬКА?",
                    type: "single-select",
                    gridCols: 2,
                    options: [
                        { text: "Пом'якшує приголосний [л']", isCorrect: true },
                        { text: "Утворює голосний звук", isCorrect: false }
                    ],
                    explanation: "М'який знак робить звук [л'] м'яким: [л' а л' к а]!"
                }
            ]
        },

        {
            id: 4,
            title: "Букви Я, Ю, Є: 1 чи 2 звуки?",
            subtitle: "Рівень 4",
            icon: "🔮",
            description: "Розгадай таємницю букв Я, Ю, Є: коли вони мають 2 звуки, а коли 1!",
            questions: [
                {
                    id: "l4_q1",
                    instruction: "Обери слова, у яких буква Я позначає ДВА звуки [й' а].",
                    type: "multi-select",
                    gridCols: 3,
                    options: [
                        { text: "ЯБЛУКО", isCorrect: true, note: "на початку слова" },
                        { text: "МАЯК", isCorrect: true, note: "після голосного" },
                        { text: "ЗОРЯ", isCorrect: false, note: "після приголосного (1 звук)" },
                        { text: "М'ЯТА", isCorrect: true, note: "після апострофа" },
                        { text: "ЛЯЛЬКА", isCorrect: false, note: "після приголосного (1 звук)" },
                        { text: "ЯКІР", isCorrect: true, note: "на початку слова" }
                    ],
                    explanation: "Я, Ю, Є позначають 2 звуки на початку слова, після голосного, після апострофа чи ь!"
                },
                {
                    id: "l4_q2",
                    instruction: "У яких випадках букви Я, Ю, Є позначають ОДИН звук та пом'якшують приголосний?",
                    type: "single-select",
                    gridCols: 2,
                    options: [
                        { text: "Коли стоять ПІСЛЯ ПРИГОЛОСНОГО", isCorrect: true, note: "наприклад: синє, люстра" },
                        { text: "Коли стоять на початку слова", isCorrect: false, note: "тоді 2 звуки" }
                    ],
                    explanation: "Після приголосного Я дає [а], Ю дає [у], Є дає [е] та пом'якшує приголосний!"
                },
                {
                    id: "l4_q3",
                    instruction: "Скільки звуків позначає буква Є у слові ЄНОТ?",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "2 звуки [й' е]", isCorrect: true },
                        { text: "1 звук [е]", isCorrect: false },
                        { text: "0 звуків", isCorrect: false }
                    ],
                    explanation: "Буква Є на початку слова завжди позначає 2 звуки: [й' е]!"
                }
            ]
        },

        {
            id: 5,
            title: "Більше чи менше? (Букви vs Звуки)",
            subtitle: "Рівень 5",
            icon: "⚖️",
            description: "Порахуй і порівняй кількість букв і звуків у словах!",
            questions: [
                {
                    id: "l5_q1",
                    instruction: "Обери слова, у яких ЗВУКІВ БІЛЬШЕ, ніж букв.",
                    type: "multi-select",
                    gridCols: 3,
                    options: [
                        { text: "ЇЖАК", isCorrect: true, note: "4б, 5з" },
                        { text: "ЩІТКА", isCorrect: true, note: "5б, 6з" },
                        { text: "ДЕНЬ", isCorrect: false, note: "4б, 3з" },
                        { text: "ЯБЛУКО", isCorrect: true, note: "6б, 7з" },
                        { text: "МАМА", isCorrect: false, note: "4б, 4з" },
                        { text: "ПОЇЗД", isCorrect: true, note: "5б, 6з" }
                    ],
                    explanation: "Букви Ї, Щ та Я на початку слова додають додатковий звук!"
                },
                {
                    id: "l5_q2",
                    instruction: "У якому слові кількість букв і звуків ОДНАКОВА?",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "КНИЖКА", isCorrect: true, note: "6 букв, 6 звуків" },
                        { text: "ОЛЕНЬ", isCorrect: false, note: "5 букв, 4 звуки" },
                        { text: "ЇЖА", isCorrect: false, note: "3 букви, 4 звуки" }
                    ],
                    explanation: "У слові КНИЖКА 6 букв і 6 звуків [к н и ж к а]!"
                },
                {
                    id: "l5_q3",
                    instruction: "Порахуй букви і звуки у слові ЩУКА.",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "4 букви, 5 звуків", isCorrect: true, note: "[ш ч у к а]" },
                        { text: "4 букви, 4 звуки", isCorrect: false },
                        { text: "5 букв, 4 звуки", isCorrect: false }
                    ],
                    explanation: "Буква Щ дає [ш ч], тому букв 4, а звуків 5!"
                }
            ]
        },

        {
            id: 6,
            title: "Звуковий аналіз слів (Схеми)",
            subtitle: "Рівень 6",
            icon: "🧩",
            description: "Навчися складати та впізнавати звукові схеми слів: • (голосний), - (твердий), = (м'який)!",
            questions: [
                {
                    id: "l6_q1",
                    instruction: "Обери правильну звукову схему для слова МАМА.",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "- • - •", isCorrect: true, note: "[м а м а]" },
                        { text: "= • - •", isCorrect: false },
                        { text: "- • = •", isCorrect: false }
                    ],
                    explanation: "М — твердий приголосний (-), А — голосний (•): - • - •"
                },
                {
                    id: "l6_q2",
                    instruction: "Обери правильну звукову схему для слова СІК.",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "= • -", isCorrect: true, note: "[с' і к]" },
                        { text: "- • -", isCorrect: false },
                        { text: "= • =", isCorrect: false }
                    ],
                    explanation: "Буква І пом'якшує С [с'], тому: = (м'який) • (голосний) - (твердий)!"
                },
                {
                    id: "l6_q3",
                    instruction: "Якому слову відповідає схема `- • =`?",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "ДЕНЬ", isCorrect: true, note: "[д е н']" },
                        { text: "КІТ", isCorrect: false, note: "[к' і т]" },
                        { text: "МАК", isCorrect: false, note: "[м а к]" }
                    ],
                    explanation: "Денi: Д (твердий -), Е (голосний •), НЬ (м'який =): - • ="
                }
            ]
        },

        {
            id: 7,
            title: "Сполучення букв ДЖ та ДЗ",
            subtitle: "Рівень 7",
            icon: "🔔",
            description: "Дізнайся, коли ДЖ і ДЗ зливаються в один звук, а коли залишаються двома!",
            questions: [
                {
                    id: "l7_q1",
                    instruction: "Скільки звуків позначає сполучення ДЖ у слові ДЖМІЛЬ?",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "1 злитий звук [дж]", isCorrect: true },
                        { text: "2 окремі звуки [д] і [ж]", isCorrect: false },
                        { text: "0 звуків", isCorrect: false }
                    ],
                    explanation: "У корені слова ДЖ позначає один неподільний звук [дж]!"
                },
                {
                    id: "l7_q2",
                    instruction: "Обери слова, де ДЗ або ДЖ позначають ОДИН звук.",
                    type: "multi-select",
                    gridCols: 3,
                    options: [
                        { text: "ДЗВІН", isCorrect: true, note: "[дз]" },
                        { text: "ДЗЕРКАЛО", isCorrect: true, note: "[дз]" },
                        { text: "ВІДЖИМАТИ", isCorrect: false, note: "[д]+[ж] (префікс від-)" },
                        { text: "ДЖУНГЛІ", isCorrect: true, note: "[дж]" },
                        { text: "ПІДЗЕМНИЙ", isCorrect: false, note: "[д]+[з] (префікс під-)" },
                        { text: "КУКУРУДЗА", isCorrect: true, note: "[дз]" }
                    ],
                    explanation: "Якщо ДЖ чи ДЗ у корені — це 1 звук! На межі префікса і кореня — 2 звуки!"
                },
                {
                    id: "l7_q3",
                    instruction: "Порахуй звуки у слові ДЗВІНОК (7 букв).",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "6 звуків", isCorrect: true, note: "[дз в і н о к]" },
                        { text: "7 звуків", isCorrect: false },
                        { text: "5 звуків", isCorrect: false }
                    ],
                    explanation: "Сполучення ДЗ дає 1 звук [дз], тому всього 6 звуків!"
                }
            ]
        },

        {
            id: 8,
            title: "Фінальна вікторина з мовознавства",
            subtitle: "Рівень 8 (Супер-фінал)",
            icon: "🏆",
            description: "Перевір усі свої знання про звуки і букви української мови!",
            questions: [
                {
                    id: "l8_q1",
                    instruction: "Обери ВСІ букви, які можуть позначати ДВА ЗВУКИ.",
                    type: "multi-select",
                    gridCols: 3,
                    options: [
                        { text: "Ї", isCorrect: true },
                        { text: "Щ", isCorrect: true },
                        { text: "Я", isCorrect: true },
                        { text: "Ю", isCorrect: true },
                        { text: "Є", isCorrect: true },
                        { text: "Ь", isCorrect: false }
                    ],
                    explanation: "Букви Ї та Щ ЗАВЖДИ 2 звуки, а Я, Ю, Є позначають 2 звуки в певних позиціях!"
                },
                {
                    id: "l8_q2",
                    instruction: "Яке з цих слів має НАЙБІЛЬШЕ звуків?",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "ЇЖАЧОК", isCorrect: true, note: "6б, 7з [й' і ж а ч о к]" },
                        { text: "ОЛЕНЬ", isCorrect: false, note: "5б, 4з" },
                        { text: "СІЛЬ", isCorrect: false, note: "4б, 3з" }
                    ],
                    explanation: "Буква Ї дає [й'і], тому в слові ЇЖАЧОК 7 звуків!"
                },
                {
                    id: "l8_q3",
                    instruction: "Вгадай слово за звуковою схемою: `= • - •`",
                    type: "single-select",
                    gridCols: 3,
                    options: [
                        { text: "ЛІТО", isCorrect: true, note: "[л' і т о]" },
                        { text: "МАМА", isCorrect: false, note: "[- • - •]" },
                        { text: "РІЧКА", isCorrect: false, note: "[= • - - •]" }
                    ],
                    explanation: "Л' (м'який =), І (голосний •), Т (твердий -), О (голосний •) -> `= • - •`!"
                }
            ]
        }
    ],

    // Interactive Alphabet Explorer Data (33 Ukrainian Letters)
    alphabet: [
        { letter: "А", sound: "[а]", type: "vowels", example: "Автобус", desc: "Голосний звук" },
        { letter: "Б", sound: "[б]", type: "consonants", example: "Бджола", desc: "Приголосний твердий / м'який" },
        { letter: "В", sound: "[в]", type: "consonants", example: "Вовк", desc: "Приголосний звук" },
        { letter: "Г", sound: "[г]", type: "consonants", example: "Гора", desc: "Приголосний звук" },
        { letter: "Ґ", sound: "[ґ]", type: "consonants", example: "Ґанок", desc: "Приголосний проривний звук" },
        { letter: "Д", sound: "[д]", type: "consonants", example: "Дерево", desc: "Приголосний звук" },
        { letter: "Е", sound: "[е]", type: "vowels", example: "Екскаватор", desc: "Голосний звук" },
        { letter: "Є", sound: "[й'е] / [е]", type: "special", example: "Єнот", desc: "2 звуки на початку; 1 звук + пом'якшення після приголосного" },
        { letter: "Ж", sound: "[ж]", type: "consonants", example: "Жук", desc: "Приголосний шиплячий" },
        { letter: "З", sound: "[з]", type: "consonants", example: "Заєць", desc: "Приголосний звук" },
        { letter: "И", sound: "[и]", type: "vowels", example: "Ирій", desc: "Голосний звук" },
        { letter: "І", sound: "[і]", type: "vowels", example: "Іграшка", desc: "Голосний звук, пом'якшує приголосний перед собою" },
        { letter: "Ї", sound: "[й'і]", type: "special", example: "Їжак", desc: "ЗАВЖДИ 2 звуки [й' і]" },
        { letter: "Й", sound: "[й']", type: "consonants", example: "Йогурт", desc: "Приголосний м'який сонорний звук" },
        { letter: "К", sound: "[к]", type: "consonants", example: "Котик", desc: "Приголосний глухий звук" },
        { letter: "Л", sound: "[л]", type: "consonants", example: "Лелека", desc: "Приголосний сонорний звук" },
        { letter: "М", sound: "[м]", type: "consonants", example: "Мама", desc: "Приголосний сонорний звук" },
        { letter: "Н", sound: "[н]", type: "consonants", example: "Небо", desc: "Приголосний сонорний звук" },
        { letter: "О", sound: "[о]", type: "vowels", example: "Озеро", desc: "Голосний звук" },
        { letter: "П", sound: "[п]", type: "consonants", example: "Пташка", desc: "Приголосний глухий звук" },
        { letter: "Р", sound: "[р]", type: "consonants", example: "Риба", desc: "Приголосний сонорний звук" },
        { letter: "С", sound: "[с]", type: "consonants", example: "Сонце", desc: "Приголосний глухий звук" },
        { letter: "Т", sound: "[т]", type: "consonants", example: "Тигр", desc: "Приголосний глухий звук" },
        { letter: "У", sound: "[у]", type: "vowels", example: "Україна", desc: "Голосний звук" },
        { letter: "Ф", sound: "[ф]", type: "consonants", example: "Прапор", desc: "Приголосний глухий звук" },
        { letter: "Х", sound: "[х]", type: "consonants", example: "Хліб", desc: "Приголосний глухий звук" },
        { letter: "Ц", sound: "[ц]", type: "consonants", example: "Цукерка", desc: "Приголосний глухий звук" },
        { letter: "Ч", sound: "[ч]", type: "consonants", example: "Черепаха", desc: "Приголосний шиплячий звук" },
        { letter: "Ш", sound: "[ш]", type: "consonants", example: "Школа", desc: "Приголосний шиплячий звук" },
        { letter: "Щ", sound: "[шч]", type: "special", example: "Щітка", desc: "ЗАВЖДИ 2 звуки [ш ч]" },
        { letter: "Ь", sound: "—", type: "special", example: "День", desc: "НЕ ПОЗНАЧАЄ звука! Лише пом'якшує приголосний" },
        { letter: "Ю", sound: "[й'у] / [у]", type: "special", example: "Юнга", desc: "2 звуки на початку; 1 звук + пом'якшення після приголосного" },
        { letter: "Я", sound: "[й'а] / [а]", type: "special", example: "Яблуко", desc: "2 звуки на початку; 1 звук + пом'якшення після приголосного" }
    ]
};

if (typeof window !== 'undefined') {
    window.PHONETICS_DATA = PHONETICS_DATA;
}
if (typeof module !== 'undefined') {
    module.exports = PHONETICS_DATA;
}

