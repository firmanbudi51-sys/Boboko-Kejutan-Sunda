export const INITIAL_COINS = 50;
export const BOBOKO_COST = 50;
export const SELL_REWARD = 25;
export const CHAT_REWARD = 10;
export const FREE_RESCUE_COINS = 50;
export const MAX_SLOTS = 6;
export const BOBOKO_WAIT_SECONDS = 5;
export const CHAT_COOLDOWN_SECONDS = 10;
export const GOLD_CHANCE = 0.05;
export const GOLD_MULTIPLIER = 3;
export const BASE_CHARACTER_INCOME = 1;
export const BASE_SLOT_UNLOCK_COST = 50;
export const SLOT_UNLOCK_MULTIPLIER = 3;
export const AWARDING_COIN_TARGET = 7000;
export const SESSION_DURATION_MINUTES = 30;
export const SESSION_DURATION_MS = SESSION_DURATION_MINUTES * 60 * 1000;
export const ACCESS_TOKEN = 'YuDiajarSunda';
export const AUTHOR_NAME = 'Firman_Setya';
export const STORAGE_KEY = 'boboko_kejutan_sunda_v2';
export const RANK_BOARD_STORAGE_KEY = 'boboko_kejutan_rank_board_v1';
const LEGACY_STORAGE_KEY = 'boboko_kejutan_sunda_v1';

export type CharacterId =
  | 'mang_ujang'
  | 'ceu_entin'
  | 'pa_guru'
  | 'neng_lilis'
  | 'jang_asep'
  | 'nini_iroh';

export interface SundaConversation {
  id: string;
  characterId: CharacterId;
  question: string;
  correct: string;
  wrong1: string;
  wrong2: string;
  meaning: string;
  isCore?: boolean;
  source?: 'builtin' | 'firestore';
}

export interface DailyConversationPack {
  packId: string;
  title: string;
  conversations: SundaConversation[];
}

export const CONVERSATIONS: SundaConversation[] = [
  {
    id: 'core_0',
    characterId: 'mang_ujang',
    question: 'Kumaha damang?',
    correct: 'Pangésto, saé.',
    wrong1: 'Tabuh tilu.',
    wrong2: 'Sami-sami.',
    meaning: 'Apa kabar? Baik.',
    isCore: true,
    source: 'builtin',
  },
  {
    id: 'core_1',
    characterId: 'neng_lilis',
    question: 'Saha jenengan téh?',
    correct: 'Wasta abdi Dina.',
    wrong1: 'Lima rébu.',
    wrong2: 'Mangga.',
    meaning: 'Siapa namamu? Nama saya Dina.',
    isCore: true,
    source: 'builtin',
  },
  {
    id: 'core_2',
    characterId: 'ceu_entin',
    question: 'Badé angkat ka mana?',
    correct: 'Badé ka pasar.',
    wrong1: 'Pangésto.',
    wrong2: 'Tabuh dua.',
    meaning: 'Mau ke mana? Mau ke pasar.',
    isCore: true,
    source: 'builtin',
  },
  {
    id: 'core_3',
    characterId: 'mang_ujang',
    question: 'Tos tuang?',
    correct: 'Parantos neda.',
    wrong1: 'Di Bandung.',
    wrong2: 'Sami-sami.',
    meaning: 'Sudah makan? Sudah.',
    isCore: true,
    source: 'builtin',
  },
  {
    id: 'core_4',
    characterId: 'ceu_entin',
    question: 'Ieu sabaraha hargana?',
    correct: 'Lima rébu.',
    wrong1: 'Wasta abdi Asep.',
    wrong2: 'Mangga.',
    meaning: 'Berapa harganya? Lima ribu.',
    isCore: true,
    source: 'builtin',
  },
  {
    id: 'core_5',
    characterId: 'pa_guru',
    question: 'Punten!',
    correct: 'Mangga.',
    wrong1: 'Hatur nuhun.',
    wrong2: 'Pangésto.',
    meaning: 'Permisi! Silakan.',
    isCore: true,
    source: 'builtin',
  },
  {
    id: 'core_6',
    characterId: 'nini_iroh',
    question: 'Hatur nuhun, nya.',
    correct: 'Sami-sami.',
    wrong1: 'Punten.',
    wrong2: 'Parantos neda.',
    meaning: 'Terima kasih. Sama-sama.',
    isCore: true,
    source: 'builtin',
  },
  {
    id: 'core_7',
    characterId: 'neng_lilis',
    question: 'Dupi bumina di mana?',
    correct: 'Rorompok abdi di Bogor.',
    wrong1: 'Tabuh lima.',
    wrong2: 'Sami-sami.',
    meaning: 'Rumahmu di mana? Di Bogor.',
    isCore: true,
    source: 'builtin',
  },
  {
    id: 'core_8',
    characterId: 'pa_guru',
    question: 'Tabuh sabaraha ayeuna?',
    correct: 'Tabuh tilu.',
    wrong1: 'Lima rébu.',
    wrong2: 'Badé ka sakola.',
    meaning: 'Jam berapa sekarang? Jam tiga.',
    isCore: true,
    source: 'builtin',
  },
  {
    id: 'core_9',
    characterId: 'jang_asep',
    question: 'Abdi uih heula, nya.',
    correct: 'Mangga, kade di jalanna.',
    wrong1: 'Wilujeng tuang.',
    wrong2: 'Pangésto, saé.',
    meaning: 'Saya pulang dulu. Hati-hati.',
    isCore: true,
    source: 'builtin',
  },
];

