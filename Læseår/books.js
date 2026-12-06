// =====================================================
//  HER RETTER DU DINE BØGER
//  Én linje pr. bog. Datoen skrives som ÅÅÅÅ-MM-DD.
//  Rating er 1-5 (kan udelades).
// =====================================================
const YEAR = 2026;
const GOAL = 18;

const BOOKS = [
  { title: 'Sapiens', author: 'Yuval Noah Harari', pages: 512, finished: '2026-01-12', rating: 5 },
  { title: 'Atomic Habits', author: 'James Clear', pages: 320, finished: '2026-01-29', rating: 4 },
  { title: '1984', author: 'George Orwell', pages: 328, finished: '2026-02-09', rating: 5 },
  { title: 'Dune', author: 'Frank Herbert', pages: 612, finished: '2026-03-11', rating: 5 },
  { title: 'Hobbitten', author: 'J.R.R. Tolkien', pages: 310, finished: '2026-03-25', rating: 4 },
  { title: 'Educated', author: 'Tara Westover', pages: 352, finished: '2026-04-08', rating: 4 },
  { title: 'Project Hail Mary', author: 'Andy Weir', pages: 476, finished: '2026-06-20', rating: 5 },
];

// Det, du læser lige nu. Skriv  const READING = null;  hvis du ikke læser noget.
const READING = { title: 'Dracula', author: 'Bram Stoker', pages: 418, read: 190 };

// Når vi har sat Notion-forbindelsen op, skal adressen stå her.
// Lad den være tom, så bruges listen ovenfor.
const NOTION_URL = '';
