import type { Language } from './language'

type Translation = Readonly<{
  metadata: Readonly<{
    title: string
    description: string
  }>
  navigationLabel: string
  languageLabel: string
  play: string
  home: Readonly<{
    tagline: string
    headlineStart: string
    headlineEnd: string
    introduction: string
    freshFromToyBox: string
    pickYourNonsense: string
    gameCount: string
    gameNumber: string
    gameTitle: string
    gameDescription: string
    playGameLabel: string
    playNow: string
    secureish: string
  }>
  footer: Readonly<{
    supervised: string
    purpose: string
  }>
  error: Readonly<{
    heading: string
    message: string
    retry: string
    home: string
  }>
  passwordGame: Readonly<{
    backToArcade: string
    badge: string
    title: string
    introduction: string
    currentDifficulty: string
    ruleProgress: (rule: number, total: number) => string
    passwordLabel: string
    passwordWarning: string
    rulesHeading: string
    ruleLabel: (rule: number) => string
    ruleRevealed: (rule: number, description: string) => string
    difficultyUnlocked: (difficulty: string) => string
    passed: string
    notYet: string
    completionKicker: string
    completionHeading: string
    completionMessage: string
    completionImageAlt: string
    difficulties: Readonly<
      Record<
        'cozy' | 'mischief' | 'noMercy',
        Readonly<{ name: string; message: string; imageAlt: string }>
      >
    >
    rules: readonly string[]
  }>
}>