export const DAILY_CONVERSATION_PACKS: DailyConversationPack[] = [
  {
    packId: 'edisi_dasar',
    title: 'Edisi Sapopoé Lembur',
    conversations: CONVERSATIONS,
  },
  {
    packId: 'edisi_sawah_sakola',
    title: 'Edisi Sawah & Sakola',
    conversations: [
      {
        id: 'd1_0',
        characterId: 'mang_ujang',
        question: 'Paréna tos tiasa dipanén?',
        correct: 'Alhamdulillah, sakedap deui.',
        wrong1: 'Sami-sami.',
        wrong2: 'Tabuh tujuh.',
        meaning: 'Padinya sudah bisa dipanen? Alhamdulillah, sebentar lagi.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd1_1',
        characterId: 'mang_ujang',
        question: 'Dupi ayeuna usum naon?',
        correct: 'Ayeuna usum hujan.',
        wrong1: 'Lima rébu.',
        wrong2: 'Wasta abdi Ujang.',
        meaning: 'Sekarang musim apa? Sekarang musim hujan.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd1_2',
        characterId: 'ceu_entin',
        question: 'Aya bala-bala haneut?',
        correct: 'Aya, mangga dipilih.',
        wrong1: 'Di Garut.',
        wrong2: 'Parantos angkat.',
        meaning: 'Ada bala-bala hangat? Ada, silakan dipilih.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd1_3',
        characterId: 'ceu_entin',
        question: 'Ngiring ngopi, nya Ceu.',
        correct: 'Mangga, calik di dinya.',
        wrong1: 'Tabuh salapan.',
        wrong2: 'Hapunten pisan.',
        meaning: 'Ikut ngopi ya, Ceu. Silakan, duduk di situ.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd1_4',
        characterId: 'pa_guru',
        question: 'Parantos ngadamel tugasna?',
        correct: 'Parantos, Pa.',
        wrong1: 'Sapuluh rébu.',
        wrong2: 'Rorompok di Sumedang.',
        meaning: 'Sudah mengerjakan tugasnya? Sudah, Pak.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd1_5',
        characterId: 'pa_guru',
        question: 'Wilujeng énjing, murangkalih!',
        correct: 'Wilujeng énjing, Pa Guru.',
        wrong1: 'Mangga ti payun.',
        wrong2: 'Neda heula.',
        meaning: 'Selamat pagi, anak-anak! Selamat pagi, Pak Guru.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd1_6',
        characterId: 'neng_lilis',
        question: 'Katingalina bingah pisan ayeuna.',
        correct: 'Sumuhun, nuju bagja.',
        wrong1: 'Tabuh opat.',
        wrong2: 'Lima belas rébu.',
        meaning: 'Kelihatannya senang sekali hari ini. Iya, sedang bahagia.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd1_7',
        characterId: 'neng_lilis',
        question: 'Sakedap deui badé ka mana?',
        correct: 'Badé ka perpustakaan.',
        wrong1: 'Pangésto, saé.',
        wrong2: 'Parantos kulem.',
        meaning: 'Sebentar lagi mau ke mana? Mau ke perpustakaan.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd1_8',
        characterId: 'jang_asep',
        question: 'Hayu urang ameng engké sonten.',
        correct: 'Hayu, urang kumpul di lapangan.',
        wrong1: 'Wasta abdi Enur.',
        wrong2: 'Sami-sami.',
        meaning: 'Ayo kita main nanti sore. Ayo, kita kumpul di lapangan.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd1_9',
        characterId: 'nini_iroh',
        question: 'Ieu boboko téh saé pisan.',
        correct: 'Hatur nuhun, dijieun tina awi.',
        wrong1: 'Tabuh lima.',
        wrong2: 'Badé ka pasar.',
        meaning: 'Boboko ini bagus sekali. Terima kasih, dibuat dari bambu.',
        isCore: true,
        source: 'builtin',
      },
    ],
  },
  {
    packId: 'edisi_silaturahmi',
    title: 'Edisi Silaturahmi Sunda',
    conversations: [
      {
        id: 'd2_0',
        characterId: 'mang_ujang',
        question: 'Ti isuk kénéh tos ka sawah?',
        correct: 'Muhun, ngarah teu panas.',
        wrong1: 'Lima rébu.',
        wrong2: 'Sami-sami.',
        meaning: 'Dari pagi sudah ke sawah? Iya, supaya tidak panas.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd2_1',
        characterId: 'ceu_entin',
        question: 'Badé mésér naon, néng?',
        correct: 'Mésér sangu konéng saporsi.',
        wrong1: 'Wilujeng wengi.',
        wrong2: 'Tabuh dalapan.',
        meaning: 'Mau beli apa? Beli nasi kuning seporsi.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd2_2',
        characterId: 'ceu_entin',
        question: 'Raoseun pisan sayur asemna.',
        correct: 'Hatur nuhun, sok tambah deui.',
        wrong1: 'Wasta abdi Dadang.',
        wrong2: 'Di Tasikmalaya.',
        meaning: 'Enak sekali sayur asemnya. Terima kasih, silakan tambah lagi.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd2_3',
        characterId: 'pa_guru',
        question: 'Naon basa lemesna “makan”?',
        correct: 'Tuang atanapi neda.',
        wrong1: 'Sare atanapi kulem.',
        wrong2: 'Indit atanapi angkat.',
        meaning: 'Apa bahasa halusnya “makan”? Tuang atau neda.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd2_4',
        characterId: 'pa_guru',
        question: 'Hapunten, abdi telat sumping.',
        correct: 'Teu sawios, sok langsung calik.',
        wrong1: 'Sapuluh rébu.',
        wrong2: 'Mangga uih.',
        meaning: 'Maaf, saya terlambat datang. Tidak apa-apa, silakan duduk.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd2_5',
        characterId: 'neng_lilis',
        question: 'Wilujeng tepang deui!',
        correct: 'Wilujeng tepang deui, kumaha damang?',
        wrong1: 'Tabuh dua welas.',
        wrong2: 'Parantos mésér.',
        meaning: 'Selamat bertemu kembali! Apa kabar?',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd2_6',
        characterId: 'jang_asep',
        question: 'Bisa mantuan ngangkat awi?',
        correct: 'Tiasa pisan, hayu urang angkat.',
        wrong1: 'Pangésto, saé.',
        wrong2: 'Rorompok di Cianjur.',
        meaning: 'Bisa bantu mengangkat bambu? Bisa sekali, ayo angkat.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd2_7',
        characterId: 'jang_asep',
        question: 'Cuacana seger pisan di dieu.',
        correct: 'Muhun, seueur tatangkalan héjo.',
        wrong1: 'Lima rébu.',
        wrong2: 'Hatur nuhun.',
        meaning: 'Cuacanya segar sekali di sini. Iya, banyak pepohonan hijau.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd2_8',
        characterId: 'nini_iroh',
        question: 'Nuju ngadamel naon, Nini?',
        correct: 'Nuju nganyam nyiru.',
        wrong1: 'Badé ka Bandung.',
        wrong2: 'Tabuh sapuluh.',
        meaning: 'Sedang membuat apa, Nenek? Sedang menganyam tampah.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd2_9',
        characterId: 'nini_iroh',
        question: 'Mangga dileueut cai entéhna.',
        correct: 'Hatur nuhun, Nini.',
        wrong1: 'Punten, abdi indit.',
        wrong2: 'Tabuh genep.',
        meaning: 'Silakan diminum tehnya. Terima kasih, Nenek.',
        isCore: true,
        source: 'builtin',
      },
    ],
  },
  {
    packId: 'edisi_kuliner_pasar',
    title: 'Edisi Kuliner & Pasar',
    conversations: [
      {
        id: 'd3_0',
        characterId: 'mang_ujang',
        question: 'Bapa tos nyicipan peuyeum Bandung?',
        correct: 'Parantos, amis sareng raos pisan.',
        wrong1: 'Tabuh tilu.',
        wrong2: 'Sami-sami.',
        meaning: 'Bapak sudah mencicipi peuyeum Bandung? Sudah, manis dan enak sekali.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd3_1',
        characterId: 'mang_ujang',
        question: 'Dupi sampeu goréngna mésér di mana?',
        correct: 'Mésér di warung Ceu Entin.',
        wrong1: 'Lima rébu.',
        wrong2: 'Mangga ti payun.',
        meaning: 'Singkong gorengnya beli di mana? Beli di warung Ceu Entin.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd3_2',
        characterId: 'ceu_entin',
        question: 'Sabaraha hargana surabi oncom hiji?',
        correct: 'Dua rébu pérak waé.',
        wrong1: 'Parantos neda.',
        wrong2: 'Di sakola.',
        meaning: 'Berapa harga satu surabi oncom? Dua ribu rupiah saja.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd3_3',
        characterId: 'ceu_entin',
        question: 'Cik, sambelna lada teu?',
        correct: 'Lada sakedik, tapi raoseun.',
        wrong1: 'Tabuh dalapan.',
        wrong2: 'Wasta abdi Ujang.',
        meaning: 'Coba, sambalnya pedas tidak? Pedas sedikit, tapi enak.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd3_4',
        characterId: 'pa_guru',
        question: 'Urang kedah ngamumulé kuliner lokal.',
        correct: 'Leres pisan, Pa, éta budaya urang.',
        wrong1: 'Lima belas rébu.',
        wrong2: 'Badé ka pasar.',
        meaning: 'Kita harus melestarikan kuliner lokal. Betul sekali, Pak, itu budaya kita.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd3_5',
        characterId: 'pa_guru',
        question: 'Naon hartina kecap “raos” dina basa Indonesia?',
        correct: 'Artina nyaéta “enak” atanapi “nyaman”.',
        wrong1: 'Artina nyaéta “mahal”.',
        wrong2: 'Artina nyaéta “cepat”.',
        meaning: 'Apa arti kata “raos” dalam bahasa Indonesia? Artinya “enak” atau “nyaman”.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd3_6',
        characterId: 'neng_lilis',
        question: 'Abdi badé ngadamel bajigur kanggo sonten.',
        correct: 'Wah, pasti seger sareng haneut.',
        wrong1: 'Hapunten pisan.',
        wrong2: 'Tabuh genep.',
        meaning: 'Saya mau membuat bajigur untuk sore hari. Wah, pasti segar dan hangat.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd3_7',
        characterId: 'neng_lilis',
        question: 'Hayu urang jajan loték di payun.',
        correct: 'Hayu, abdi resep sayur seger.',
        wrong1: 'Rorompok di Garut.',
        wrong2: 'Sami-sami.',
        meaning: 'Ayo kita jajan lotek di depan. Ayo, saya suka sayur segar.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd3_8',
        characterId: 'jang_asep',
        question: 'Mun tos balanja di pasar, uihna ulah buru-buru.',
        correct: 'Muhun, kedah ati-ati di jalan.',
        wrong1: 'Wilujeng kulem.',
        wrong2: 'Sapuluh rébu.',
        meaning: 'Kalau sudah belanja di pasar, pulangnya jangan terburu-buru. Iya, harus hati-hati di jalan.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd3_9',
        characterId: 'nini_iroh',
        question: 'Ieu opak ketan buatan Nini, cobian.',
        correct: 'Hatur nuhun, Nini, rangu pisan.',
        wrong1: 'Badé angkat.',
        wrong2: 'Tabuh dua.',
        meaning: 'Ini opak ketan buatan Nenek, cobain. Terima kasih, Nenek, renyah sekali.',
        isCore: true,
        source: 'builtin',
      },
    ],
  },
  {
    packId: 'edisi_alam_adat',
    title: 'Edisi Alam & Budi Pekerti',
    conversations: [
      {
        id: 'd4_0',
        characterId: 'mang_ujang',
        question: 'Isuk-isuk hawa lembur karasa tiis, nya?',
        correct: 'Muhun, matak betah pisan.',
        wrong1: 'Lima rébu.',
        wrong2: 'Parantos uih.',
        meaning: 'Pagi-pagi udara desa terasa sejuk, ya? Iya, bikin betah sekali.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd4_1',
        characterId: 'mang_ujang',
        question: 'Ulah miceun runtah ka walungan, nya.',
        correct: 'Siap, urang kedah ngajaga kabersihan.',
        wrong1: 'Sami-sami.',
        wrong2: 'Tabuh tujuh.',
        meaning: 'Jangan membuang sampah ke sungai, ya. Siap, kita harus menjaga kebersihan.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd4_2',
        characterId: 'ceu_entin',
        question: 'Silih tulungan téh saé pisan.',
        correct: 'Sumuhun, éta ciri urang Sunda.',
        wrong1: 'Di Bandung.',
        wrong2: 'Lima rébu.',
        meaning: 'Saling menolong itu baik sekali. Betul, itu ciri orang Sunda.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd4_3',
        characterId: 'pa_guru',
        question: 'Kumaha sikep urang ka kolot sareng guru?',
        correct: 'Kedah sopan, hormat, sareng nyaah.',
        wrong1: 'Badé ka pasar.',
        wrong2: 'Parantos tuang.',
        meaning: 'Bagaimana sikap kita kepada orang tua dan guru? Harus sopan, hormat, dan sayang.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd4_4',
        characterId: 'pa_guru',
        question: 'Naon paribasa Sunda ngeunaan hirup akur?',
        correct: 'Silih asah, silih asih, silih asuh.',
        wrong1: 'Tabuh salapan.',
        wrong2: 'Mangga mésér.',
        meaning: 'Apa pepatah Sunda tentang hidup rukun? Saling mengasah, mengasihi, dan mengasuh.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd4_5',
        characterId: 'neng_lilis',
        question: 'Éndah pisan pamandangan gunung ti dieu.',
        correct: 'Leres, héjo sareng matak tengtrem.',
        wrong1: 'Wasta abdi Asep.',
        wrong2: 'Dua rébu.',
        meaning: 'Indah sekali pemandangan gunung dari sini. Betul, hijau dan menenangkan.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd4_6',
        characterId: 'neng_lilis',
        question: 'Mun papanggih tatangga di jalan, kedah kumaha?',
        correct: 'Kedah imut sareng ngucapkeun punten.',
        wrong1: 'Parantos kulem.',
        wrong2: 'Tabuh opat.',
        meaning: 'Kalau bertemu tetangga di jalan, harus bagaimana? Harus tersenyum dan menyapa permisi.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd4_7',
        characterId: 'jang_asep',
        question: 'Hayu urang beberesih saung babarengan.',
        correct: 'Hayu, gotong royong janten langkung hampang.',
        wrong1: 'Sami-sami.',
        wrong2: 'Lima rébu.',
        meaning: 'Ayo kita membersihkan saung bersama-sama. Ayo, gotong royong jadi lebih ringan.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd4_8',
        characterId: 'jang_asep',
        question: 'Sora suling jeung kecapi matak tenang haté.',
        correct: 'Muhun, éta seni Sunda nu adiluhung.',
        wrong1: 'Di Cianjur.',
        wrong2: 'Hapunten telat.',
        meaning: 'Suara suling dan kecapi menenangkan hati. Iya, itu seni Sunda yang adiluhung.',
        isCore: true,
        source: 'builtin',
      },
      {
        id: 'd4_9',
        characterId: 'nini_iroh',
        question: 'Sing getol diajar sarta ulah hilap ka lemah cai.',
        correct: 'Hatur nuhun kana naséhatna, Nini.',
        wrong1: 'Badé mésér.',
        wrong2: 'Tabuh lima.',
        meaning: 'Rajinlah belajar dan jangan lupa tanah air. Terima kasih atas nasihatnya, Nenek.',
        isCore: true,
        source: 'builtin',
      },
    ],
  },
];

