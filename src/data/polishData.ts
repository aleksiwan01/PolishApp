export type CategoryId = 'animals' | 'food' | 'colors' | 'home' | 'nature' | 'vehicles';

export interface Category {
  id: CategoryId;
  label: string;
  english: string;
  emoji: string;
  accent: string;
  softBg: string;
}

export interface WordItem {
  id: string;
  word: string;
  english: string;
  category: CategoryId;
  emoji?: string;
  colorHex?: string;
  colorStroke?: string;
  sentence: string;
  isPlural?: boolean;
}

export interface PolishLetter {
  upper: string;
  lower: string;
  speechName: string;
  word: string;
  english: string;
  emoji: string;
  isSpecial: boolean;
  position: 'start' | 'inside';
  accent: string;
  softBg: string;
}

export interface StickerReward {
  id: string;
  starsRequired: number;
  emoji: string;
  title: string;
}

export interface SentenceItem {
  id: string;
  words: [string, string, string];
  scene: string;
  english: string;
  accent: string;
  softBg: string;
}

export const POLISH_DIACRITICS = new Set([
  'ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż',
  'Ą', 'Ć', 'Ę', 'Ł', 'Ń', 'Ó', 'Ś', 'Ź', 'Ż',
]);

export const CATEGORIES: Category[] = [
  { id: 'animals', label: 'Zwierzęta', english: 'Animals', emoji: '🐾', accent: '#F07D2D', softBg: '#FFF3E4' },
  { id: 'food', label: 'Jedzenie', english: 'Food', emoji: '🍓', accent: '#E8486B', softBg: '#FFEAF0' },
  { id: 'colors', label: 'Kolory', english: 'Colours', emoji: '🎨', accent: '#8A56E2', softBg: '#F3EBFF' },
  { id: 'home', label: 'Dom i Zabawki', english: 'Home & Toys', emoji: '🧸', accent: '#1282A2', softBg: '#E5F5FA' },
  { id: 'nature', label: 'Przyroda', english: 'Nature', emoji: '🌈', accent: '#129B75', softBg: '#E6F9F2' },
  { id: 'vehicles', label: 'Pojazdy', english: 'Vehicles', emoji: '🚂', accent: '#D68C09', softBg: '#FFF7DE' },
];

