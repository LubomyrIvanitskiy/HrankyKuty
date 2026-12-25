const topics = [
 {
  "key": "wear",
  "title": "Одяг і взуття",
  "rows": [
   {
    "id": "50-1",
    "word": "мЕшта",
    "meaning": "туфлі",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "мешти"
    ],
    "variant": "мешти"
   },
   {
    "id": "50-2",
    "word": "кАпці",
    "meaning": "взуття",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "50-3",
    "word": "пОртки",
    "meaning": "штани",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "50-4",
    "word": "спОдні",
    "meaning": "штани",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "50-5",
    "word": "нагавИці",
    "meaning": "облягаючі штани",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "50-6",
    "word": "шкарпИтки",
    "meaning": "носки, шкарпетки",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "50-8",
    "word": "райтУзи",
    "meaning": "лосини",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "50-9",
    "word": "мАйтки",
    "meaning": "труси",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "50-10",
    "word": "шИпка",
    "meaning": "шапка",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "50-11",
    "word": "шАлик",
    "meaning": "шарф",
    "example": "",
    "date": "2023-04-21",
    "variant": "шалік"
   },
   {
    "id": "50-12",
    "word": "мАйка",
    "meaning": "майка, футболка",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "50-13",
    "word": "рукавИці, лАпті",
    "meaning": "рукавиці",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "65-1",
    "word": "Ходаки",
    "meaning": "взуття",
    "example": "",
    "date": "2023-05-11"
   },
   {
    "id": "175-1",
    "word": "ВістЮлка",
    "meaning": "устілка, \"стєлька\"",
    "example": "",
    "date": "2025-08-19"
   },
   {
    "id": "67-1",
    "word": "Камізелька",
    "meaning": "безрукавка",
    "example": "",
    "date": "2023-05-12"
   },
   {
    "id": "61-1",
    "word": "блюска",
    "meaning": "куртка? кофта?",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "158-1",
    "word": "кОмнєр, кОм'яр",
    "meaning": "комір",
    "example": "",
    "date": "2025-07-05"
   },
   {
    "id": "226-1",
    "word": "зАпаска",
    "meaning": "фартух",
    "example": "",
    "date": "2026-05-22"
   },
   {
    "id": "58-2",
    "word": "бАнтики",
    "meaning": "банти на волосі",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "114-1",
    "word": "дрАнтє",
    "meaning": "ганчірки, подертий одяг",
    "example": "",
    "date": "2024-01-15",
    "lookup": [
     "дрантє, дрантя"
    ],
    "variant": "дрантя"
   },
   {
    "id": "275-1",
    "word": "ЛахмУтє",
    "meaning": "лахміття",
    "example": "",
    "date": "2026-12-23"
   },
   {
    "id": "hk-60",
    "word": "вбранє",
    "meaning": "одяг",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-61",
    "word": "вельон",
    "meaning": "весільна фата",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-118",
    "word": "ґаці",
    "meaning": "штани",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-126",
    "word": "ґумаки",
    "meaning": "гумові чоботи",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-263",
    "word": "кашкіт, кашкет",
    "meaning": "кепка",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-294",
    "word": "коралі",
    "meaning": "намисто",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-315",
    "word": "кульчики",
    "meaning": "сережки",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-360",
    "word": "маринарка",
    "meaning": "піджак",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-422",
    "word": "ногавиця",
    "meaning": "штанина",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-459",
    "word": "пацьорки",
    "meaning": "намисто",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-522",
    "word": "райтки",
    "meaning": "чоловічі штани",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-699",
    "word": "шкраби",
    "meaning": "зношене взуття",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-702",
    "word": "шмаття, шматтє",
    "meaning": "одяг",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "body",
  "title": "Тіло людини",
  "rows": [
   {
    "id": "local-hair",
    "word": "патла",
    "meaning": "волосся",
    "variant": "волося",
    "source": "local"
   },
   {
    "id": "38-2",
    "word": "вОко",
    "meaning": "око",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "вочі"
    ],
    "variant": "вочі"
   },
   {
    "id": "38-3",
    "word": "пИсок",
    "meaning": "рот",
    "example": "Закрий писок.",
    "date": "2023-04-21",
    "source": "local"
   },
   {
    "id": "38-4",
    "word": "жилУдок",
    "meaning": "шлунок, живіт",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "38-5",
    "word": "пагністІ",
    "meaning": "нігті",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "38-6",
    "word": "крижі",
    "meaning": "поперек",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "133-1",
    "word": "мАцько",
    "meaning": "пузо",
    "example": "",
    "date": "2024-06-18"
   },
   {
    "id": "264-1",
    "word": "пІндик",
    "meaning": "пісюн",
    "example": "",
    "date": "2026-11-27"
   },
   {
    "id": "hk-146",
    "word": "дупа",
    "meaning": "зад, сідниці",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-445",
    "word": "пазурі",
    "meaning": "нігті або кігті",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-464",
    "word": "пелька",
    "meaning": "рот",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-518",
    "word": "пуцька",
    "meaning": "чоловічий статевий орган",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-523",
    "word": "рамйона",
    "meaning": "плечі",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-581",
    "word": "срака",
    "meaning": "зад, сідниці",
    "example": "",
    "source": "check"
   },
   {
    "id": "local-finger",
    "word": "палец",
    "meaning": "палець",
    "source": "local"
   },
   {
    "id": "local-thigh",
    "word": "ляшки",
    "meaning": "стегна",
    "source": "local"
   },
   {
    "id": "local-calf",
    "word": "литки",
    "meaning": "задня частина гомілок",
    "source": "local"
   }
  ]
 },
 {
  "key": "health",
  "title": "Здоров’я й самопочуття",
  "rows": [
   {
    "id": "55-2",
    "word": "здурОвлі",
    "meaning": "здоров'я",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "57-1",
    "word": "захЄкавсі",
    "meaning": "задихався",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "42-2",
    "word": "Всцєв сі",
    "meaning": "впісявся",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "170-1",
    "word": "мурдАція",
    "meaning": "мУка, мучення",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "233-1",
    "word": "напУдити в спОдні",
    "meaning": "обісратися (накласти в штани)",
    "example": "",
    "date": "2026-08-02"
   },
   {
    "id": "169-1",
    "word": "хлопАка сі змучив",
    "meaning": "хлопець втомився",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "hk-159",
    "word": "жиляки",
    "meaning": "варикозне розширення вен",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-447",
    "word": "памнять",
    "meaning": "пам’ять",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-565",
    "word": "слабий",
    "meaning": "хворий",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-684",
    "word": "чирак",
    "meaning": "чиряк",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "home",
  "title": "Хата й побут",
  "rows": [
   {
    "id": "10-1",
    "word": "Хата",
    "meaning": "будинок, дім, кімната",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "10-2",
    "word": "Передня хата",
    "meaning": "вітальня",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "10-3",
    "word": "Миколова хата",
    "meaning": "кімната миколи",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "10-4",
    "word": "Стрих",
    "meaning": "горище",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "10-5",
    "word": "Півниця",
    "meaning": "підвал",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "10-6",
    "word": "Стайня",
    "meaning": "хлів",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "82-1",
    "word": "ВихОдок",
    "meaning": "туалет",
    "example": "",
    "date": "2023-11-20"
   },
   {
    "id": "185-1",
    "word": "нОцник",
    "meaning": "горшок, нічна ваза",
    "example": "",
    "date": "2025-09-20"
   },
   {
    "id": "278-1",
    "word": "пуцувАтисі",
    "meaning": "вичищатися",
    "example": "",
    "date": "2026-12-23"
   },
   {
    "id": "278-2",
    "word": "подЕвко",
    "meaning": "коробка, коробочка, пачка",
    "example": "",
    "date": "2026-12-23",
    "lookup": [
     "пуделко"
    ]
   },
   {
    "id": "278-3",
    "word": "мальовИдло",
    "meaning": "косметика",
    "example": "",
    "date": "2026-12-23"
   },
   {
    "id": "278-4",
    "word": "зашмальцОваний",
    "meaning": "брудний",
    "example": "",
    "date": "2026-12-23"
   },
   {
    "id": "88-1",
    "word": "Заперти, запри",
    "meaning": "зачинити",
    "example": "\"запрИ фІртку\"",
    "date": "2023-12-07",
    "lookup": [
     "фіртка"
    ],
    "note": "Фіртка — хвіртка."
   },
   {
    "id": "152-1",
    "word": "втворИ",
    "meaning": "відкрий, відчини",
    "example": "",
    "date": "2025-04-19"
   },
   {
    "id": "152-2",
    "word": "запрИсі",
    "meaning": "закрийся (в кімнаті, в хаті)",
    "example": "",
    "date": "2025-04-19"
   },
   {
    "id": "168-1",
    "word": "Закрий бо тЄгне",
    "meaning": "закрий бо протяг",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "51-1",
    "word": "вугень",
    "meaning": "вогонь",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "51-4",
    "word": "підгАйцувати",
    "meaning": "підсилити, підкрутити",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "161-1",
    "word": "єглА",
    "meaning": "голка",
    "example": "",
    "date": "2025-08-01"
   },
   {
    "id": "182-1",
    "word": "папендЕка",
    "meaning": "фанера",
    "example": "",
    "date": "2025-09-20",
    "lookup": [
     "папендека(попендека)"
    ]
   },
   {
    "id": "89-1",
    "word": "гавУля",
    "meaning": "палиця",
    "example": "",
    "date": "2023-12-07"
   },
   {
    "id": "64-1",
    "word": "дЮрка",
    "meaning": "дірка",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "141-1",
    "word": "пришпандьОрити",
    "meaning": "причепити",
    "example": "",
    "date": "2024-08-01"
   },
   {
    "id": "142-1",
    "word": "прифастригувАти",
    "meaning": "прилаштувати",
    "example": "",
    "date": "2024-08-01"
   },
   {
    "id": "153-1",
    "word": "вИмазатисі, повимАщуватисі",
    "meaning": "забруднитися",
    "example": "",
    "date": "2025-04-19"
   },
   {
    "id": "155-1",
    "word": "вкрай си кавАльчик лАхи, буш мАла мИтку",
    "meaning": "вріж собі шматок одягу, будеш мати ганчірку",
    "example": "",
    "date": "2025-06-17",
    "note": "Кавальчик — шматочок. Лахи — зношений одяг."
   },
   {
    "id": "187-1",
    "word": "пуцувАти",
    "meaning": "чистити (наприклад, взуття)",
    "example": "",
    "date": "2025-09-20"
   },
   {
    "id": "39-1",
    "word": "замАзатись",
    "meaning": "забруднитись",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "273-1",
    "word": "кант",
    "meaning": "кут",
    "example": "",
    "date": "2026-12-21"
   },
   {
    "id": "273-2",
    "word": "гудз",
    "meaning": "вузол що не розв’язати",
    "example": "",
    "date": "2026-12-21",
    "lookup": [
     "ґудз"
    ]
   },
   {
    "id": "87-1",
    "word": "фУзія, фузЕя",
    "meaning": "зброя",
    "example": "",
    "date": "2023-12-07",
    "lookup": [
     "фузія (фузея)"
    ]
   },
   {
    "id": "183-1",
    "word": "дзигАрі",
    "meaning": "сигарети",
    "example": "",
    "date": "2025-09-20",
    "lookup": [
     "дзиґар"
    ]
   },
   {
    "id": "229-1",
    "word": "ґандж",
    "meaning": "брак (в чомусь)",
    "example": "",
    "date": "2026-07-24"
   },
   {
    "id": "269-1",
    "word": "пйон, пйоно",
    "meaning": "висок",
    "example": "",
    "date": "2026-12-09"
   },
   {
    "id": "hk-16",
    "word": "бамбетель",
    "meaning": "дерев’яна лава зі спинкою",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-41",
    "word": "брама",
    "meaning": "ворота",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-54",
    "word": "ванєнка",
    "meaning": "ванна",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-68",
    "word": "відоперти",
    "meaning": "відчинити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-131",
    "word": "дзиґарок",
    "meaning": "наручний годинник",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-142",
    "word": "драпака",
    "meaning": "стара березова мітла",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-155",
    "word": "желєтка",
    "meaning": "лезо для гоління",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-183",
    "word": "заліско, желізко",
    "meaning": "праска",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-252",
    "word": "канапа",
    "meaning": "диван",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-286",
    "word": "комин",
    "meaning": "димар",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-299",
    "word": "коц",
    "meaning": "ковдра",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-341",
    "word": "люстро",
    "meaning": "дзеркало",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-375",
    "word": "мильниця",
    "meaning": "таз для миття",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-407",
    "word": "нафта",
    "meaning": "гас",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-429",
    "word": "обрус, вобрус",
    "meaning": "скатертина",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-436",
    "word": "оздоба",
    "meaning": "прикраса",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-467",
    "word": "п'єц",
    "meaning": "піч",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-484",
    "word": "покій",
    "meaning": "кімната",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-490",
    "word": "полокати",
    "meaning": "полоскати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-495",
    "word": "попуцувати",
    "meaning": "начистити до блиску",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-497",
    "word": "порох, порохи",
    "meaning": "пил",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-532",
    "word": "ринва",
    "meaning": "водостічна труба",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-571",
    "word": "смирід",
    "meaning": "сморід",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-626",
    "word": "файка",
    "meaning": "люлька",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-642",
    "word": "фіранка",
    "meaning": "віконна завіса",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-730",
    "word": "шуфелька",
    "meaning": "совок",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-740",
    "word": "ясьок, ясік",
    "meaning": "маленька подушка, також сорт великої квасолі",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "kitchen",
  "title": "Кухня та їжа",
  "rows": [
   {
    "id": "23-2",
    "word": "тарель, таріль, мИска",
    "meaning": "тарілка",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-3",
    "word": "глибОка мИска",
    "meaning": "миска",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-4",
    "word": "патЕльня",
    "meaning": "сковорідка",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-5",
    "word": "лИшка",
    "meaning": "ложка",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "лижка"
    ]
   },
   {
    "id": "23-6",
    "word": "вИлка",
    "meaning": "виделка",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-7",
    "word": "горнє, горнєтко",
    "meaning": "горня, кружка",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-8",
    "word": "кілІшок",
    "meaning": "стаканчик",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "келішок"
    ]
   },
   {
    "id": "23-9",
    "word": "нАчинє",
    "meaning": "посуд",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "начиня"
    ]
   },
   {
    "id": "23-10",
    "word": "мИтка",
    "meaning": "тряпка, ганчірки",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-11",
    "word": "крАнік",
    "meaning": "кран",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-12",
    "word": "мУсор",
    "meaning": "сміття",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-13",
    "word": "мУсорник",
    "meaning": "смітник",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-14",
    "word": "замітАти",
    "meaning": "мести",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-15",
    "word": "бульба",
    "meaning": "картопля",
    "example": "",
    "date": "2023-04-21",
    "variant": "бараболя",
    "note": "Бульба, на вогні смажена."
   },
   {
    "id": "23-16",
    "word": "зупа",
    "meaning": "суп",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "23-17",
    "word": "майонез",
    "meaning": "олів'є",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "32-1",
    "word": "Япко",
    "meaning": "яблуко",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "ябко"
    ],
    "variant": "ябко"
   },
   {
    "id": "32-2",
    "word": "ГаличА",
    "meaning": "алича",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "32-3",
    "word": "клубнІка",
    "meaning": "полуниця",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "32-4",
    "word": "пузИчки",
    "meaning": "порічки",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "32-5",
    "word": "кукуруза",
    "meaning": "кукурудза",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "32-6",
    "word": "сир",
    "meaning": "кисломолочний сир",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "32-7",
    "word": "твердий сир",
    "meaning": "сир",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "32-8",
    "word": "кваснЕ молокО",
    "meaning": "кефір",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "квасний"
    ],
    "note": "Квасний — кислий."
   },
   {
    "id": "173-1",
    "word": "плістЕрко",
    "meaning": "шматок, скибка, слайз",
    "example": "Плістерко вогірка.",
    "date": "2025-08-18"
   },
   {
    "id": "42-1",
    "word": "Їч",
    "meaning": "їж",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "238-1",
    "word": "кУшати",
    "meaning": "куштувати",
    "example": "",
    "date": "2026-08-22"
   },
   {
    "id": "238-2",
    "word": "покУшати",
    "meaning": "спробувати на смак",
    "example": "",
    "date": "2026-08-22"
   },
   {
    "id": "263-1",
    "word": "мачИти",
    "meaning": "мокати",
    "example": "",
    "date": "2026-11-24"
   },
   {
    "id": "hk-19",
    "word": "баняк",
    "meaning": "велика каструля",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-20",
    "word": "банєк",
    "meaning": "маленька каструля",
    "example": "",
    "source": "local"
   },
   {
    "id": "hk-37",
    "word": "блєха",
    "meaning": "деко для випікання",
    "example": "",
    "source": "local"
   },
   {
    "id": "hk-47",
    "word": "бурачанка",
    "meaning": "буряковий самогон",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-73",
    "word": "водичка",
    "meaning": "газований напій",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-74",
    "word": "вогірок",
    "meaning": "огірок",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-80",
    "word": "волива",
    "meaning": "олія",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-85",
    "word": "вудити",
    "meaning": "коптити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-103",
    "word": "горівка",
    "meaning": "горілка",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-116",
    "word": "ґаляретка",
    "meaning": "желе, мармелад",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-201",
    "word": "збанок",
    "meaning": "дзбан",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-235",
    "word": "їдзення",
    "meaning": "їжа",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-236",
    "word": "їдло",
    "meaning": "страва",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-250",
    "word": "калапуцькати",
    "meaning": "перемішувати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-253",
    "word": "канапка",
    "meaning": "бутерброд",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-276",
    "word": "кльош",
    "meaning": "скляний піднос",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-325",
    "word": "лакомитися",
    "meaning": "смакувати, спокушатися чимось",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-344",
    "word": "льоди",
    "meaning": "морозиво",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-361",
    "word": "мармуляда",
    "meaning": "варення",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-362",
    "word": "марципан",
    "meaning": "ласощі",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-379",
    "word": "мізерія",
    "meaning": "салат із дрібно нарізаних овочів",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-382",
    "word": "мнясо",
    "meaning": "м’ясо",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-406",
    "word": "натще",
    "meaning": "на порожній шлунок",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-468",
    "word": "пироги",
    "meaning": "вареники",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-478",
    "word": "пляцки, пляцок",
    "meaning": "солодка випічка з коржів, торт",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-491",
    "word": "полядвиця",
    "meaning": "м’ясо вздовж хребта",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-542",
    "word": "румбарбар",
    "meaning": "ревінь",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-543",
    "word": "румигати",
    "meaning": "пережовувати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-550",
    "word": "сальцесон",
    "meaning": "свинячий шлунок із начинкою з м’яса й субпродуктів",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-567",
    "word": "слоїк",
    "meaning": "скляна банка",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-570",
    "word": "смаженя",
    "meaning": "яєчня з молоком",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-573",
    "word": "солонина",
    "meaning": "солене сало",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-600",
    "word": "таца, таця",
    "meaning": "піднос",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-638",
    "word": "філіжанка",
    "meaning": "горнятко для кави",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-646",
    "word": "фляшка",
    "meaning": "пляшка",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-673",
    "word": "цілушка",
    "meaning": "окраєць хліба",
    "example": "",
    "source": "check"
   },
   {
    "id": "local-drawer",
    "word": "шуфляда",
    "meaning": "шухляда",
    "example": "",
    "source": "local"
   },
   {
    "id": "local-bread",
    "word": "пайда хліба",
    "meaning": "скибка хліба",
    "example": "",
    "source": "local"
   }
  ]
 },
 {
  "key": "field",
  "title": "Поле й господарство",
  "rows": [
   {
    "id": "276-1",
    "word": "вОоранка",
    "meaning": "зорана земля",
    "example": "У записі збережено два «о». Інший родинний варіант — воранка.",
    "date": "2026-12-23"
   },
   {
    "id": "276-2",
    "word": "стИрта",
    "meaning": "скирта сіна",
    "example": "",
    "date": "2026-12-23"
   },
   {
    "id": "276-3",
    "word": "рубЕль",
    "meaning": "довгий рубанок на віз з сіном, щоб сіно не злітало",
    "example": "",
    "date": "2026-12-23"
   },
   {
    "id": "25-1",
    "word": "пасовИско",
    "meaning": "пасовище",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "25-2",
    "word": "ставИско",
    "meaning": "пасовище, де пасуться гуси, кури тощо (?)",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "58-1",
    "word": "бАнти",
    "meaning": "де сплять кури",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "76-1",
    "word": "Льоха",
    "meaning": "свиня",
    "example": "",
    "date": "2023-10-09"
   },
   {
    "id": "77-1",
    "word": "Когут",
    "meaning": "півень",
    "example": "",
    "date": "2023-10-09"
   },
   {
    "id": "77-2",
    "word": "Курітко",
    "meaning": "курчатко",
    "example": "",
    "date": "2023-10-09"
   },
   {
    "id": "159-1",
    "word": "телЄтю",
    "meaning": "теляті",
    "example": "",
    "date": "2025-07-05"
   },
   {
    "id": "188-1",
    "word": "пацЄ (нема пацєті)",
    "meaning": "свиня",
    "example": "",
    "date": "2025-09-20",
    "lookup": [
     "паця, пацє’"
    ]
   },
   {
    "id": "63-1",
    "word": "п'юрко",
    "meaning": "пір'ячко",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "209-1",
    "word": "рИґнути",
    "meaning": "вдарити рогами",
    "example": "",
    "date": "2025-12-22"
   },
   {
    "id": "hk-48",
    "word": "бурачиня",
    "meaning": "бурякове листя",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-71",
    "word": "вісьта",
    "meaning": "команда коням повертати ліворуч",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-121",
    "word": "ґралі",
    "meaning": "вила з густими зубцями",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-124",
    "word": "грис",
    "meaning": "висівки",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-229",
    "word": "индик, єндик, їндик",
    "meaning": "індик",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-267",
    "word": "керниця, кирниця",
    "meaning": "криниця",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-283",
    "word": "колик",
    "meaning": "кілок",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-458",
    "word": "пацюк",
    "meaning": "кабан",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-466",
    "word": "песя",
    "meaning": "цуценя",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-476",
    "word": "піяти",
    "meaning": "кукурікати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-477",
    "word": "пляц",
    "meaning": "ділянка землі, місце",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-514",
    "word": "пулята",
    "meaning": "гусенята або каченята",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-568",
    "word": "слуп",
    "meaning": "стовп",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-572",
    "word": "сніпок",
    "meaning": "в’язка соломи для покриття даху",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-623",
    "word": "трубити",
    "meaning": "гризти збіжжя чи харчі (про мишей)",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-639",
    "word": "фільварок",
    "meaning": "господарський маєток із будівлями",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-674",
    "word": "ціп’я, ціпля",
    "meaning": "курча",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-731",
    "word": "шуфля",
    "meaning": "широка совкова лопата",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-739",
    "word": "ялівка",
    "meaning": "телиця",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "nature",
  "title": "Природа й погода",
  "rows": [
   {
    "id": "28-1",
    "word": "зимно",
    "meaning": "холодно",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "28-2",
    "word": "душно",
    "meaning": "жарко",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "28-3",
    "word": "файно",
    "meaning": "комфортна погода",
    "example": "",
    "date": "2023-04-21",
    "note": "У звіреному списку також «гарно, добре»."
   },
   {
    "id": "51-2",
    "word": "вітриско",
    "meaning": "сильний вітер",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "51-3",
    "word": "паде дощ",
    "meaning": "іде дощ",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "241-1",
    "word": "мрАка",
    "meaning": "туман",
    "example": "",
    "date": "2026-09-08"
   },
   {
    "id": "235-1",
    "word": "кОрчі",
    "meaning": "кущі",
    "example": "",
    "date": "2026-08-02"
   },
   {
    "id": "178-1",
    "word": "рАйкати",
    "meaning": "квакати (жаби)",
    "example": "",
    "date": "2025-08-25"
   },
   {
    "id": "26-1",
    "word": "рів",
    "meaning": "кювет",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "hk-38",
    "word": "болото",
    "meaning": "багно, бруд",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-39",
    "word": "бомок",
    "meaning": "ґедзь або джміль",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-45",
    "word": "бусьок",
    "meaning": "лелека",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-107",
    "word": "губи",
    "meaning": "їстівні гриби",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-217",
    "word": "зілє",
    "meaning": "зілля",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-249",
    "word": "калабаня",
    "meaning": "калюжа",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-268",
    "word": "керничка",
    "meaning": "джерело",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-383",
    "word": "морва",
    "meaning": "шовковиця",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-474",
    "word": "підпеньки, вопеньки",
    "meaning": "опеньки",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-533",
    "word": "риплях, рипляк",
    "meaning": "реп’ях",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-541",
    "word": "ружа",
    "meaning": "троянда",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-557",
    "word": "скала",
    "meaning": "крутий схил гори",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-647",
    "word": "фоса",
    "meaning": "рів",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-657",
    "word": "хляпавка",
    "meaning": "сльота",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-659",
    "word": "хопта, хобта",
    "meaning": "бур’ян",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-671",
    "word": "цівка",
    "meaning": "струмінь води",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-148",
    "word": "дуля",
    "meaning": "сорт груші",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "time",
  "title": "Час і пора дня",
  "rows": [
   {
    "id": "27-2",
    "word": "вдосвітка, вдосвіта",
    "meaning": "до сходу сонця",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-3",
    "word": "зрАні",
    "meaning": "зранку",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-4",
    "word": "рАно",
    "meaning": "вранці",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-5",
    "word": "вполУдни",
    "meaning": "опівдні",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-6",
    "word": "популудни",
    "meaning": "після обіду",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-7",
    "word": "ввЕчер",
    "meaning": "увечері",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-8",
    "word": "як сі смеркне",
    "meaning": "коли стемніє",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-9",
    "word": "вночи",
    "meaning": "вночі",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-10",
    "word": "нині",
    "meaning": "сьогодні",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "нинька, ниньки"
    ],
    "variant": "нинька, ниньки"
   },
   {
    "id": "27-11",
    "word": "зовтру",
    "meaning": "завтра",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-12",
    "word": "позовтру",
    "meaning": "післязавтра",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "27-13",
    "word": "після вчора",
    "meaning": "позавчора",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "167-1",
    "word": "Вже сі не вИдко",
    "meaning": "темніє",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "167-2",
    "word": "Ше сі не вИдко",
    "meaning": "світає",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "212-1",
    "word": "досмерка",
    "meaning": "поки ще виднося",
    "example": "",
    "date": "2026-02-27"
   },
   {
    "id": "212-2",
    "word": "ше сі видко",
    "meaning": "поки ще виднося",
    "example": "",
    "date": "2026-02-27",
    "note": "Ше — ще. Видко — видно."
   },
   {
    "id": "8-1",
    "word": "тодИ, тудИ",
    "meaning": "тоді",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "54-1",
    "word": "потОму, путОму",
    "meaning": "потім",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "68-1",
    "word": "ДопІру",
    "meaning": "щойно",
    "example": "«Та допіру с худив в туалєт» — а зараз знову йдеш. «Та дупіру були ту» — а зараз нема.",
    "date": "2023-08-02"
   },
   {
    "id": "68-2",
    "word": "Теперво",
    "meaning": "зовсім нещодавно",
    "example": "\"Коли був Іван? - теперво\"",
    "date": "2023-08-02"
   },
   {
    "id": "68-3",
    "word": "Теперка",
    "meaning": "зараз",
    "example": "\"Ходив крутий а теперка гроші просе\"",
    "date": "2023-08-02"
   },
   {
    "id": "72-1",
    "word": "Заким, закім",
    "meaning": "поки, допоки",
    "example": "",
    "date": "2023-10-09"
   },
   {
    "id": "73-1",
    "word": "Нім, ном",
    "meaning": "допоки, поки",
    "example": "Нім сі вдіниш, вже знов тре спати лягати.\n\n«Заким я тримаю цьвок — ти бий». Тут «заким» означає «поки тримаю». У родинних записах «нім» передає відчуття довгого чекання або несподіванки.\n\n«Нім я сі подивила» і «Заким я сі дивила».",
    "date": "2023-10-09"
   },
   {
    "id": "171-1",
    "word": "чим",
    "meaning": "час",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "69-1",
    "word": "нІґди, нікди",
    "meaning": "ніколи, коли йдеться про звичку",
    "example": "«Нігди під ноги сі не диве». Але «він вже ніколи (а не нігди) не прийде».",
    "date": "2023-08-02",
    "variant": "нігди"
   },
   {
    "id": "247-2",
    "word": "спочиткУ",
    "meaning": "спочатку",
    "example": "",
    "date": "2026-09-17"
   },
   {
    "id": "hk-179",
    "word": "заки",
    "meaning": "доки",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-395",
    "word": "нагло",
    "meaning": "зненацька",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-403",
    "word": "нараз",
    "meaning": "відразу",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-563",
    "word": "скоро",
    "meaning": "швидко",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-662",
    "word": "хутко",
    "meaning": "швидко",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "people",
  "title": "Люди й характер",
  "rows": [
   {
    "id": "53-1",
    "word": "бАтяр",
    "meaning": "бешкетник",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "53-2",
    "word": "бахОрі",
    "meaning": "діти",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "бахор, бахур"
    ]
   },
   {
    "id": "59-1",
    "word": "бЕнькарт",
    "meaning": "бешкетник",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "80-4",
    "word": "КавАлєр",
    "meaning": "парубок, легінь",
    "example": "",
    "date": "2023-11-08"
   },
   {
    "id": "12-1",
    "word": "То є фист ладне дівчиниско",
    "meaning": "це є дуже красива дівчина",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "48-1",
    "word": "нема рАди, якИй лАдний",
    "meaning": "дуже красивий",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "135-1",
    "word": "розпАтлана",
    "meaning": "дівчина з неохайно укладеним волосям",
    "example": "",
    "date": "2024-06-18"
   },
   {
    "id": "186-1",
    "word": "нЕндза",
    "meaning": "шкідник (людина)",
    "example": "",
    "date": "2025-09-20",
    "lookup": [
     "нендза, ненза"
    ]
   },
   {
    "id": "186-2",
    "word": "нЕздаль",
    "meaning": "нікудишня людина",
    "example": "",
    "date": "2025-09-20"
   },
   {
    "id": "200-1",
    "word": "дзЄбало",
    "meaning": "буркотун",
    "example": "",
    "date": "2025-11-17"
   },
   {
    "id": "224-1",
    "word": "знищОта",
    "meaning": "шкідник",
    "example": "",
    "date": "2026-05-15"
   },
   {
    "id": "225-1",
    "word": "фрАнца",
    "meaning": "погана людина",
    "example": "",
    "date": "2026-05-15"
   },
   {
    "id": "245-1",
    "word": "зачмЕлений",
    "meaning": "п'яний, одурманений",
    "example": "",
    "date": "2026-09-11"
   },
   {
    "id": "81-1",
    "word": "НаЮшився",
    "meaning": "образився, надувся",
    "example": "",
    "date": "2023-11-11"
   },
   {
    "id": "202-1",
    "word": "наЮшив сі",
    "meaning": "похнюпився, образився",
    "example": "",
    "date": "2025-11-23"
   },
   {
    "id": "262-1",
    "word": "наЮшитися",
    "meaning": "образитися",
    "example": "",
    "date": "2026-11-23"
   },
   {
    "id": "97-1",
    "word": "казИтисі",
    "meaning": "дуріти",
    "example": "",
    "date": "2023-12-21"
   },
   {
    "id": "97-2",
    "word": "варювАти",
    "meaning": "дуріти",
    "example": "",
    "date": "2023-12-21"
   },
   {
    "id": "97-3",
    "word": "робити збИтки",
    "meaning": "пакостити",
    "example": "",
    "date": "2023-12-21",
    "note": "Збитки — пустощі."
   },
   {
    "id": "20-1",
    "word": "звар'ювов",
    "meaning": "з'їхав з глузду, здурів",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "звар'ювати"
    ]
   },
   {
    "id": "20-2",
    "word": "сказивсі",
    "meaning": "здурів, сказився",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "219-1",
    "word": "дрочИти сі",
    "meaning": "дражнитися",
    "example": "",
    "date": "2026-04-18"
   },
   {
    "id": "174-1",
    "word": "публІка",
    "meaning": "розголос, напоказ",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "162-1",
    "word": "мицІя",
    "meaning": "(?) щось типу велике цабе, сенсація",
    "example": "",
    "date": "2025-08-03"
   },
   {
    "id": "hk-34",
    "word": "бицьо",
    "meaning": "вгодований",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-169",
    "word": "завидки берут",
    "meaning": "заздрість бере",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-195",
    "word": "захцянка",
    "meaning": "примха, бажання",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-204",
    "word": "збитошний",
    "meaning": "пустотливий",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-221",
    "word": "злостний",
    "meaning": "сердитий",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-278",
    "word": "кобіта, кобєта",
    "meaning": "жінка, дівчина",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-280",
    "word": "колєга",
    "meaning": "товариш",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-281",
    "word": "колєгувати",
    "meaning": "товаришувати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-282",
    "word": "колєжанка, коліжанка",
    "meaning": "товаришка",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-357",
    "word": "манталепа, мантилепа",
    "meaning": "неохайна або неуважна людина",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-365",
    "word": "мацьопство",
    "meaning": "малеча",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-404",
    "word": "нарваний",
    "meaning": "зухвалий",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-414",
    "word": "нендзний",
    "meaning": "нужденний",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-463",
    "word": "пелехатий",
    "meaning": "розкуйовджений",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-582",
    "word": "статечний",
    "meaning": "пристойний, поважний",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-634",
    "word": "фацет",
    "meaning": "парубок",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-656",
    "word": "хлоп",
    "meaning": "чоловік",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-711",
    "word": "шмаркач",
    "meaning": "зневажливо про недоростка",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "features",
  "title": "Ознаки й властивості",
  "rows": [
   {
    "id": "hk-488",
    "word": "поливана",
    "meaning": "вкрита емаллю",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-394",
    "word": "нагла",
    "meaning": "раптова",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-385",
    "word": "моцний",
    "meaning": "сильний, міцний",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-412",
    "word": "нездалий",
    "meaning": "непридатний, негожий",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-369",
    "word": "марудно",
    "meaning": "одноманітно",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-453",
    "word": "паскудно",
    "meaning": "погано",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-599",
    "word": "таний",
    "meaning": "дешевий",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-496",
    "word": "порозпукуваний",
    "meaning": "потрісканий",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-535",
    "word": "рімний",
    "meaning": "рівний",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-364",
    "word": "мацюпкий, мацьопкий",
    "meaning": "крихітний",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "play",
  "title": "Ігри та забави",
  "rows": [
   {
    "id": "277-1",
    "word": "зАбавка",
    "meaning": "іграшка",
    "example": "",
    "date": "2026-12-23"
   },
   {
    "id": "277-2",
    "word": "бАвлинка",
    "meaning": "гра",
    "example": "",
    "date": "2026-12-23"
   },
   {
    "id": "39-4",
    "word": "гулєти",
    "meaning": "танцювати",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "гуляти"
    ]
   },
   {
    "id": "39-5",
    "word": "бАвитисі",
    "meaning": "гратись",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "52-1",
    "word": "дАти джАсу",
    "meaning": "відірватися, тусуватися",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "hk-15",
    "word": "бальон",
    "meaning": "повітряна кулька або м’яч",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-27",
    "word": "батярувати",
    "meaning": "бешкетувати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-637",
    "word": "фіглі",
    "meaning": "жарти, витівки",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "words",
  "title": "У розмові",
  "rows": [
   {
    "id": "2-1",
    "word": "аливО",
    "meaning": "та де там",
    "example": "Я му казАла не лазь туда - аливО",
    "date": "2023-04-21"
   },
   {
    "id": "6-1",
    "word": "тадЕ",
    "meaning": "ні, та де там",
    "example": "далАс му Їсти? - тадЕ, не хтів",
    "date": "2023-04-21"
   },
   {
    "id": "9-1",
    "word": "аЯ",
    "meaning": "так (або ні)",
    "example": "Вже сти сі змучили? - аЯ (так)\nЗа кОго сти голусувАли, за Порошенка? - аЯ, за Порушенка... за Зеленского",
    "date": "2023-04-21"
   },
   {
    "id": "232-1",
    "word": "пек, пек тай запек",
    "meaning": "Вигук здивування чи несхвалення",
    "example": "- Я сама то принесла\n- Пек, та чо с не подзвонила, я б помогла\n- Він напився, зламав ніс\n- Пек, пек, пек, ото вар'ят",
    "date": "2026-08-02",
    "note": "Вар’ят — божевільний."
   },
   {
    "id": "120-1",
    "word": "пЕвно",
    "meaning": "мабуть або точно",
    "example": "«Певно нін бідний». «Певно шо так» — ясно, що так.",
    "date": "2024-03-20"
   },
   {
    "id": "35-1",
    "word": "най бУде",
    "meaning": "хай буде",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "74-1",
    "word": "Най",
    "meaning": "нехай, хай або не можна",
    "example": "\"Най го вдре\" - нехай його порве, але\n\"Най го\" - не чіпай його",
    "date": "2023-10-09"
   },
   {
    "id": "164-1",
    "word": "Най го",
    "meaning": "не чіпай його, облиш його",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "78-1",
    "word": "Іно",
    "meaning": "лише, тільки",
    "example": "\"Іно прийшлам\" - Я тільки щойно прийшла",
    "date": "2023-11-08"
   },
   {
    "id": "11-1",
    "word": "змУчиласі? віддихнИ си!",
    "meaning": "втомилася? Відпочинь собі",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "22-1",
    "word": "ходи сюда щось ти впомім",
    "meaning": "іди сюди, щось тобі розкажу",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "33-1",
    "word": "зачинАти",
    "meaning": "починати",
    "example": "Не зачинай ми туво - Давай, не починай мені тут",
    "date": "2023-04-21"
   },
   {
    "id": "36-1",
    "word": "вступисі від мене",
    "meaning": "іди геть",
    "example": "",
    "date": "2023-04-21",
    "lookup": [
     "ступитися"
    ]
   },
   {
    "id": "40-1",
    "word": "втікАй гет",
    "meaning": "іди геть, та не може цього бути",
    "example": "",
    "date": "2023-04-21",
    "note": "Гет — геть."
   },
   {
    "id": "43-1",
    "word": "я дЕ знаю",
    "meaning": "я не знаю",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "43-2",
    "word": "Де йдеш?",
    "meaning": "куди ідеш",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "56-1",
    "word": "Дивисі, видиш?",
    "meaning": "Глянь, бачиш?",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "85-1",
    "word": "хОйці",
    "meaning": "пестлива форма \"ходи сюди\"",
    "example": "",
    "date": "2023-12-07"
   },
   {
    "id": "103-1",
    "word": "дай си на спОкій",
    "meaning": "забий, не звертай уваги, не бери до голови",
    "example": "",
    "date": "2024-01-03"
   },
   {
    "id": "104-1",
    "word": "шо будь",
    "meaning": "що-небудь, аби що, ніяке",
    "example": "Та то є що будь - та це зовсім нікудишнє",
    "date": "2024-01-03",
    "note": "Шо — що."
   },
   {
    "id": "105-1",
    "word": "Ціхо, цісьо",
    "meaning": "тихо, тихенько",
    "example": "",
    "date": "2024-01-03",
    "lookup": [
     "ціхо (ціхутко)"
    ]
   },
   {
    "id": "147-1",
    "word": "Тіжкий трафунок",
    "meaning": "важкий випадок",
    "example": "",
    "date": "2025-01-14"
   },
   {
    "id": "147-2",
    "word": "Би ті шляк трафив",
    "meaning": "щоб тобі зле стало",
    "example": "",
    "date": "2025-01-14",
    "lookup": [
     "шляг(шляк) би тебе трафив"
    ]
   },
   {
    "id": "157-1",
    "word": "важИй",
    "meaning": "обережно",
    "example": "",
    "date": "2025-06-27",
    "lookup": [
     "важити"
    ]
   },
   {
    "id": "177-1",
    "word": "добре мав шо (корову вже продав)",
    "meaning": "добре/правильно зробив",
    "example": "",
    "date": "2025-08-20"
   },
   {
    "id": "217-1",
    "word": "примІром",
    "meaning": "наприклад",
    "example": "",
    "date": "2026-03-30"
   },
   {
    "id": "34-1",
    "word": "фист, фест",
    "meaning": "дуже, сильно",
    "example": "Такий фист мУдрий? - ти що, такий дуже розумний?",
    "date": "2023-04-21"
   },
   {
    "id": "45-1",
    "word": "тілько",
    "meaning": "лише, тільки",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "137-1",
    "word": "такє гі",
    "meaning": "наче, ніби, так ніби",
    "example": "Він такє гі вмер",
    "date": "2024-06-18"
   },
   {
    "id": "166-1",
    "word": "трафУнок",
    "meaning": "випадок",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "47-1",
    "word": "не гОден",
    "meaning": "не можу",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "47-2",
    "word": "бути годним",
    "meaning": "могти",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "30-1",
    "word": "я ті заб'ю",
    "meaning": "я тебе уб'ю",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "hk-2",
    "word": "алярм",
    "meaning": "тривога",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-3",
    "word": "алярмувати, галярмувати",
    "meaning": "здіймати тривогу",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-35",
    "word": "бігме",
    "meaning": "чесне слово",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-75",
    "word": "война",
    "meaning": "війна",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-128",
    "word": "дєкувати",
    "meaning": "дякувати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-160",
    "word": "житє",
    "meaning": "життя",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-193",
    "word": "зафундувати",
    "meaning": "пригостити власним коштом",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-212",
    "word": "здало би ся",
    "meaning": "треба, було б добре",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-237",
    "word": "їдно",
    "meaning": "байдуже, одне",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-378",
    "word": "міги",
    "meaning": "жести",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-421",
    "word": "но",
    "meaning": "але",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-428",
    "word": "обмова",
    "meaning": "плітки",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-462",
    "word": "пащекувати",
    "meaning": "грубо відповідати, огризатися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-525",
    "word": "раяти",
    "meaning": "радити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-548",
    "word": "саме головне",
    "meaning": "найголовніше",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-584",
    "word": "стидно, встидно",
    "meaning": "соромно",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-597",
    "word": "тагже",
    "meaning": "також",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-661",
    "word": "хоць",
    "meaning": "хоча",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-664",
    "word": "цалком",
    "meaning": "цілком",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-668",
    "word": "цвіркати в вочі",
    "meaning": "дорікати",
    "example": "",
    "source": "check"
   },
   {
    "id": "local-vaniaga",
    "word": "ваняга",
    "meaning": "гівно",
    "lookup": [
     "воняга"
    ],
    "source": "local"
   }
  ]
 },
 {
  "key": "where",
  "title": "Місце й напрямок",
  "rows": [
   {
    "id": "3-1",
    "word": "СюдА",
    "meaning": "сюди",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "3-2",
    "word": "СюдавО",
    "meaning": "ось сюди",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "3-3",
    "word": "ТудА",
    "meaning": "туди",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "3-4",
    "word": "ТудавО",
    "meaning": "ось туди",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "3-5",
    "word": "ТувО",
    "meaning": "це",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "3-6",
    "word": "ТутовО",
    "meaning": "ось це",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "3-7",
    "word": "ТойвО",
    "meaning": "цей",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "3-8",
    "word": "ТутойвО",
    "meaning": "ось цей",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "3-9",
    "word": "ТутО",
    "meaning": "тамто",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "3-10",
    "word": "Ту (тУта)",
    "meaning": "тут",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "7-1",
    "word": "ніґдЕ",
    "meaning": "ніде",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "66-1",
    "word": "Спід",
    "meaning": "низ",
    "example": "",
    "date": "2023-05-12"
   },
   {
    "id": "66-2",
    "word": "Спідсподу",
    "meaning": "знизу",
    "example": "",
    "date": "2023-05-12"
   },
   {
    "id": "125-1",
    "word": "надІв",
    "meaning": "вниз",
    "example": "",
    "date": "2024-05-12"
   },
   {
    "id": "139-1",
    "word": "вІдки",
    "meaning": "звідки",
    "example": "",
    "date": "2024-06-27"
   },
   {
    "id": "hk-122",
    "word": "границя",
    "meaning": "кордон, межа",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-136",
    "word": "долина",
    "meaning": "низ",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-269",
    "word": "керунок, кирунок",
    "meaning": "напрямок",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-311",
    "word": "криївка",
    "meaning": "потаємне сховище",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-396",
    "word": "надолину",
    "meaning": "униз",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-401",
    "word": "напоперек",
    "meaning": "навпростець",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-494",
    "word": "попри",
    "meaning": "повз, уздовж",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "verbs",
  "title": "Дії та рух",
  "rows": [
   {
    "id": "39-2",
    "word": "мАцати",
    "meaning": "торкатись",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "39-3",
    "word": "лАпати, лапАти",
    "meaning": "ловити",
    "example": "ПішОв з вУйком рИбу лАпати - Пішов з дядьком ловити рибу. Він ми не гОден злапАти - Він мене не може зловити",
    "date": "2023-04-21",
    "note": "Вуйко — брат матері. Злапати — зловити."
   },
   {
    "id": "100-3",
    "word": "лапАти сі",
    "meaning": "триматися, схопитися",
    "example": "",
    "date": "2024-01-01"
   },
   {
    "id": "44-1",
    "word": "вИдіти",
    "meaning": "бачити",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "44-2",
    "word": "вздрІв",
    "meaning": "побачив",
    "example": "Пішов ду лІсу, вздрІв вовкА аж вклєк - Пішов до лісу, побачив вовка аж закляк",
    "date": "2023-04-21"
   },
   {
    "id": "80-1",
    "word": "ВздрІти",
    "meaning": "побачити, замітити",
    "example": "",
    "date": "2023-11-08"
   },
   {
    "id": "198-1",
    "word": "глИпнути",
    "meaning": "глянути",
    "example": "",
    "date": "2025-10-19"
   },
   {
    "id": "234-1",
    "word": "зИркнув",
    "meaning": "глянув (кинув поглядом)",
    "example": "",
    "date": "2026-08-02"
   },
   {
    "id": "127-1",
    "word": "Ися",
    "meaning": "дивися",
    "example": "",
    "date": "2024-05-12"
   },
   {
    "id": "146-1",
    "word": "невидко",
    "meaning": "не виднося",
    "example": "",
    "date": "2025-01-09"
   },
   {
    "id": "149-1",
    "word": "Зазирати",
    "meaning": "заглядати",
    "example": "",
    "date": "2025-04-03"
   },
   {
    "id": "80-2",
    "word": "ЗдИбати",
    "meaning": "зустріти",
    "example": "",
    "date": "2023-11-08",
    "note": "У звіреному списку також у значенні «знайти»."
   },
   {
    "id": "80-3",
    "word": "ЗдибАтися",
    "meaning": "зустрічатися",
    "example": "",
    "date": "2023-11-08"
   },
   {
    "id": "199-1",
    "word": "здибАтисі",
    "meaning": "зустрічатися",
    "example": "",
    "date": "2025-10-19"
   },
   {
    "id": "199-2",
    "word": "здИбатисі",
    "meaning": "зустрітися",
    "example": "",
    "date": "2025-10-19",
    "lookup": [
     "здибати (ся)"
    ]
   },
   {
    "id": "41-1",
    "word": "говОру",
    "meaning": "говорю",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "41-2",
    "word": "вповідАю",
    "meaning": "розказую",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "55-1",
    "word": "пам'єтАю",
    "meaning": "пам'ятаю",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "60-1",
    "word": "бІдкатисі",
    "meaning": "жалітися",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "62-1",
    "word": "дрАпати",
    "meaning": "тікати",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "62-2",
    "word": "царАпати",
    "meaning": "дряпнути",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "49-1",
    "word": "прифастригувАтисі",
    "meaning": "пристосуватися",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "143-1",
    "word": "Нагальоп",
    "meaning": "нашвидкоруч",
    "example": "",
    "date": "2025-01-04"
   },
   {
    "id": "150-1",
    "word": "нАступсі (посунсі)",
    "meaning": "посунся",
    "example": "",
    "date": "2025-04-05"
   },
   {
    "id": "151-1",
    "word": "Чо сі кєгниш",
    "meaning": "чого ти так повільно йдеш (чому тягнешся)",
    "example": "",
    "date": "2025-04-05"
   },
   {
    "id": "172-1",
    "word": "жиє",
    "meaning": "живе",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "218-1",
    "word": "віднАдити",
    "meaning": "відмовити від чогось, переконати не робити",
    "example": "",
    "date": "2026-03-30"
   },
   {
    "id": "247-1",
    "word": "начинАти",
    "meaning": "починати",
    "example": "",
    "date": "2026-09-17"
   },
   {
    "id": "250-1",
    "word": "повОле",
    "meaning": "повільно",
    "example": "",
    "date": "2026-09-27"
   },
   {
    "id": "253-1",
    "word": "звивАтисі",
    "meaning": "рухатися",
    "example": "",
    "date": "2026-10-01"
   },
   {
    "id": "50-7",
    "word": "на пальцох",
    "meaning": "на носочках",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "254-1",
    "word": "дЕрти сі",
    "meaning": "битися",
    "example": "вони сі друт - вони б’ються\nне дрисі з ним - не бийся з ним",
    "date": "2026-10-18"
   },
   {
    "id": "259-1",
    "word": "галь-паль",
    "meaning": "як-небудь",
    "example": "",
    "date": "2026-11-15"
   },
   {
    "id": "260-1",
    "word": "бЕштати",
    "meaning": "лаяти, ганити, сварити",
    "example": "",
    "date": "2026-11-15"
   },
   {
    "id": "hk-9",
    "word": "бадати",
    "meaning": "перевіряти",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-64",
    "word": "вилапати",
    "meaning": "виловити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-143",
    "word": "драпака дати",
    "meaning": "утекти",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-152",
    "word": "жалувати",
    "meaning": "жаліти, плакати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-161",
    "word": "з'юджувати",
    "meaning": "підбурювати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-162",
    "word": "з'юдити",
    "meaning": "підбурити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-168",
    "word": "завидіти",
    "meaning": "заздрити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-181",
    "word": "закимарити",
    "meaning": "задрімати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-198",
    "word": "зашпортатися",
    "meaning": "спіткнутися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-200",
    "word": "збадати",
    "meaning": "дослідити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-209",
    "word": "зворохобити",
    "meaning": "розворушити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-211",
    "word": "згаратати",
    "meaning": "розтрощити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-218",
    "word": "злакомитися",
    "meaning": "спокуситися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-220",
    "word": "злапатися",
    "meaning": "упійматися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-222",
    "word": "змнєцкати",
    "meaning": "зім’яти",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-224",
    "word": "зобачити",
    "meaning": "побачити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-227",
    "word": "зрихтувати",
    "meaning": "полагодити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-240",
    "word": "йойкати",
    "meaning": "скрикувати, плакати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-284",
    "word": "колисати",
    "meaning": "колихати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-292",
    "word": "копати",
    "meaning": "вдаряти ногою",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-339",
    "word": "лупати",
    "meaning": "розбивати, розламувати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-376",
    "word": "микати",
    "meaning": "скубти",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-380",
    "word": "міти",
    "meaning": "уміти",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-381",
    "word": "мішати",
    "meaning": "заважати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-399",
    "word": "накавуляти",
    "meaning": "нерозбірливо написати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-400",
    "word": "наладувати",
    "meaning": "навантажити",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-402",
    "word": "напудити, напудитися",
    "meaning": "налякати, злякатися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-424",
    "word": "нурнути",
    "meaning": "пірнути",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-432",
    "word": "обходити",
    "meaning": "доглядати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-448",
    "word": "пантрувати",
    "meaning": "стерегти, наглядати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-465",
    "word": "перепудити, перепудитися",
    "meaning": "сильно налякати, злякатися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-487",
    "word": "полакомитися",
    "meaning": "спокуситися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-493",
    "word": "пом'яцкати",
    "meaning": "пом’яти",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-498",
    "word": "поспацируватися, пошпаціруватися",
    "meaning": "прогулятися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-500",
    "word": "потрафити",
    "meaning": "зуміти",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-560",
    "word": "скулитися",
    "meaning": "згорбитися, зігнутися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-562",
    "word": "скоботати, скуботати",
    "meaning": "лоскотати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-575",
    "word": "спацер, шпацір",
    "meaning": "піша прогулянка",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-576",
    "word": "спацерувати, шпацирувати",
    "meaning": "прогулюватися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-580",
    "word": "спудитися",
    "meaning": "злякатися",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-665",
    "word": "цапки",
    "meaning": "рачки",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-667",
    "word": "цафати",
    "meaning": "рухатися назад",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-679",
    "word": "цьомати",
    "meaning": "цілувати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-708",
    "word": "шолопатися",
    "meaning": "чистити пір’я, довго перебирати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-734",
    "word": "юдити",
    "meaning": "підбурювати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-119",
    "word": "ґигнути",
    "meaning": "померти",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-473",
    "word": "підоймити",
    "meaning": "підняти",
    "example": "",
    "source": "check"
   },
   {
    "id": "156-1",
    "word": "лИгнути",
    "meaning": "ковтнути",
    "example": "",
    "date": "2025-06-18"
   },
   {
    "id": "231-1",
    "word": "мрУґати",
    "meaning": "підморгувати",
    "example": "",
    "date": "2026-07-29"
   },
   {
    "id": "hk-733",
    "word": "щикати",
    "meaning": "гикати",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "count",
  "title": "Лічба й кількість",
  "rows": [
   {
    "id": "5-1",
    "word": "Як рахували",
    "meaning": "Числівники від одного до ста",
    "example": "їдЕн, два, три, штири, п'єть шість, сім, вісім, дев'єть, десіть, єдинайціть, дванайціть...двайціть, трийціть, сорок, п'єдисєть, шісдисєть, сімдесєть, вісімдесєть, девядисєть, сто",
    "date": "2023-04-21",
    "lookup": [
     "їдинайціть"
    ]
   },
   {
    "id": "21-1",
    "word": "Дві відрі, три яйци",
    "meaning": "Два відра, три яйця",
    "example": "Дві відрі, Три яйци",
    "date": "2023-04-21"
   },
   {
    "id": "29-1",
    "word": "ніц",
    "meaning": "нічого",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "29-2",
    "word": "ніц ані-ані",
    "meaning": "зовсім нічого",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "29-3",
    "word": "чуть",
    "meaning": "трішки, майже",
    "example": "Чуть сі не зАбив",
    "date": "2023-04-21"
   },
   {
    "id": "29-4",
    "word": "чуть-чуть",
    "meaning": "зовсім трішки",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "29-5",
    "word": "капку",
    "meaning": "дуже мало",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "46-1",
    "word": "кілько?",
    "meaning": "скільки?",
    "example": "",
    "date": "2023-04-21"
   },
   {
    "id": "138-1",
    "word": "востАтна",
    "meaning": "остання",
    "example": "",
    "date": "2024-06-27"
   },
   {
    "id": "255-1",
    "word": "нАніц",
    "meaning": "до нуля, зовсім, повністю",
    "example": "",
    "date": "2026-11-01"
   },
   {
    "id": "hk-242",
    "word": "кавалок",
    "meaning": "шматок",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-470",
    "word": "півтрета",
    "meaning": "два з половиною",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-471",
    "word": "півчварта",
    "meaning": "три з половиною",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "forms",
  "title": "Як будуємо фрази",
  "rows": [
   {
    "id": "13-1",
    "word": "ми",
    "meaning": "мені",
    "example": "Дай ми соли - дай мені солі",
    "date": "2023-04-21"
   },
   {
    "id": "13-2",
    "word": "ти",
    "meaning": "тобі",
    "example": "Ходи сюда, дам ти хліба",
    "date": "2023-04-21"
   },
   {
    "id": "13-3",
    "word": "ті",
    "meaning": "тебе",
    "example": "Би ті шляк трафив - щоб тебе трафив шляк",
    "date": "2023-04-21"
   },
   {
    "id": "14-1",
    "word": "Він",
    "meaning": "го, него, му, йму, ємУ",
    "example": "Р.В. го, него. Не бий го. Відчиписі від него\nД.В. му, йму, ємУ\nЗ.В. го, йго\nО.В. ним\nМ.В на нім",
    "date": "2023-04-21"
   },
   {
    "id": "15-1",
    "word": "Вона",
    "meaning": "ї, неї, нив, ню",
    "example": "Р.В ї, неї\nД.В. ї\nЗ.В . ї\nО.В нив. Взєв си ґавулю, тай впиріщив нив по курові\nМ.В ню. Найшов гілку тай виліз на ню.",
    "date": "2023-04-21"
   },
   {
    "id": "18-1",
    "word": "Оксана й Наталя",
    "meaning": "Як змінюються імена",
    "example": "Давальний відмінок - Оксані, Натали\nЗнахідний відмінок - Оксану, Оксаню, Наталю\nОрудний відмінок - Оксанов, Натальов\nМісцевий - На Оксані, На Натали\nКличний - Оксаню, Наталю",
    "date": "2023-04-21"
   },
   {
    "id": "19-1",
    "word": "би, жи би",
    "meaning": "щоб",
    "example": "Би с ти знали - щоб ви знали",
    "date": "2023-04-21"
   },
   {
    "id": "19-2",
    "word": "гі",
    "meaning": "як",
    "example": "Він йшов такє гі п'єний - Він йшов як/ніби п'яний",
    "date": "2023-04-21"
   },
   {
    "id": "31-1",
    "word": "лЮб’ю, рОб’ю",
    "meaning": "люблю, роблю",
    "example": "лЮб'ю - люблю\nрОб'ю - роблю",
    "date": "2023-04-21"
   },
   {
    "id": "251-2",
    "word": "Я сі вмию",
    "meaning": "я помиюся",
    "example": "",
    "date": "2026-09-28"
   },
   {
    "id": "251-3",
    "word": "Я ті вмию",
    "meaning": "я тебе помию",
    "example": "",
    "date": "2026-09-28"
   },
   {
    "id": "252-1",
    "word": "си",
    "meaning": "собі",
    "example": "",
    "date": "2026-09-28"
   },
   {
    "id": "hk-387",
    "word": "мя",
    "meaning": "мене",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-551",
    "word": "свому",
    "meaning": "своєму",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-552",
    "word": "сего",
    "meaning": "цього",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-553",
    "word": "сей",
    "meaning": "цей",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "belief",
  "title": "Вірування й примовки",
  "rows": [
   {
    "id": "148-1",
    "word": "Йдіть вроки на потоки",
    "meaning": "скидання вроків",
    "example": "",
    "date": "2025-01-18"
   },
   {
    "id": "148-2",
    "word": "Куди дуля туди дим",
    "meaning": "відганяння вогню і диму від себе в іншу сторону",
    "example": "",
    "date": "2025-01-18"
   },
   {
    "id": "165-1",
    "word": "Ми ворожка ворожила як не вмру то буду жила м",
    "meaning": "мені ворожка ворожила що як не помру то житиму",
    "example": "",
    "date": "2025-08-18"
   },
   {
    "id": "144-1",
    "word": "Блуд",
    "meaning": "Той, хто збиває людину з дороги",
    "example": "Ще в нашому селі жив Блуд. Не той, що вселяється в блудниць, а той, який забирає у тебе просторову орієнтацію, і ти забуваєш, де ти, звідки й куди йдеш.",
    "date": "2025-01-04"
   }
  ]
 },
 {
  "key": "kin",
  "title": "Родина й імена",
  "rows": [
   {
    "id": "hk-72",
    "word": "Владзьо",
    "meaning": "Володимир",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-87",
    "word": "вуйна",
    "meaning": "дружина маминого брата",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-97",
    "word": "Генка",
    "meaning": "Євгенія",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-225",
    "word": "Зоська",
    "meaning": "Софія",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-233",
    "word": "Їван",
    "meaning": "Іван",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-587",
    "word": "стрийко, стрий",
    "meaning": "татів брат",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-588",
    "word": "стрийна",
    "meaning": "дружина татового брата",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-629",
    "word": "фамілія",
    "meaning": "прізвище, родина, рідня",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-630",
    "word": "фаміліянт",
    "meaning": "родич",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-680",
    "word": "цьотка, цьоця",
    "meaning": "тітка",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-681",
    "word": "челядь",
    "meaning": "члени родини",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-692",
    "word": "шваґро, швагро",
    "meaning": "чоловік сестри",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "craft",
  "title": "Праця й ремесла",
  "rows": [
   {
    "id": "hk-59",
    "word": "васервага",
    "meaning": "будівельний рівень",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-120",
    "word": "ґлянц",
    "meaning": "блиск, чистота",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-223",
    "word": "знякати, жнякати",
    "meaning": "прати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-301",
    "word": "крамар",
    "meaning": "продавець у крамниці",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-327",
    "word": "лата",
    "meaning": "поперечна жердина або брус",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-398",
    "word": "наймитися",
    "meaning": "найнятися на роботу",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-433",
    "word": "обценьки, вобценьки",
    "meaning": "кліщі для витягування цвяхів",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-455",
    "word": "патик",
    "meaning": "палиця, шматок дерева на розпал",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-456",
    "word": "патичок",
    "meaning": "паличка",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-505",
    "word": "припасувати",
    "meaning": "приміряти",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-561",
    "word": "склеп",
    "meaning": "крамниця",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-569",
    "word": "смарувати, шмарувати",
    "meaning": "мастити, змащувати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-633",
    "word": "фастригувати",
    "meaning": "зшивати тимчасовими стібками",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-653",
    "word": "фушерка",
    "meaning": "недбало виконана робота",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-666",
    "word": "цапок",
    "meaning": "підставка для пиляння дров",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-703",
    "word": "шматяр",
    "meaning": "торговець ганчір’ям",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-705",
    "word": "шмір",
    "meaning": "дьоготь",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-706",
    "word": "шмірувати",
    "meaning": "мастити дьогтем",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "road",
  "title": "Дорога й транспорт",
  "rows": [
   {
    "id": "hk-537",
    "word": "ровер",
    "meaning": "велосипед",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-583",
    "word": "стація",
    "meaning": "залізнична станція",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-640",
    "word": "фіра",
    "meaning": "віз, підвода",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-641",
    "word": "фірман",
    "meaning": "візник",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-723",
    "word": "штрика, штрека",
    "meaning": "залізниця",
    "example": "",
    "source": "check"
   }
  ]
 },
 {
  "key": "rites",
  "title": "Свята й обряди",
  "rows": [
   {
    "id": "hk-13",
    "word": "баль",
    "meaning": "бал, святкування, гостина",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-14",
    "word": "балюватися",
    "meaning": "святкувати, гостювати",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-127",
    "word": "дефіляда",
    "meaning": "парад",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-163",
    "word": "забава",
    "meaning": "свято, танці",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-239",
    "word": "їмосць",
    "meaning": "дружина священника",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-247",
    "word": "казання",
    "meaning": "церковна проповідь",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-261",
    "word": "катафельок",
    "meaning": "катафалк, смертне ложе",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-309",
    "word": "крижмо",
    "meaning": "полотно, у яке загортають дитину під час хрещення",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-314",
    "word": "ксьондз",
    "meaning": "священник",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-352",
    "word": "маїти",
    "meaning": "прикрашати зеленню на Зелені свята",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-353",
    "word": "май",
    "meaning": "зелень для прикрашання обійстя, також травень",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-410",
    "word": "небіжчик",
    "meaning": "покійник",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-451",
    "word": "парастас",
    "meaning": "поминальне богослужіння",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-502",
    "word": "празник",
    "meaning": "свято",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-504",
    "word": "презент",
    "meaning": "подарунок",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-624",
    "word": "трумбло",
    "meaning": "труна",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-710",
    "word": "шопка",
    "meaning": "різдвяний вертеп",
    "example": "",
    "source": "check"
   },
   {
    "id": "hk-727",
    "word": "штунда",
    "meaning": "сектант (зневажливо)",
    "example": "",
    "source": "check"
   }
  ]
 }
]