export interface CharacterTemplate {
  id: CharacterId;
  name: string;
  emoji: string;
  accentEmoji: string;
  bgTone: string;
  roleLabel: string;
}

export const CHARACTERS: CharacterTemplate[] = [
  {
    id: 'mang_ujang',
    name: 'Mang Ujang',
    emoji: '👨‍🌾',
    accentEmoji: '🌾',
    bgTone: 'from-emerald-100 to-lime-200',
    roleLabel: 'Petani sawah',
  },
  {
    id: 'ceu_entin',
    name: 'Ceu Entin',
    emoji: '👩‍🍳',
    accentEmoji: '🍲',
    bgTone: 'from-amber-100 to-orange-200',
    roleLabel: 'Penjual warung',
  },
  {
    id: 'pa_guru',
    name: 'Pa Guru',
    emoji: '👨‍🏫',
    accentEmoji: '📚',
    bgTone: 'from-teal-100 to-emerald-200',
    roleLabel: 'Guru bahasa Sunda',
  },
  {
    id: 'neng_lilis',
    name: 'Neng Enur',
    emoji: '👩',
    accentEmoji: '🌺',
    bgTone: 'from-rose-100 to-amber-100',
    roleLabel: 'Kembang desa',
  },
  {
    id: 'jang_asep',
    name: 'Jang Asep',
    emoji: '🧑',
    accentEmoji: '🪁',
    bgTone: 'from-sky-100 to-emerald-100',
    roleLabel: 'Pemuda saung',
  },
  {
    id: 'nini_iroh',
    name: 'Nini Iroh',
    emoji: '👵',
    accentEmoji: '🍵',
    bgTone: 'from-yellow-100 to-amber-200',
    roleLabel: 'Perajin anyaman',
  },
];