export const WORDS: WordItem[] = [
  { id: 'kot', word: 'kot', english: 'cat', category: 'animals', emoji: '🐱', sentence: 'Kot robi miau!' },
  { id: 'pies', word: 'pies', english: 'dog', category: 'animals', emoji: '🐶', sentence: 'Pies robi hau, hau!' },
  { id: 'zaba', word: 'żaba', english: 'frog', category: 'animals', emoji: '🐸', sentence: 'Żaba skacze hop, hop!' },
  { id: 'krolik', word: 'królik', english: 'rabbit', category: 'animals', emoji: '🐰', sentence: 'Królik lubi marchewkę!' },
  { id: 'kaczka', word: 'kaczka', english: 'duck', category: 'animals', emoji: '🦆', sentence: 'Kaczka robi kwa, kwa!' },
  { id: 'krowa', word: 'krowa', english: 'cow', category: 'animals', emoji: '🐮', sentence: 'Krowa robi muu!' },
  { id: 'swinka', word: 'świnka', english: 'piggy', category: 'animals', emoji: '🐷', sentence: 'Świnka robi chrum, chrum!' },
  { id: 'slon', word: 'słoń', english: 'elephant', category: 'animals', emoji: '🐘', sentence: 'Słoń ma długą trąbę!' },
  { id: 'slimak', word: 'ślimak', english: 'snail', category: 'animals', emoji: '🐌', sentence: 'Ślimak ma swój domek!' },
  { id: 'kon', word: 'koń', english: 'horse', category: 'animals', emoji: '🐴', sentence: 'Koń robi iha, iha!' },
  { id: 'motyl', word: 'motyl', english: 'butterfly', category: 'animals', emoji: '🦋', sentence: 'Motyl pięknie lata!' },
  { id: 'ryba', word: 'ryba', english: 'fish', category: 'animals', emoji: '🐟', sentence: 'Ryba pływa w wodzie!' },

  { id: 'jablko', word: 'jabłko', english: 'apple', category: 'food', emoji: '🍎', sentence: 'Jabłko jest chrupiące!' },
  { id: 'banan', word: 'banan', english: 'banana', category: 'food', emoji: '🍌', sentence: 'Żółty banan jest słodki!' },
  { id: 'truskawka', word: 'truskawka', english: 'strawberry', category: 'food', emoji: '🍓', sentence: 'Truskawka jest pyszna!' },
  { id: 'chleb', word: 'chleb', english: 'bread', category: 'food', emoji: '🍞', sentence: 'Świeży chleb na śniadanie!' },
  { id: 'ser', word: 'ser', english: 'cheese', category: 'food', emoji: '🧀', sentence: 'Myszka lubi żółty ser!' },
  { id: 'mleko', word: 'mleko', english: 'milk', category: 'food', emoji: '🥛', sentence: 'Pijemy ciepłe mleko!' },
  { id: 'lody', word: 'lody', english: 'ice cream', category: 'food', emoji: '🍦', sentence: 'Lody są zimne i słodkie!', isPlural: true },
  { id: 'paczek', word: 'pączek', english: 'donut', category: 'food', emoji: '🍩', sentence: 'Pączek ma słodki lukier!' },

  { id: 'czerwony', word: 'czerwony', english: 'red', category: 'colors', colorHex: '#EF476F', sentence: 'Czerwony jak truskawka!' },
  { id: 'niebieski', word: 'niebieski', english: 'blue', category: 'colors', colorHex: '#1982C4', sentence: 'Niebieski jak niebo!' },
  { id: 'zolty', word: 'żółty', english: 'yellow', category: 'colors', colorHex: '#FFD166', sentence: 'Żółty jak słońce!' },
  { id: 'zielony', word: 'zielony', english: 'green', category: 'colors', colorHex: '#2BB673', sentence: 'Zielony jak żaba!' },
  { id: 'pomaranczowy', word: 'pomarańczowy', english: 'orange', category: 'colors', colorHex: '#FF8C42', sentence: 'Pomarańczowy jak marchewka!' },
  { id: 'rozowy', word: 'różowy', english: 'pink', category: 'colors', colorHex: '#FF7EB6', sentence: 'Różowy jak świnka!' },
  { id: 'fioletowy', word: 'fioletowy', english: 'purple', category: 'colors', colorHex: '#9B5DE5', sentence: 'Fioletowy jak śliwka!' },
  { id: 'bialy', word: 'biały', english: 'white', category: 'colors', colorHex: '#FFFFFF', colorStroke: '#C9D6E5', sentence: 'Biały jak chmurka!' },

  { id: 'dom', word: 'dom', english: 'house', category: 'home', emoji: '🏠', sentence: 'To jest nasz przytulny dom!' },
  { id: 'lozko', word: 'łóżko', english: 'bed', category: 'home', emoji: '🛏️', sentence: 'W łóżku słodko śpimy!' },
  { id: 'pilka', word: 'piłka', english: 'ball', category: 'home', emoji: '⚽', sentence: 'Piłka skacze wysoko!' },
  { id: 'mis', word: 'miś', english: 'teddy bear', category: 'home', emoji: '🧸', sentence: 'Miś lubi się przytulać!' },
  { id: 'ksiazka', word: 'książka', english: 'book', category: 'home', emoji: '📖', sentence: 'Czytamy fajną książkę!' },
  { id: 'lyzka', word: 'łyżka', english: 'spoon', category: 'home', emoji: '🥄', sentence: 'Łyżką jemy zupę!' },
  { id: 'buty', word: 'buty', english: 'shoes', category: 'home', emoji: '👟', sentence: 'Zakładamy buty na spacer!', isPlural: true },
  { id: 'beben', word: 'bęben', english: 'drum', category: 'home', emoji: '🥁', sentence: 'Bęben robi bum, bum!' },

  { id: 'slonce', word: 'słońce', english: 'sun', category: 'nature', emoji: '☀️', sentence: 'Słońce jasno świeci!' },
  { id: 'ksiezyc', word: 'księżyc', english: 'moon', category: 'nature', emoji: '🌙', sentence: 'Księżyc świeci w nocy!' },
  { id: 'gwiazda', word: 'gwiazda', english: 'star', category: 'nature', emoji: '⭐', sentence: 'Gwiazda mruga na niebie!' },
  { id: 'chmura', word: 'chmura', english: 'cloud', category: 'nature', emoji: '☁️', sentence: 'Chmura płynie po niebie!' },
  { id: 'deszcz', word: 'deszcz', english: 'rain', category: 'nature', emoji: '🌧️', sentence: 'Deszcz robi kap, kap!' },
  { id: 'tecza', word: 'tęcza', english: 'rainbow', category: 'nature', emoji: '🌈', sentence: 'Tęcza ma dużo kolorów!' },
  { id: 'kwiat', word: 'kwiat', english: 'flower', category: 'nature', emoji: '🌸', sentence: 'Kwiat pięknie pachnie!' },
  { id: 'drzewo', word: 'drzewo', english: 'tree', category: 'nature', emoji: '🌳', sentence: 'Drzewo ma zielone liście!' },

  { id: 'auto', word: 'auto', english: 'car', category: 'vehicles', emoji: '🚗', sentence: 'Auto robi brum, brum!' },
  { id: 'pociag', word: 'pociąg', english: 'train', category: 'vehicles', emoji: '🚂', sentence: 'Pociąg robi ciuch, ciuch!' },
  { id: 'samolot', word: 'samolot', english: 'plane', category: 'vehicles', emoji: '✈️', sentence: 'Samolot leci wysoko!' },
  { id: 'rower', word: 'rower', english: 'bike', category: 'vehicles', emoji: '🚲', sentence: 'Rower ma dzwonek dzyń, dzyń!' },
  { id: 'autobus', word: 'autobus', english: 'bus', category: 'vehicles', emoji: '🚌', sentence: 'Autobus wiezie pasażerów!' },
  { id: 'lodka', word: 'łódka', english: 'boat', category: 'vehicles', emoji: '⛵', sentence: 'Łódka płynie po wodzie!' },
  { id: 'straz', word: 'straż pożarna', english: 'fire truck', category: 'vehicles', emoji: '🚒', sentence: 'Straż pożarna robi ijo, ijo!' },
  { id: 'rakieta', word: 'rakieta', english: 'rocket', category: 'vehicles', emoji: '🚀', sentence: 'Rakieta leci w kosmos!' },
];