export const translations: Record<Language, Translation> = {
  en: {
    metadata: {
      title: 'karamel.games · small games, big nonsense',
      description:
        "karamel.games is Karamel's cozy internet arcade for delightfully unserious browser games.",
    },
    navigationLabel: 'Primary navigation',
    languageLabel: 'Language',
    play: 'Play',
    home: {
      tagline: "Karamel's tiny internet arcade",
      headlineStart: 'Small games,',
      headlineEnd: 'big nonsense.',
      introduction:
        'A cozy corner of the internet for delightfully unserious games, supervised by one extremely qualified cat.',
      freshFromToyBox: 'Fresh from the toy box',
      pickYourNonsense: 'Pick your nonsense',
      gameCount: '1 game · more mischief soon',
      gameNumber: 'Game 001',
      gameTitle: 'The Password Game',
      gameDescription:
        'Make a password. Follow the rules. Question every life choice that brought you here.',
      playGameLabel: 'Play The Password Game',
      playNow: 'Play now',
      secureish: 'seems secure-ish',
    },
    footer: {
      supervised: 'Made under the supervision of Karamel.',
      purpose: 'Built for giggles, not productivity.',
    },
    error: {
      heading: 'Karamel found a loose wire.',
      message:
        'The page took an unscheduled catnap. Your data is still private.',
      retry: 'Try again',
      home: 'Go home',
    },
    passwordGame: {
      backToArcade: 'Back to the arcade',
      badge: 'Game 001 · now playable',
      title: 'The Password Game',
      introduction:
        'Please Karamel by obeying one perfectly reasonable rule at a time.',
      currentDifficulty: 'Current difficulty',
      ruleProgress: (rule, total) => `Rule ${rule} of ${total}`,
      passwordLabel: 'Your playful password',
      passwordWarning:
        'Playground only: do not enter a real password or anything secret.',
      rulesHeading: 'Password rules',
      ruleLabel: (rule) => `Rule ${rule}`,
      ruleRevealed: (rule, description) =>
        `Rule ${rule} revealed: ${description}`,
      difficultyUnlocked: (difficulty) => `${difficulty} unlocked.`,
      passed: 'Passed',
      notYet: 'Not yet',
      completionKicker: 'All thirty rules passed',
      completionHeading: 'Password accepted!',
      completionMessage:
        'Karamel has inspected the nonsense and officially approves.',
      completionImageAlt: 'Karamel celebrates as the password champion',
      difficulties: {
        cozy: {
          name: 'Cozy Warm-up',
          message:
            'Karamel is being suspiciously helpful. Enjoy it while it lasts.',
          imageAlt: 'Karamel welcomes you beside a rulebook and a ball of yarn',
        },
        mischief: {
          name: 'Mischief Mode',
          message:
            'The spectacles are on. Karamel has started grading with a red pencil.',
          imageAlt:
            'Karamel invents trickier rules with spectacles and a red pencil',
        },
        noMercy: {
          name: 'Karamel Has No Mercy',
          message:
            'The cape is on. The rulebook stack has become structurally concerning.',
          imageAlt:
            'Karamel becomes the final boss behind a towering stack of rulebooks',
        },
      },
      rules: [
        'Your password must be at least 5 characters long.',
        'Your password must contain a number.',
        'Your password must contain an uppercase letter.',
        'Your password must contain a special character.',
        'Your password must contain the word “cat”.',
        'All digits add up to 10.',
        'Your password must contain a month name.',
        'Your password must contain a Roman numeral: I, V, X, L, C, D, or M.',
        'Your password must contain Karamel’s favorite snack: fish.',
        'Your password must be between 25 and 40 characters long.',
        'Your password must contain a cat emoji: 🐈 or 🐱.',
        'Your password must contain exactly four digits.',
        'Your password must contain a doubled letter, like “rr”.',
        'Your password must contain the word “meow”.',
        'Your password must contain all five vowels: a, e, i, o, and u.',
        'Your password must start with an uppercase letter and end with a lowercase letter.',
        'Your password must contain a three-letter palindrome, like “pop”.',
        'Your password must contain exactly two special characters.',
        'Read together, your password’s digits must form a prime number.',
        'Your password must be exactly 37 characters long.',
        'Your digits must appear in non-decreasing order.',
        'Your password must contain the word “purr”.',
        'Your password must contain gold’s symbol, “Au” (case-sensitive).',
        'Your password must contain three consecutive alphabet letters, like “abc”.',
        'Your password must contain exactly 11 vowels.',
        'Your password must contain exactly five of the letter “a”.',
        'Your password must contain its own length: “37”.',
        'Your two special characters must be different from each other.',
        'Your first and last character must be the same letter (case does not matter).',
        'Your password must contain cat, fish, meow, and purr in that exact order.',
      ],
    },
  },
  tr: {
    metadata: {
      title: 'karamel.games · küçük oyunlar, büyük saçmalıklar',
      description:
        "karamel.games, Karamel'in tatlı derecede ciddiyetsiz tarayıcı oyunlarıyla dolu sıcacık internet oyun salonudur.",
    },
    navigationLabel: 'Ana gezinme',
    languageLabel: 'Dil',
    play: 'Oyna',
    home: {
      tagline: "Karamel'in minik internet oyun salonu",
      headlineStart: 'Küçük oyunlar,',
      headlineEnd: 'büyük saçmalıklar.',
      introduction:
        'Son derece yetkin bir kedinin gözetiminde, tatlı derecede ciddiyetsiz oyunlar için internette sıcacık bir köşe.',
      freshFromToyBox: 'Oyuncak kutusundan taptaze',
      pickYourNonsense: 'Saçmalığını seç',
      gameCount: '1 oyun · yakında daha fazla yaramazlık',
      gameNumber: 'Oyun 001',
      gameTitle: 'Şifre Oyunu',
      gameDescription:
        'Bir şifre oluştur. Kurallara uy. Seni buraya getiren tüm hayat seçimlerini sorgula.',
      playGameLabel: "Şifre Oyunu'nu oyna",
      playNow: 'Hemen oyna',
      secureish: 'güvenli sayılır gibi',
    },
    footer: {
      supervised: "Karamel'in gözetiminde yapıldı.",
      purpose: 'Kıkırdamak için yapıldı, üretkenlik için değil.',
    },
    error: {
      heading: 'Karamel gevşek bir kablo buldu.',
      message: 'Sayfa plansız bir kedi uykusuna daldı. Verilerin hâlâ gizli.',
      retry: 'Tekrar dene',
      home: 'Ana sayfaya dön',
    },
    passwordGame: {
      backToArcade: 'Oyun salonuna dön',
      badge: 'Oyun 001 · şimdi oynanabilir',
      title: 'Şifre Oyunu',
      introduction:
        "Her seferinde son derece makul bir kurala uyarak Karamel'i memnun et.",
      currentDifficulty: 'Mevcut zorluk',
      ruleProgress: (rule, total) => `Kural ${rule} / ${total}`,
      passwordLabel: 'Eğlencelik şifren',
      passwordWarning:
        'Yalnızca oyun alanı: gerçek bir şifre veya gizli bir bilgi girme.',
      rulesHeading: 'Şifre kuralları',
      ruleLabel: (rule) => `Kural ${rule}`,
      ruleRevealed: (rule, description) =>
        `Kural ${rule} gösterildi: ${description}`,
      difficultyUnlocked: (difficulty) => `${difficulty} açıldı.`,
      passed: 'Geçti',
      notYet: 'Henüz değil',
      completionKicker: 'Otuz kuralın tamamı geçti',
      completionHeading: 'Şifre kabul edildi!',
      completionMessage: 'Karamel saçmalığı inceledi ve resmen onayını verdi.',
      completionImageAlt: 'Karamel şifre şampiyonu olarak kutlama yapıyor',
      difficulties: {
        cozy: {
          name: 'Sıcacık Isınma',
          message:
            'Karamel şüpheli derecede yardımsever. Fırsat varken tadını çıkar.',
          imageAlt:
            'Karamel bir kural kitabı ve yün yumağının yanında seni karşılıyor',
        },
        mischief: {
          name: 'Yaramazlık Modu',
          message:
            'Gözlükler takıldı. Karamel kırmızı kalemle not vermeye başladı.',
          imageAlt:
            'Karamel gözlükleri ve kırmızı kalemiyle daha zorlu kurallar icat ediyor',
        },
        noMercy: {
          name: "Karamel'in Merhameti Yok",
          message:
            'Pelerin takıldı. Kural kitabı yığını yapısal açıdan endişe verici.',
          imageAlt:
            'Karamel dev bir kural kitabı yığınının ardında son bölüm canavarına dönüşüyor',
        },
      },
      rules: [
        'Şifren en az 5 karakter uzunluğunda olmalı.',
        'Şifren bir rakam içermeli.',
        'Şifren bir büyük harf içermeli.',
        'Şifren bir özel karakter içermeli.',
        'Şifren “cat” sözcüğünü içermeli.',
        'Tüm rakamların toplamı 10 olmalı.',
        'Şifren İngilizce bir ay adı içermeli.',
        'Şifren şu Roma rakamlarından birini içermeli: I, V, X, L, C, D veya M.',
        "Şifren Karamel'in en sevdiği atıştırmalığı içermeli: fish.",
        'Şifren 25 ile 40 karakter uzunluğunda olmalı.',
        'Şifren bir kedi emojisi içermeli: 🐈 veya 🐱.',
        'Şifren tam olarak dört rakam içermeli.',
        'Şifren “rr” gibi çiftlenmiş bir harf içermeli.',
        'Şifren “meow” sözcüğünü içermeli.',
        'Şifren şu beş sesli harfin tamamını içermeli: a, e, i, o ve u.',
        'Şifren büyük harfle başlayıp küçük harfle bitmeli.',
        'Şifren “pop” gibi üç harfli bir palindrom içermeli.',
        'Şifren tam olarak iki özel karakter içermeli.',
        'Şifrendeki rakamlar birlikte okunduğunda bir asal sayı oluşturmalı.',
        'Şifren tam olarak 37 karakter uzunluğunda olmalı.',
        'Şifrendeki rakamlar azalmayan sırada yer almalı.',
        'Şifren “purr” sözcüğünü içermeli.',
        'Şifren altının simgesi olan “Au”yu içermeli (büyük-küçük harfe duyarlı).',
        'Şifren “abc” gibi İngiliz alfabesinden art arda üç harf içermeli.',
        'Şifren tam olarak 11 sesli harf içermeli.',
        'Şifren tam olarak beş adet “a” harfi içermeli.',
        'Şifren kendi uzunluğu olan “37”yi içermeli.',
        'Şifrendeki iki özel karakter birbirinden farklı olmalı.',
        'Şifrenin ilk ve son karakteri aynı harf olmalı (büyük-küçük harf fark etmez).',
        'Şifren cat, fish, meow ve purr sözcüklerini tam olarak bu sırayla içermeli.',
      ],
    },
  },
}