export interface BobokoSlotState {
  kind: 'boboko';
  id: string;
  readyAt: number;
  opening?: boolean;
}

export interface CharacterSlotState {
  kind: 'character';
  id: string;
  templateId: CharacterId;
  name: string;
  isGold: boolean;
  level: number;
  baseIncome: number;
  cooldownUntil: number;
  justSpawnedAt: number;
}

export type SlotItem = BobokoSlotState | CharacterSlotState | null;

export interface SavedGameState {
  coins: number;
  slots: SlotItem[];
  masteredIds: string[];
  hasWon: boolean;
  victoryDismissed: boolean;
  totalCorrect: number;
  totalBobokoOpened: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  playerName: string;
  tokenUnlocked: boolean;
  lastDailyDate: string;
  completedAt: string | null;
  sessionEndsAt: number | null;
  timeExpired: boolean;
  unlockedSlots: number;
}

export function getCurrentHourKey(dateInput: Date = new Date()): string {
  const y = dateInput.getFullYear();
  const m = String(dateInput.getMonth() + 1).padStart(2, '0');
  const d = String(dateInput.getDate()).padStart(2, '0');
  const h = String(dateInput.getHours()).padStart(2, '0');
  return `${y}-${m}-${d}T${h}`;
}

export function getHourlyEditionLabel(hourKey: string): string {
  const [datePart, hourPart] = hourKey.split('T');
  const parts = datePart.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return hourKey;
  const hour = Number(hourPart);
  const date = new Date(parts[0], parts[1] - 1, parts[2], Number.isNaN(hour) ? 0 : hour);
  const dateLabel = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const hh = String(date.getHours()).padStart(2, '0');
  return `${dateLabel} · ${hh}:00`;
}