export const POLISH_LETTERS: PolishLetter[] = [
  { upper: 'A', lower: 'a', speechName: 'A', word: 'auto', english: 'car', emoji: '🚗', isSpecial: false, position: 'start', accent: '#EF476F', softBg: '#FFEAF0' },
  { upper: 'Ą', lower: 'ą', speechName: 'Ą', word: 'pączek', english: 'donut', emoji: '🍩', isSpecial: true, position: 'inside', accent: '#E8486B', softBg: '#FFE8EE' },
  { upper: 'B', lower: 'b', speechName: 'Be', word: 'banan', english: 'banana', emoji: '🍌', isSpecial: false, position: 'start', accent: '#D68C09', softBg: '#FFF7DE' },
  { upper: 'C', lower: 'c', speechName: 'Ce', word: 'cytryna', english: 'lemon', emoji: '🍋', isSpecial: false, position: 'start', accent: '#C89B00', softBg: '#FFFBE0' },
  { upper: 'Ć', lower: 'ć', speechName: 'Cie', word: 'nić', english: 'thread', emoji: '🧵', isSpecial: true, position: 'inside', accent: '#9B5DE5', softBg: '#F3EBFF' },
  { upper: 'D', lower: 'd', speechName: 'De', word: 'dom', english: 'house', emoji: '🏠', isSpecial: false, position: 'start', accent: '#1282A2', softBg: '#E5F5FA' },
  { upper: 'E', lower: 'e', speechName: 'E', word: 'elf', english: 'elf', emoji: '🧝', isSpecial: false, position: 'start', accent: '#129B75', softBg: '#E6F9F2' },
  { upper: 'Ę', lower: 'ę', speechName: 'Ę', word: 'bęben', english: 'drum', emoji: '🥁', isSpecial: true, position: 'inside', accent: '#F07D2D', softBg: '#FFF2E3' },
  { upper: 'F', lower: 'f', speechName: 'Ef', word: 'foka', english: 'seal', emoji: '🦭', isSpecial: false, position: 'start', accent: '#1982C4', softBg: '#E8F4FC' },
  { upper: 'G', lower: 'g', speechName: 'Gie', word: 'gruszka', english: 'pear', emoji: '🍐', isSpecial: false, position: 'start', accent: '#2BB673', softBg: '#E8F9F0' },
  { upper: 'H', lower: 'h', speechName: 'Ha', word: 'hipopotam', english: 'hippo', emoji: '🦛', isSpecial: false, position: 'start', accent: '#7C6AF0', softBg: '#F1EFFF' },
  { upper: 'I', lower: 'i', speechName: 'I', word: 'indyk', english: 'turkey', emoji: '🦃', isSpecial: false, position: 'start', accent: '#D66829', softBg: '#FFF0E6' },
  { upper: 'J', lower: 'j', speechName: 'Jot', word: 'jabłko', english: 'apple', emoji: '🍎', isSpecial: false, position: 'start', accent: '#E63946', softBg: '#FFE9EB' },
  { upper: 'K', lower: 'k', speechName: 'Ka', word: 'kot', english: 'cat', emoji: '🐱', isSpecial: false, position: 'start', accent: '#F07D2D', softBg: '#FFF3E4' },
  { upper: 'L', lower: 'l', speechName: 'El', word: 'lew', english: 'lion', emoji: '🦁', isSpecial: false, position: 'start', accent: '#D68C09', softBg: '#FFF6DE' },
  { upper: 'Ł', lower: 'ł', speechName: 'Eł', word: 'łyżka', english: 'spoon', emoji: '🥄', isSpecial: true, position: 'start', accent: '#1282A2', softBg: '#E4F4FA' },
  { upper: 'M', lower: 'm', speechName: 'Em', word: 'miś', english: 'teddy', emoji: '🧸', isSpecial: false, position: 'start', accent: '#B87442', softBg: '#FBF1E9' },
  { upper: 'N', lower: 'n', speechName: 'En', word: 'nos', english: 'nose', emoji: '👃', isSpecial: false, position: 'start', accent: '#E07A5F', softBg: '#FDF0EC' },
  { upper: 'Ń', lower: 'ń', speechName: 'Eń', word: 'koń', english: 'horse', emoji: '🐴', isSpecial: true, position: 'inside', accent: '#C46D28', softBg: '#FDF1E5' },
  { upper: 'O', lower: 'o', speechName: 'O', word: 'owca', english: 'sheep', emoji: '🐑', isSpecial: false, position: 'start', accent: '#2A9D8F', softBg: '#E8F7F5' },
  { upper: 'Ó', lower: 'ó', speechName: 'O z kreską', word: 'królik', english: 'rabbit', emoji: '🐰', isSpecial: true, position: 'inside', accent: '#E0569C', softBg: '#FFEAF5' },
  { upper: 'P', lower: 'p', speechName: 'Pe', word: 'pies', english: 'dog', emoji: '🐶', isSpecial: false, position: 'start', accent: '#D97B29', softBg: '#FFF3E6' },
  { upper: 'R', lower: 'r', speechName: 'Er', word: 'rower', english: 'bike', emoji: '🚲', isSpecial: false, position: 'start', accent: '#1982C4', softBg: '#E8F4FC' },
  { upper: 'S', lower: 's', speechName: 'Es', word: 'sowa', english: 'owl', emoji: '🦉', isSpecial: false, position: 'start', accent: '#8E6C4E', softBg: '#F8F2EC' },
  { upper: 'Ś', lower: 'ś', speechName: 'Eś', word: 'ślimak', english: 'snail', emoji: '🐌', isSpecial: true, position: 'start', accent: '#129B75', softBg: '#E6F9F2' },
  { upper: 'T', lower: 't', speechName: 'Te', word: 'truskawka', english: 'strawberry', emoji: '🍓', isSpecial: false, position: 'start', accent: '#E8486B', softBg: '#FFEAF0' },
  { upper: 'U', lower: 'u', speechName: 'U', word: 'ucho', english: 'ear', emoji: '👂', isSpecial: false, position: 'start', accent: '#D67C52', softBg: '#FDF1EB' },
  { upper: 'W', lower: 'w', speechName: 'Wu', word: 'woda', english: 'water', emoji: '💧', isSpecial: false, position: 'start', accent: '#1982C4', softBg: '#E8F4FC' },
  { upper: 'Y', lower: 'y', speechName: 'Igrek', word: 'ryba', english: 'fish', emoji: '🐟', isSpecial: false, position: 'inside', accent: '#1D9BF0', softBg: '#E8F6FE' },
  { upper: 'Z', lower: 'z', speechName: 'Zet', word: 'zebra', english: 'zebra', emoji: '🦓', isSpecial: false, position: 'start', accent: '#4A5568', softBg: '#EEF1F5' },
  { upper: 'Ź', lower: 'ź', speechName: 'Ziet', word: 'źrebak', english: 'foal', emoji: '🐎', isSpecial: true, position: 'start', accent: '#D68C09', softBg: '#FFF7DF' },
  { upper: 'Ż', lower: 'ż', speechName: 'Żet', word: 'żaba', english: 'frog', emoji: '🐸', isSpecial: true, position: 'start', accent: '#2BB673', softBg: '#E7F9F0' },
];

