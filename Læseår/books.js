// =====================================================
//  YEAR og GOAL ændrer du her.
//  Bøgerne herunder er hentet fra din Notion-eksport.
//  Når du har sat Notion-forbindelsen op (NOTION_URL),
//  bruges listen kun, hvis Notion ikke svarer.
// =====================================================
const YEAR = 2026;
const GOAL = 18;

// Indsæt adressen fra din Cloudflare Worker her (lad den være tom indtil da)
const NOTION_URL = '';

// Færdige bøger. "finished" = dato (ÅÅÅÅ-MM-DD). Hvis datoen mangler, bruges "years".
const BOOKS = [
  { title: "Ikigai", author: "Héctor Garcia", pages: 208, rating: 4, finished: "2020-12-13" },
  { title: "What Every Body Is Saying", author: "Joe Navarro", pages: 234, rating: 4, finished: "2021-01-14" },
  { title: "The 4 Hour Workweek", author: "Tim Feriss", pages: 416, rating: 4, finished: "2021-02-01" },
  { title: "Rich Dad Poor Dad", author: "Robert T. Kiyosaki", pages: 354, rating: 5, finished: "2021-11-17" },
  { title: "The 6 Pillars of Self-Esteem", author: "Nathaniel Branden", pages: 368, rating: 2, finished: "2021-11-22" },
  { title: "The 12 Week Year", author: "Brian P. Moran", pages: 208, rating: 5, finished: "2021-11-28" },
  { title: "The Alchemist", author: "Paulo Coelho", pages: 192, rating: 4, finished: "2021-12-07" },
  { title: "Unfu*k Yourself", author: "Gary J. Bishop", pages: 224, rating: 5, finished: "2021-12-19" },
  { title: "Why We Sleep", author: "Matthew Walker", pages: 368, rating: 4, finished: "2022-01-03" },
  { title: "Eat That Frog", author: "Brian Tracy", pages: 144, rating: 3, finished: "2022-01-07" },
  { title: "The Oxygen Advantage", author: "Patrick McKeown", pages: 384, rating: 4, finished: "2022-01-11" },
  { title: "Succes Habits", author: "Napoleon Hill", pages: 240, rating: 3, finished: "2022-01-23" },
  { title: "Barking Up The Wrong Tree", author: "Eric Barker", pages: 320, rating: 4, finished: "2022-02-05" },
  { title: "The Energy Paradox", author: "MD Gundry", pages: 336, rating: 3, finished: "2022-02-10" },
  { title: "The Wim Hof Method", author: "Wim Hof", pages: 320, rating: 3, finished: "2022-04-15" },
  { title: "The Almanack of Naval Ravikant", author: "Eric Jorgenson", pages: 242, rating: 5, finished: "2022-07-28" },
  { title: "The Secret", author: "Rhonda Byrne", pages: 240, rating: 2, finished: "2022-07-29" },
  { title: "The 21 Success Secrets", author: "Brian Tracy", pages: 96, rating: 2, finished: "2022-08-18" },
  { title: "Atomic habits", author: "James Clear", pages: 300, rating: 5, finished: "2023-08-15" },
  { title: "She Comes First", author: "Ian Kerner", pages: 240, rating: 3, finished: "2025-02-09" },
  { title: "Dopamine Nation", author: "Dr. Anna Lembke", pages: 304, rating: 4, finished: "2025-06-17" },
  { title: "How to Win Friends and Influence People", author: "Dale Garnergie", pages: 320, rating: 4, finished: "2025-06-18" },
  { title: "Red Rising", author: "Pierce Brown", pages: 400, rating: 5, finished: "2025-07-02" },
  { title: "The Little Book of Life Skills", author: "Erin Zammett Ruddy", pages: 272, rating: 1, finished: "2025-07-19" },
  { title: "The Five People You Meet in Heaven", author: "Mitch Albom", pages: 322, rating: 3, finished: "2026-01-10" },
  { title: "Golden Son", author: "Pierce Brown", pages: 464, rating: 5, finished: "2026-01-15" },
  { title: "Piranesi", author: "Susanna Clarke", pages: 272, rating: 5, finished: "2026-03-30" },
  { title: "Morning Star", author: "Pierce Brown", pages: 544, rating: 5, finished: "2026-04-24" },
  { title: "Project Hail Mary", author: "Andy Weir", pages: 496, rating: 3, finished: "2026-05-20" },
  { title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", pages: 352, rating: 5, finished: "2026-06-02" },
  { title: "12 Rules for Life", author: "Jordan B. Peterson", pages: 448, rating: 4, finished: "2026-06-06" },
  { title: "Factfulness", author: "Hans Rosling", pages: 352, rating: 4, finished: "2026-09-09" },
  { title: "Finite and Infinite Games", author: "James Carse", pages: 160, rating: 2, finished: "2026-09-11" },
  { title: "Nudge", author: "Richard H. Thaler, Cass R. Sunstein", pages: 384, rating: 5, finished: "2026-10-20" },
  { title: "The Art of Seduction", author: "Robert Greene", pages: 224, rating: 3, finished: "2026-11-06" },
  { title: "Think and Grow Rich", author: "Napoleon Hill", pages: 302, rating: 3, years: ["2024"] },
  { title: "1984", author: "George Orwell", pages: 336, rating: 5, years: ["2024"] },
  { title: "Harry Potter and the Chamber of Secrets", author: "J.K. Rowling", pages: 384, rating: 4, years: ["2026"] },
];

// Bøger, du læser nu ("read" = antal sider læst)
const READING = [
  { title: "Never Split the Difference", author: "Chris Voss", pages: 288, read: 100 },
  { title: "Meditations", author: "Marcus Aurelius", pages: 304, read: 10 },
  { title: "The Master and Margarita", author: "Mikhail Bulkagov", pages: 448, read: 95 },
  { title: "Harry Potter and the Prisoner of Azkaban", author: "J.K. Rowling", pages: 480, read: 40 },
];