export function getHourlyPack(hourKey: string): DailyConversationPack {
  const [datePart, hourPart] = hourKey.split('T');
  const parts = datePart.split('-').map(Number);
  const hour = Number(hourPart);
  const utcHours =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2], Number.isNaN(hour) ? 0 : hour) / 3_600_000)
      : 0;
  // Deterministic pack index rotating every 1 hour
  const index = Math.abs(utcHours) % DAILY_CONVERSATION_PACKS.length;
  return DAILY_CONVERSATION_PACKS[index];
}

export function getTodayDateKey(): string {
  return getCurrentHourKey();
}

export function getDailyEditionLabel(dateKey: string): string {
  return dateKey.includes('T')
    ? getHourlyEditionLabel(dateKey)
    : getHourlyEditionLabel(`${dateKey}T00`);
}

export function getDailyPack(dateKey: string): DailyConversationPack {
  return dateKey.includes('T')
    ? getHourlyPack(dateKey)
    : getHourlyPack(`${dateKey}T00`);
}

export function getCharacterIncomePerSec(char: CharacterSlotState): number {
  return char.baseIncome * (char.isGold ? GOLD_MULTIPLIER : 1);
}

export function getCharacterTemplate(templateId: string): CharacterTemplate {
  const normalizedId = templateId === 'aki_dadang' ? 'pa_guru' : templateId;
  return CHARACTERS.find((c) => c.id === normalizedId) ?? CHARACTERS[0];
}