export const SPECIAL_LETTERS = POLISH_LETTERS.filter((letter) => letter.isSpecial);

export const PRAISE_PHRASES = [
  'Brawo!',
  'Świetnie!',
  'Super!',
  'Znakomicie!',
  'Tak! Pięknie!',
];

export const STICKERS: StickerReward[] = [
  { id: 'star', starsRequired: 1, emoji: '🌟', title: 'Złota Gwiazdka' },
  { id: 'frog', starsRequired: 3, emoji: '🐸', title: 'Wesoła Żabka' },
  { id: 'bunny', starsRequired: 5, emoji: '🐰', title: 'Słodki Królik' },
  { id: 'butterfly', starsRequired: 8, emoji: '🦋', title: 'Tęczowy Motyl' },
  { id: 'strawberry', starsRequired: 12, emoji: '🍓', title: 'Pyszna Truskawka' },
  { id: 'train', starsRequired: 16, emoji: '🚂', title: 'Szybki Pociąg' },
  { id: 'rainbow', starsRequired: 20, emoji: '🌈', title: 'Magiczna Tęcza' },
  { id: 'rocket', starsRequired: 25, emoji: '🚀', title: 'Kosmiczna Rakieta' },
  { id: 'crown', starsRequired: 30, emoji: '👑', title: 'Mistrzyni Słówek' },
];