export function pickUniqueCharacterTemplate(
  slots: SlotItem[],
  excludeIndex?: number
): CharacterTemplate {
  const usedIds = new Set<CharacterId>();
  slots.forEach((slot, idx) => {
    if (idx !== excludeIndex && slot && slot.kind === 'character') {
      usedIds.add(slot.templateId);
    }
  });
  const available = CHARACTERS.filter((c) => !usedIds.has(c.id));
  const pool = available.length > 0 ? available : CHARACTERS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getSlotUnlockCost(slotIndex: number): number {
  if (slotIndex <= 0) return 0;
  return BASE_SLOT_UNLOCK_COST * Math.pow(SLOT_UNLOCK_MULTIPLIER, slotIndex - 1);
}

export function createInitialState(keepSession?: {
  playerName?: string;
  tokenUnlocked?: boolean;
  soundEnabled?: boolean;
  musicEnabled?: boolean;
  sessionEndsAt?: number | null;
}): SavedGameState {
  const tokenUnlocked = keepSession?.tokenUnlocked ?? false;
  return {
    coins: INITIAL_COINS,
    slots: Array.from({ length: MAX_SLOTS }, () => null),
    masteredIds: [],
    hasWon: false,
    victoryDismissed: false,
    totalCorrect: 0,
    totalBobokoOpened: 0,
    soundEnabled: keepSession?.soundEnabled ?? true,
    musicEnabled: keepSession?.musicEnabled ?? true,
    playerName: keepSession?.playerName ?? '',
    tokenUnlocked,
    lastDailyDate: getTodayDateKey(),
    completedAt: null,
    sessionEndsAt:
      keepSession?.sessionEndsAt !== undefined
        ? keepSession.sessionEndsAt
        : tokenUnlocked
        ? Date.now() + SESSION_DURATION_MS
        : null,
    timeExpired: false,
    unlockedSlots: 1,
  };
}

function normalizeMasteredIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const normalized: string[] = [];
  raw.forEach((item) => {
    if (typeof item === 'number' && item >= 0 && item < CONVERSATIONS.length) {
      normalized.push(`core_${item}`);
    } else if (typeof item === 'string' && item.trim().length > 0) {
      normalized.push(item.trim());
    }
  });
  return Array.from(new Set(normalized));
}

export function loadGameState(): SavedGameState {
  const today = getTodayDateKey();
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<SavedGameState>;

    const usedSavedCharacterIds = new Set<CharacterId>();
    const slots: SlotItem[] = Array.from({ length: MAX_SLOTS }, (_, index) => {
      const item = Array.isArray(parsed.slots) ? parsed.slots[index] : null;
      if (!item || typeof item !== 'object') return null;

      if (item.kind === 'boboko' && typeof item.id === 'string' && typeof item.readyAt === 'number') {
        return {
          kind: 'boboko',
          id: item.id,
          readyAt: item.readyAt,
          opening: false,
        };
      }

      if (
        item.kind === 'character' &&
        typeof item.id === 'string' &&
        typeof item.templateId === 'string' &&
        typeof item.name === 'string'
      ) {
        let validTemplate = getCharacterTemplate(item.templateId);
        if (usedSavedCharacterIds.has(validTemplate.id)) {
          const unused = CHARACTERS.find((c) => !usedSavedCharacterIds.has(c.id));
          if (unused) {
            validTemplate = unused;
          }
        }
        usedSavedCharacterIds.add(validTemplate.id);
        return {
          kind: 'character',
          id: item.id,
          templateId: validTemplate.id,
          name: validTemplate.name,
          isGold: Boolean(item.isGold),
          level: typeof item.level === 'number' && item.level >= 1 ? item.level : 1,
          baseIncome:
            typeof item.baseIncome === 'number' && item.baseIncome >= BASE_CHARACTER_INCOME
              ? item.baseIncome
              : BASE_CHARACTER_INCOME,
          cooldownUntil: typeof item.cooldownUntil === 'number' ? item.cooldownUntil : 0,
          justSpawnedAt: 0,
        };
      }

      return null;
    });

    const savedPeriod = typeof parsed.lastDailyDate === 'string' ? parsed.lastDailyDate : today;
    const savedSessionEndsAtPre =
      typeof parsed.sessionEndsAt === 'number' && Number.isFinite(parsed.sessionEndsAt)
        ? parsed.sessionEndsAt
        : null;
    const isAlreadyExpired =
      Boolean(parsed.timeExpired) ||
      (savedSessionEndsAtPre !== null && Date.now() >= savedSessionEndsAtPre);
    const isNewPeriod = !isAlreadyExpired && savedPeriod !== today;
    const masteredIds = isNewPeriod ? [] : normalizeMasteredIds(parsed.masteredIds);
    const hasWon = isNewPeriod
      ? false
      : Boolean(parsed.hasWon) || masteredIds.length >= CONVERSATIONS.length;

    const tokenUnlocked = Boolean(parsed.tokenUnlocked);
    const savedSessionEndsAt =
      typeof parsed.sessionEndsAt === 'number' && Number.isFinite(parsed.sessionEndsAt)
        ? parsed.sessionEndsAt
        : tokenUnlocked
        ? Date.now() + SESSION_DURATION_MS
        : null;
    const timeExpired =
      Boolean(parsed.timeExpired) ||
      (savedSessionEndsAt !== null && Date.now() >= savedSessionEndsAt);

    const highestOccupiedSlot = slots.reduce((max, s, idx) => (s !== null ? idx + 1 : max), 1);
    const savedUnlocked =
      typeof parsed.unlockedSlots === 'number' && Number.isFinite(parsed.unlockedSlots)
        ? Math.floor(parsed.unlockedSlots)
        : 1;
    const unlockedSlots = Math.min(MAX_SLOTS, Math.max(1, savedUnlocked, highestOccupiedSlot));

    return {
      coins:
        typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) && parsed.coins >= 0
          ? Math.floor(parsed.coins)
          : INITIAL_COINS,
      slots,
      masteredIds,
      hasWon,
      victoryDismissed: isNewPeriod ? false : Boolean(parsed.victoryDismissed),
      totalCorrect:
        typeof parsed.totalCorrect === 'number' ? Math.max(0, parsed.totalCorrect) : masteredIds.length,
      totalBobokoOpened:
        typeof parsed.totalBobokoOpened === 'number' ? Math.max(0, parsed.totalBobokoOpened) : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName : '',
      tokenUnlocked,
      lastDailyDate: isAlreadyExpired ? savedPeriod : today,
      completedAt: isNewPeriod ? null : typeof parsed.completedAt === 'string' ? parsed.completedAt : null,
      sessionEndsAt: savedSessionEndsAt,
      timeExpired,
      unlockedSlots,
    };
  } catch {
    return createInitialState();
  }
}