export const SENTENCES: SentenceItem[] = [
  { id: 'kot_mleko', words: ['Kot', 'pije', 'mleko'], scene: '🐱 🥛', english: 'The cat drinks milk', accent: '#F07D2D', softBg: '#FFF3E4' },
  { id: 'pies_pilka', words: ['Pies', 'lubi', 'piłkę'], scene: '🐶 ⚽', english: 'The dog likes the ball', accent: '#1282A2', softBg: '#E5F5FA' },
  { id: 'zaba_skacze', words: ['Żaba', 'skacze', 'wysoko'], scene: '🐸 ⬆️', english: 'The frog jumps high', accent: '#129B75', softBg: '#E6F9F2' },
  { id: 'krolik_jablko', words: ['Królik', 'je', 'jabłko'], scene: '🐰 🍎', english: 'The rabbit eats an apple', accent: '#E8486B', softBg: '#FFEAF0' },
  { id: 'slon_traba', words: ['Słoń', 'ma', 'trąbę'], scene: '🐘 ✨', english: 'The elephant has a trunk', accent: '#8A56E2', softBg: '#F3EBFF' },
  { id: 'slimak_domek', words: ['Ślimak', 'ma', 'domek'], scene: '🐌 🏠', english: 'The snail has a little house', accent: '#129B75', softBg: '#E6F9F2' },
  { id: 'krowa_mleko', words: ['Krowa', 'daje', 'mleko'], scene: '🐮 🥛', english: 'The cow gives milk', accent: '#D68C09', softBg: '#FFF7DE' },
  { id: 'kaczka_woda', words: ['Kaczka', 'lubi', 'wodę'], scene: '🦆 💧', english: 'The duck likes water', accent: '#1982C4', softBg: '#E8F4FC' },
  { id: 'swinka_chleb', words: ['Świnka', 'je', 'chleb'], scene: '🐷 🍞', english: 'The piggy eats bread', accent: '#E8486B', softBg: '#FFEAF0' },
  { id: 'mis_lody', words: ['Miś', 'lubi', 'lody'], scene: '🧸 🍦', english: 'Teddy likes ice cream', accent: '#F07D2D', softBg: '#FFF3E4' },
  { id: 'ryba_plywa', words: ['Ryba', 'pływa', 'szybko'], scene: '🐟 💨', english: 'The fish swims fast', accent: '#1982C4', softBg: '#E8F4FC' },
  { id: 'motyl_lata', words: ['Motyl', 'lata', 'wysoko'], scene: '🦋 ☁️', english: 'The butterfly flies high', accent: '#8A56E2', softBg: '#F3EBFF' },
  { id: 'slonce_swieci', words: ['Słońce', 'świeci', 'jasno'], scene: '☀️ ✨', english: 'The sun shines brightly', accent: '#D68C09', softBg: '#FFF7DE' },
  { id: 'ksiezyc_noca', words: ['Księżyc', 'świeci', 'nocą'], scene: '🌙 ✨', english: 'The moon shines at night', accent: '#6B5CE7', softBg: '#EFEDFF' },
  { id: 'tecza_kolory', words: ['Tęcza', 'ma', 'kolory'], scene: '🌈 🎨', english: 'The rainbow has colours', accent: '#E8486B', softBg: '#FFEAF0' },
  { id: 'auto_jedzie', words: ['Auto', 'jedzie', 'szybko'], scene: '🚗 💨', english: 'The car drives fast', accent: '#F07D2D', softBg: '#FFF3E4' },
  { id: 'samolot_leci', words: ['Samolot', 'leci', 'wysoko'], scene: '✈️ ☁️', english: 'The plane flies high', accent: '#1282A2', softBg: '#E5F5FA' },
  { id: 'lodka_plynie', words: ['Łódka', 'płynie', 'daleko'], scene: '⛵ 🌊', english: 'The boat sails far', accent: '#1982C4', softBg: '#E8F4FC' },
  { id: 'banan_zolty', words: ['Banan', 'jest', 'żółty'], scene: '🍌 💛', english: 'The banana is yellow', accent: '#D68C09', softBg: '#FFF7DE' },
  { id: 'truskawka_slodka', words: ['Truskawka', 'jest', 'słodka'], scene: '🍓 ❤️', english: 'The strawberry is sweet', accent: '#E8486B', softBg: '#FFEAF0' },
  { id: 'lody_zimne', words: ['Lody', 'są', 'zimne'], scene: '🍦 ❄️', english: 'Ice cream is cold', accent: '#1282A2', softBg: '#E5F5FA' },
  { id: 'kon_biegnie', words: ['Koń', 'biegnie', 'szybko'], scene: '🐴 💨', english: 'The horse runs fast', accent: '#C46D28', softBg: '#FDF1E5' },
  { id: 'paczek_slodki', words: ['Pączek', 'jest', 'słodki'], scene: '🍩 ✨', english: 'The donut is sweet', accent: '#E0569C', softBg: '#FFEAF5' },
  { id: 'kwiat_pachnie', words: ['Kwiat', 'pięknie', 'pachnie'], scene: '🌸 ✨', english: 'The flower smells lovely', accent: '#129B75', softBg: '#E6F9F2' },
];