export function formatDurationMMSS(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function saveGameState(state: SavedGameState): void {
  try {
    const cleanSlots: SlotItem[] = state.slots.map((slot) =>
      slot && slot.kind === 'boboko' ? { ...slot, opening: false } : slot
    );
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...state,
        slots: cleanSlots,
      })
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickNextConversation(
  conversations: SundaConversation[],
  masteredIds: string[],
  characterId?: CharacterId
): {
  conversation: SundaConversation;
  options: string[];
  matchedCharacter: boolean;
} {
  const sourceList = conversations.length > 0 ? conversations : CONVERSATIONS;
  const masteredSet = new Set(masteredIds);

  const forCharAll = characterId
    ? sourceList.filter((c) => c.characterId === characterId)
    : [];
  const forCharUnmastered = forCharAll.filter((c) => !masteredSet.has(c.id));
  const anyUnmastered = sourceList.filter((c) => !masteredSet.has(c.id));

  let pool: SundaConversation[];
  let matchedCharacter = false;

  if (forCharUnmastered.length > 0) {
    pool = forCharUnmastered;
    matchedCharacter = true;
  } else if (anyUnmastered.length > 0) {
    pool = anyUnmastered;
    matchedCharacter = false;
  } else if (forCharAll.length > 0) {
    pool = forCharAll;
    matchedCharacter = true;
  } else {
    pool = sourceList;
  }

  const conversation = pool[Math.floor(Math.random() * pool.length)];
  const options = shuffleArray([conversation.correct, conversation.wrong1, conversation.wrong2]);
  return {
    conversation,
    options,
    matchedCharacter: matchedCharacter || conversation.characterId === characterId,
  };
}

export function formatCoins(value: number): string {
  return Math.floor(value).toLocaleString('id-ID');
}

// ==================== SISTEM RANK SEMUA LEVEL ====================
export interface RankTier {
  id: string;
  title: string;
  emoji: string;
  minLevel: number;
  maxLevel: number | null;
  description: string;
}

export const RANK_TIERS: RankTier[] = [
  {
    id: 'warga_anyar',
    title: 'Warga Anyar',
    emoji: '🌱',
    minLevel: 1,
    maxLevel: 2,
    description: 'Baru tiba di kampung Sunda dan mulai menyapa warga.',
  },
  {
    id: 'sobat_lembur',
    title: 'Sobat Lembur',
    emoji: '🎋',
    minLevel: 3,
    maxLevel: 5,
    description: 'Mulai akrab dengan sapaan harian di pekarangan saung.',
  },
  {
    id: 'pamuda_basa',
    title: 'Pamuda Basa',
    emoji: '📜',
    minLevel: 6,
    maxLevel: 9,
    description: 'Aktif bercakap-cakap Sunda dengan berbagai warga.',
  },
  {
    id: 'juru_basa',
    title: 'Juru Basa',
    emoji: '🎭',
    minLevel: 10,
    maxLevel: 14,
    description: 'Cakap dan luwes menjawab percakapan bahasa Sunda.',
  },
  {
    id: 'pinisepuh_saung',
    title: 'Pinisepuh Saung',
    emoji: '👑',
    minLevel: 15,
    maxLevel: 21,
    description: 'Teladan sopan santun dan bahasa Sunda halus.',
  },
  {
    id: 'maestro_sunda',
    title: 'Maestro Sunda',
    emoji: '🏆',
    minLevel: 22,
    maxLevel: null,
    description: 'Peringkat tertinggi pelestari budaya & bahasa Sunda.',
  },
];

export function getPlayerLevel(totalCorrect: number): number {
  return 1 + Math.max(0, Math.floor(totalCorrect));
}

export function getRankForLevel(level: number): RankTier {
  const safeLevel = Math.max(1, Math.floor(level));
  for (let i = RANK_TIERS.length - 1; i >= 0; i -= 1) {
    if (safeLevel >= RANK_TIERS[i].minLevel) return RANK_TIERS[i];
  }
  return RANK_TIERS[0];
}

export function getNextRank(level: number): RankTier | null {
  const safeLevel = Math.max(1, Math.floor(level));
  return RANK_TIERS.find((tier) => tier.minLevel > safeLevel) ?? null;
}

export interface RankEntry {
  playerName: string;
  level: number;
  rankTitle: string;
  rankEmoji: string;
  coins: number;
  masteredCount: number;
  totalConversations: number;
  updatedAt: string;
}

export function loadRankBoard(): RankEntry[] {
  try {
    const raw = window.localStorage.getItem(RANK_BOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RankEntry =>
          item &&
          typeof item.playerName === 'string' &&
          typeof item.level === 'number' &&
          typeof item.coins === 'number' &&
          typeof item.rankTitle === 'string'
      )
      .sort((a, b) => {
        if (b.coins !== a.coins) return b.coins - a.coins;
        if (b.level !== a.level) return b.level - a.level;
        return b.masteredCount - a.masteredCount;
      });
  } catch {
    return [];
  }
}

export function upsertRankEntry(entry: RankEntry): RankEntry[] {
  try {
    const current = loadRankBoard();
    const key = entry.playerName.trim().toLowerCase();
    const idx = current.findIndex((item) => item.playerName.trim().toLowerCase() === key);

    let next: RankEntry[];
    if (idx === -1) {
      next = [...current, entry];
    } else {
      const existing = current[idx];
      const bestCoins = Math.max(existing.coins, entry.coins);
      const bestLevel = Math.max(existing.level, entry.level);
      const bestMastered = Math.max(existing.masteredCount, entry.masteredCount);
      const bestRank = getRankForLevel(bestLevel);
      const updated: RankEntry = {
        ...entry,
        coins: bestCoins,
        level: bestLevel,
        masteredCount: bestMastered,
        rankTitle: bestRank.title,
        rankEmoji: bestRank.emoji,
      };
      next = current.map((item, i) => (i === idx ? updated : item));
    }

    next.sort((a, b) => {
      if (b.coins !== a.coins) return b.coins - a.coins;
      if (b.level !== a.level) return b.level - a.level;
      return b.masteredCount - a.masteredCount;
    });

    const trimmed = next.slice(0, 50);
    window.localStorage.setItem(RANK_BOARD_STORAGE_KEY, JSON.stringify(trimmed));
    return trimmed;
  } catch {
    return [entry];
  }
}