export const UI_PHRASES = {
  welcome: 'Cześć! Jestem Sówka! Pobawmy się po polsku!',
  testVoice: 'Cześć! Pobawmy się polskimi słówkami i literkami!',
  findLetter: 'Znajdź literkę!',
  tryAgain: 'Spróbuj jeszcze raz!',
  pair: 'Para!',
  starFind: 'Brawo! Znalazłaś wszystkie! Zdobyłaś gwiazdkę!',
  starLetters: 'Brawo! Świetnie znasz polskie literki!',
  starPairs: 'Brawo! Znalazłaś wszystkie pary! Zdobyłaś gwiazdkę!',
  starSentences: 'Brawo! Świetnie układasz polskie zdania!',
  newSticker: 'Brawo! Zdobyłaś nową naklejkę!',
} as const;

export function formatSentenceText(sentence: SentenceItem): string {
  return `${sentence.words.join(' ')}!`;
}

export function formatWherePrompt(item: WordItem): string {
  return item.isPlural ? `Gdzie są ${item.word}?` : `Gdzie jest ${item.word}?`;
}

export function formatThatIsPrompt(item: WordItem): string {
  return item.isPlural ? `To są ${item.word}!` : `To jest ${item.word}!`;
}

export function formatLetterPrompt(letter: PolishLetter): string {
  return letter.position === 'start'
    ? `${letter.speechName}! Jak ${letter.word}.`
    : `${letter.speechName}! Jak w słowie ${letter.word}.`;
}

export function formatWhichHasLetterPrompt(letter: PolishLetter): string {
  return `Co ma literkę ${letter.speechName.toLowerCase()}?`;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
