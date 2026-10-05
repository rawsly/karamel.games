import type { Language } from './language'
import type {
  CloudCategoryId,
  CloudRelationship,
} from '../learning/cloud-atlas/cloudCatalog'

type Translation = Readonly<{
  metadata: Readonly<{
    title: string
    description: string
  }>
  navigationLabel: string
  languageLabel: string
  learn: string
  play: string
  home: Readonly<{
    tagline: string
    headlineStart: string
    headlineEnd: string
    introduction: string
    freshFromToyBox: string
    pickYourNonsense: string
    gameCount: string
    sudokuNumber: string
    sudokuTitle: string
    sudokuDescription: string
    playSudokuLabel: string
    playSudoku: string
    radioNumber: string
    radioTitle: string
    radioDescription: string
    exploreRadioLabel: string
    exploreRadio: string
    gameNumber: string
    gameTitle: string
    gameDescription: string
    playGameLabel: string
    playNow: string
    secureish: string
    learningKicker: string
    learningHeading: string
    cloudAtlasTitle: string
    cloudAtlasDescription: string
    exploreCloudAtlas: string
  }>
  footer: Readonly<{
    supervised: string
    purpose: string
  }>
  worldRadio: Readonly<{
    metadata: Readonly<{ title: string; description: string }>
    badge: string
    kicker: string
    title: string
    introduction: string
    globeLabel: string
    instructions: string
    status: string
    hostStatus: string
    catGuide: string
    backToArcade: string
    stationsHeading: string
    stationsInCountry: (country: string) => string
    chooseCountry: string
    countryCatalogLoading: (country: string) => string
    countryCatalogCoverage: (stations: number) => string
    countryCatalogError: string
    countryCatalogEmpty: string
    catalogLoading: string
    catalogCoverage: (stations: number, countries: number) => string
    catalogFallback: string
    retryDirectory: string
    retryStation: string
    unsupportedStream: string
    clusterLabel: (stations: number, country: string) => string
    clusterHeading: string
    allStations: string
    globeUnavailable: string
    playStation: (station: string) => string
    nowPlaying: string
    nothingPlaying: string
    loadingStation: string
    playingFrom: (city: string, country: string) => string
    pause: string
    resume: string
    stop: string
    volume: string
    shortcuts: string
    shortcutHeading: string
    shortcutPlayback: string
    shortcutStations: string
    shortcutSearch: string
    shortcutVolume: string
    searchStations: string
    closeSearch: string
    searchLabel: string
    searchScope: string
    searchEmpty: string
    searchListen: (station: string) => string
    streamError: string
    factLabel: string
    dismissFact: string
    facts: readonly string[]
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
  cloudAtlas: Readonly<{
    metadata: Readonly<{
      title: string
      description: string
    }>
    title: string
    badge: string
    subtitle: string
    guide: string
    guideHalfway: string
    guideComplete: string
    backToArcade: string
    lastReviewed: string
    progress: (explored: number, total: number) => string
    reset: string
    cloudCategoriesLabel: string
    architectureView: string
    providerView: string
    openInArchitecture: (category: string, provider: string) => string
    architectureGroups: Readonly<{
      edge: string
      dnsCdn: string
      apiLoadBalancing: string
      runtimes: string
      data: string
      storageBranch: string
      async: string
      crossCutting: string
      security: string
      observability: string
    }>
    sameJob: string
    keyDifference: string
    billingDrivers: string
    bestFit: string
    memoryHook: string
    officialDocumentation: string
    sourceNote: string
    providerComparison: string
    pricingCalculator: (provider: string) => string
    providerNames: Readonly<Record<'aws' | 'gcp', string>>
    relationshipLabels: Readonly<Record<CloudRelationship, string>>
    categories: Readonly<
      Record<
        CloudCategoryId,
        Readonly<{
          title: string
          purpose: string
          difference: string
          billing: string
          bestFor: Readonly<Record<'aws' | 'gcp', string>>
          memory: string
        }>
      >
    >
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
    learn: 'Learning',
    play: 'Play',
    home: {
      tagline: "Karamel's tiny internet arcade",
      headlineStart: 'Small games,',
      headlineEnd: 'big nonsense.',
      introduction:
        'A cozy corner of the internet for delightfully unserious games, supervised by one extremely qualified cat.',
      freshFromToyBox: 'Fresh from the toy box',
      pickYourNonsense: 'Pick your nonsense',
      gameCount: '3 games · more mischief soon',
      sudokuNumber: 'Game 002 · Daily',
      sudokuTitle: 'Karamel Sudoku',
      sudokuDescription:
        'A fresh grid every day. Every number feeds the cat. Everybody wins.',
      playSudokuLabel: 'Play Karamel Sudoku',
      playSudoku: "Play today's puzzle",
      radioNumber: 'Experience 003 · First signal',
      radioTitle: 'Worldwide Radio',
      radioDescription:
        'Spin the globe. Find a signal. Hear what the world is listening to.',
      exploreRadioLabel: 'Explore Worldwide Radio',
      exploreRadio: 'Explore the world',
      gameNumber: 'Game 001',
      gameTitle: 'The Password Game',
      gameDescription:
        'Make a password. Follow the rules. Question every life choice that brought you here.',
      playGameLabel: 'Play The Password Game',
      playNow: 'Play now',
      secureish: 'seems secure-ish',
      learningKicker: 'Learning lab',
      learningHeading: 'Decode something useful',
      cloudAtlasTitle: 'Karamel’s Cloud Atlas',
      cloudAtlasDescription:
        'Compare AWS and Google Cloud without opening forty-seven documentation tabs.',
      exploreCloudAtlas: 'Explore Karamel’s Cloud Atlas',
    },
    footer: {
      supervised: 'Made under the supervision of Karamel.',
      purpose: 'Built for giggles, not productivity.',
    },
    worldRadio: {
      metadata: {
        title: 'Worldwide Radio · karamel.games',
        description:
          'Explore an interactive 3D globe built for discovering radio stations around the world.',
      },
      badge: 'Live signals',
      kicker: 'Worldwide Radio',
      title: 'The whole world is on the dial.',
      introduction:
        'Take the globe for a spin. Pick a tiny cat and Karamel will tune into a live station from somewhere new.',
      globeLabel: 'Interactive 3D world map',
      instructions: 'Drag to explore · Scroll to zoom',
      status: 'Stations are live — tap a signal',
      hostStatus: 'Karamel is listening',
      catGuide: 'Follow the paw prints to a new sound',
      backToArcade: 'Back to the arcade',
      stationsHeading: 'Pick a cat station',
      stationsInCountry: (country) => `Stations in ${country}`,
      chooseCountry: 'Pick a dot on the globe to explore its country',
      countryCatalogLoading: (country) =>
        `Finding more stations in ${country}…`,
      countryCatalogCoverage: (stations) => `${stations} stations available`,
      countryCatalogError: 'Could not fetch more — showing known stations.',
      countryCatalogEmpty:
        'No additional stations found — showing known stations.',
      catalogLoading: 'Karamel is scanning the worldwide dial…',
      catalogCoverage: (stations, countries) =>
        `${stations} stations across ${countries} countries`,
      catalogFallback:
        'The worldwide directory is napping — showing starter stations.',
      retryDirectory: 'Retry directory',
      retryStation: 'Retry station',
      unsupportedStream:
        'Your browser cannot play this stream format. Choose another station.',
      clusterLabel: (stations, country) =>
        `${stations} stations near this pin in ${country}`,
      clusterHeading: 'Stations near this pin',
      allStations: 'All countries',
      globeUnavailable:
        '3D view is unavailable. Explore stations using the list.',
      playStation: (station) => `Play ${station}`,
      nowPlaying: 'Now playing',
      nothingPlaying: 'Nothing playing — pick a station',
      loadingStation: 'Tuning the whiskers…',
      playingFrom: (city, country) => (city ? `${city}, ${country}` : country),
      pause: 'Pause',
      resume: 'Resume',
      stop: 'Stop station',
      volume: 'Volume',
      shortcuts:
        'Space: play/pause · ←/→: station · /: search · Arrow ↑/↓: volume',
      searchStations: 'Search stations',
      shortcutHeading: 'Keyboard shortcuts',
      shortcutPlayback: 'Play / pause',
      shortcutStations: 'Stations',
      shortcutSearch: 'Search',
      shortcutVolume: 'Volume',
      closeSearch: 'Close',
      searchLabel: 'Station, country, or city',
      searchScope: 'Search stations loaded in this session.',
      searchEmpty: 'No matching stations.',
      searchListen: (station) => `Listen to ${station}`,
      streamError: 'This signal slipped away. Try another station.',
      factLabel: "Karamel's radio fact",
      dismissFact: 'Dismiss fact',
      facts: [
        'Radio waves have the longest wavelengths in the electromagnetic spectrum. Karamel approves of anything measured in extra-long yarn.',
        'Some radio wavelengths are longer than our entire planet. That is an unreasonable but impressive ball of yarn.',
        'Radio waves travel at the speed of light in a vacuum. Karamel still reaches the food bowl first.',
        'One hertz means one cycle per second. Karamel measures frequency in purrs, naturally.',
        'Antennas let transmitters send radio energy and receivers catch it. Basically: enormous electronic cat ears.',
        'A radio turns electromagnetic signals into speaker vibrations. Congratulations, this is a scientifically sanctioned dance floor.',
        'Stars and other objects in space emit radio waves. The universe has been running a late-night station all along.',
        'The ionosphere can bend or reflect some radio signals, and solar activity changes it. Even the Sun fiddles with the dial.',
      ],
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
    cloudAtlas: {
      metadata: {
        title: 'Karamel’s Cloud Atlas · karamel.games',
        description:
          'Explore an interactive AWS and Google Cloud cheatsheet with architecture diagrams, service comparisons, and practical differences.',
      },
      title: 'Karamel’s Cloud Atlas',
      badge: 'Learning Lab 001',
      subtitle:
        'AWS ↔ Google Cloud, without the forty-seven documentation tabs.',
      guide: 'Same workload. Different-shaped clouds.',
      guideHalfway: 'Half the cloud map decoded. Your tabs may now rest.',
      guideComplete: 'Cross-cloud cartographer status: officially unlocked.',
      backToArcade: 'Back to the arcade',
      lastReviewed: 'Last reviewed · July 2026',
      progress: (explored, total) => `${explored} of ${total} systems decoded`,
      reset: 'Reset progress',
      cloudCategoriesLabel: 'Cloud categories',
      architectureView: 'Application architecture',
      providerView: 'Architecture provider',
      openInArchitecture: (category, provider) =>
        `Open ${category} in the ${provider} architecture`,
      architectureGroups: {
        edge: 'Traffic enters',
        dnsCdn: 'DNS & CDN',
        apiLoadBalancing: 'API & load balancing',
        runtimes: 'Application runs',
        data: 'Data lives',
        storageBranch: 'Object storage branch',
        async: 'Work moves asynchronously',
        crossCutting: 'Cross-cutting layer',
        security: 'Identity & access',
        observability: 'Observability',
      },
      sameJob: 'Same job',
      keyDifference: 'Key difference',
      billingDrivers: 'Billing drivers',
      bestFit: 'Best fit',
      memoryHook: 'Karamel’s memory hook',
      officialDocumentation: 'Official documentation',
      sourceNote:
        'Cloud products change. Verify architecture and cost decisions with current provider documentation.',
      providerComparison: 'Official provider comparison',
      pricingCalculator: (provider) => `${provider} pricing calculator`,
      providerNames: { aws: 'AWS', gcp: 'Google Cloud' },
      relationshipLabels: {
        close: 'Close match',
        overlap: 'Overlapping tools',
        different: 'Different models',
        'no-direct-match': 'No direct match',
      },
      categories: {
        compute: {
          title: 'Virtual machines',
          purpose:
            'Rent resizable virtual machines with control over the operating system.',
          difference:
            'The core model is similar, but instance families, networking defaults, disks, and discount programs differ.',
          billing:
            'Machine shape and runtime, attached disks, operating system, region, and outbound traffic.',
          bestFor: {
            aws: 'Broad instance choice and workloads already integrated with the AWS ecosystem.',
            gcp: 'Flexible machine shapes and workloads that benefit from Google’s global network.',
          },
          memory: 'EC2 and Compute Engine both rent you the box.',
        },
        serverless: {
          title: 'Serverless functions and workflows',
          purpose:
            'Run event-driven code and orchestrate steps without managing servers.',
          difference:
            'Triggers, deployment packaging, runtime limits, and workflow integrations use different provider ecosystems.',
          billing:
            'Requests, execution duration, allocated resources, and workflow transitions.',
          bestFor: {
            aws: 'Event-driven applications built around AWS event sources and integrations.',
            gcp: 'Event-driven functions connected to Cloud Run and Google Cloud events.',
          },
          memory: 'Lambda and Cloud Run functions wake up when work arrives.',
        },
        containers: {
          title: 'Containers',
          purpose:
            'Build, store, schedule, and scale containerized applications.',
          difference:
            'Kubernetes maps closely, while ECS, Fargate, Cloud Run, and GKE Autopilot divide orchestration and infrastructure ownership differently.',
          billing:
            'Compute capacity, cluster management mode, storage, and network traffic.',
          bestFor: {
            aws: 'AWS-native orchestration with ECS or managed Kubernetes with EKS.',
            gcp: 'Kubernetes-focused teams using GKE or simpler container apps on Cloud Run.',
          },
          memory:
            'EKS meets GKE; the managed-container paths overlap instead of matching.',
        },
        'object-storage': {
          title: 'Object storage',
          purpose:
            'Store durable objects such as media, backups, logs, and static assets.',
          difference:
            'Both use buckets and storage classes, but lifecycle rules, consistency details, access controls, and transfer pricing differ.',
          billing:
            'Stored bytes, operation count, retrieval tier, and network transfer.',
          bestFor: {
            aws: 'Object workloads deeply connected to AWS services and S3’s ecosystem.',
            gcp: 'Object workloads connected to Google Cloud data, compute, and analytics tools.',
          },
          memory:
            'S3 and Cloud Storage are the cloud’s giant object cupboards.',
        },
        'relational-databases': {
          title: 'Relational databases',
          purpose:
            'Run managed SQL databases without operating the underlying hosts.',
          difference:
            'RDS maps closely to Cloud SQL and Aurora overlaps AlloyDB; globally distributed Spanner has no single AWS twin.',
          billing:
            'Database compute, storage, I/O, backups, replicas, and network traffic.',
          bestFor: {
            aws: 'Managed traditional engines through RDS or AWS-optimized relational workloads on Aurora.',
            gcp: 'Cloud SQL for familiar engines, AlloyDB for PostgreSQL performance, or Spanner for global scale.',
          },
          memory:
            'Match the database engine and scale model before matching the logo.',
        },
        nosql: {
          title: 'NoSQL databases',
          purpose:
            'Store non-relational data for low-latency applications at scale.',
          difference:
            'DynamoDB, DocumentDB, Firestore, and Bigtable use different key-value, document, and wide-column models.',
          billing:
            'Reads and writes, stored data, provisioned or automatic capacity, and indexes.',
          bestFor: {
            aws: 'Key-value access with DynamoDB or MongoDB-compatible document workloads with DocumentDB.',
            gcp: 'Application documents with Firestore or high-throughput wide-column workloads with Bigtable.',
          },
          memory: 'NoSQL is a neighborhood, not one house.',
        },
        networking: {
          title: 'Networking and delivery',
          purpose:
            'Connect, route, balance, protect, and deliver application traffic.',
          difference:
            'The jobs align well, but AWS is region-centered while Google Cloud exposes more global networking resources.',
          billing:
            'Load-balancer processing, public addresses, NAT, requests, and data transfer.',
          bestFor: {
            aws: 'Modular, region-oriented networking across the broad AWS service catalog.',
            gcp: 'Applications that benefit from global load balancing and Google’s backbone.',
          },
          memory: 'VPC to VPC, Route 53 to Cloud DNS, CloudFront to Cloud CDN.',
        },
        messaging: {
          title: 'Messaging and events',
          purpose: 'Decouple systems with queues, topics, and event routing.',
          difference:
            'SQS, SNS, and EventBridge separate queueing, fan-out, and routing; Cloud Tasks, Pub/Sub, and Eventarc draw those lines differently.',
          billing:
            'Operations or messages, retained data, delivery attempts, and network traffic.',
          bestFor: {
            aws: 'Explicit queue, fan-out, and event-bus patterns using specialized services.',
            gcp: 'Global publish/subscribe, scheduled task delivery, and Google Cloud event routing.',
          },
          memory: 'Compare delivery semantics before service names.',
        },
        security: {
          title: 'Identity and security',
          purpose:
            'Control access, identities, encryption keys, and application secrets.',
          difference:
            'Both are policy-based, but resource hierarchies, principals, role composition, and organization controls differ.',
          billing:
            'IAM is generally not metered; key operations, secret access, and advanced security products may be.',
          bestFor: {
            aws: 'AWS account and organization policies with granular service integrations.',
            gcp: 'Project and organization policies aligned with Google Cloud’s resource hierarchy.',
          },
          memory: 'Same least-privilege goal, different policy grammar.',
        },
        observability: {
          title: 'Observability',
          purpose:
            'Collect metrics, logs, traces, audit activity, dashboards, and alerts.',
          difference:
            'The capability sets align, but telemetry ingestion, querying, retention, and product packaging differ.',
          billing:
            'Telemetry ingestion, retention, queries, custom metrics, and alert evaluations.',
          bestFor: {
            aws: 'AWS-native metrics, logs, audit events, dashboards, and application signals.',
            gcp: 'Integrated Google Cloud metrics, logging, audit records, tracing, and alerting.',
          },
          memory:
            'CloudWatch watches AWS; Cloud Operations watches Google Cloud.',
        },
      },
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
    learn: 'Öğren',
    play: 'Oyna',
    home: {
      tagline: "Karamel'in minik internet oyun salonu",
      headlineStart: 'Küçük oyunlar,',
      headlineEnd: 'büyük saçmalıklar.',
      introduction:
        'Son derece yetkin bir kedinin gözetiminde, tatlı derecede ciddiyetsiz oyunlar için internette sıcacık bir köşe.',
      freshFromToyBox: 'Oyuncak kutusundan taptaze',
      pickYourNonsense: 'Saçmalığını seç',
      gameCount: '3 oyun · yakında daha fazla yaramazlık',
      sudokuNumber: 'Oyun 002 · Günlük',
      sudokuTitle: 'Karamel Sudoku',
      sudokuDescription:
        'Her gün taze bir tablo. Her sayı kediyi besler. Herkes kazanır.',
      playSudokuLabel: 'Karamel Sudoku oyna',
      playSudoku: 'Bugünün bulmacasını oyna',
      radioNumber: 'Deneyim 003 · İlk sinyal',
      radioTitle: 'Dünya Radyosu',
      radioDescription:
        'Küreyi çevir. Bir sinyal bul. Dünyanın ne dinlediğini duy.',
      exploreRadioLabel: 'Dünya Radyosu’nu keşfet',
      exploreRadio: 'Dünyayı keşfet',
      gameNumber: 'Oyun 001',
      gameTitle: 'Şifre Oyunu',
      gameDescription:
        'Bir şifre oluştur. Kurallara uy. Seni buraya getiren tüm hayat seçimlerini sorgula.',
      playGameLabel: "Şifre Oyunu'nu oyna",
      playNow: 'Hemen oyna',
      secureish: 'güvenli sayılır gibi',
      learningKicker: 'Öğrenme laboratuvarı',
      learningHeading: 'İşe yarar bir şeyin şifresini çöz',
      cloudAtlasTitle: 'Karamel’in Bulut Atlası',
      cloudAtlasDescription:
        'Kırk yedi dokümantasyon sekmesi açmadan AWS ile Google Cloud’u karşılaştır.',
      exploreCloudAtlas: 'Karamel’in Bulut Atlası’nı keşfet',
    },
    footer: {
      supervised: "Karamel'in gözetiminde yapıldı.",
      purpose: 'Kıkırdamak için yapıldı, üretkenlik için değil.',
    },
    worldRadio: {
      metadata: {
        title: 'Dünya Radyosu · karamel.games',
        description:
          'Dünyanın dört bir yanındaki radyo istasyonlarını keşfetmek için hazırlanmış etkileşimli 3B küreyi gez.',
      },
      badge: 'Canlı sinyaller',
      kicker: 'Dünya Radyosu',
      title: 'Bütün dünya bu frekansta.',
      introduction:
        'Küreyi biraz çevir. Minik bir kediyi seç; Karamel yeni bir yerden canlı bir radyoya bağlansın.',
      globeLabel: 'Etkileşimli 3B dünya haritası',
      instructions: 'Keşfetmek için sürükle · Yakınlaşmak için kaydır',
      status: 'İstasyonlar canlı — bir sinyale dokun',
      hostStatus: 'Karamel dinlemede',
      catGuide: 'Yeni bir sese ulaşmak için pati izlerini takip et',
      backToArcade: 'Oyun salonuna dön',
      stationsHeading: 'Bir kedi istasyonu seç',
      stationsInCountry: (country) => `${country} istasyonları`,
      chooseCountry: 'Bir ülkeyi keşfetmek için küredeki noktayı seç',
      countryCatalogLoading: (country) =>
        `${country} için daha fazla istasyon aranıyor…`,
      countryCatalogCoverage: (stations) => `${stations} istasyon mevcut`,
      countryCatalogError:
        'Daha fazlası alınamadı — bilinen istasyonlar gösteriliyor.',
      countryCatalogEmpty:
        'Başka istasyon bulunamadı — bilinen istasyonlar gösteriliyor.',
      catalogLoading: 'Karamel dünya frekanslarını tarıyor…',
      catalogCoverage: (stations, countries) =>
        `${countries} ülkede ${stations} istasyon`,
      catalogFallback:
        'Dünya dizini uyukluyor — başlangıç istasyonları gösteriliyor.',
      retryDirectory: 'Dizini yeniden dene',
      retryStation: 'İstasyonu yeniden dene',
      unsupportedStream:
        'Tarayıcın bu yayın biçimini oynatamıyor. Başka bir istasyon seç.',
      clusterLabel: (stations, country) =>
        `${country} içinde bu işaretin yakınında ${stations} istasyon`,
      clusterHeading: 'Bu işaretin yakınındaki istasyonlar',
      allStations: 'Tüm ülkeler',
      globeUnavailable:
        '3B görünüm kullanılamıyor. İstasyonları listeden keşfet.',
      playStation: (station) => `${station} radyosunu çal`,
      nowPlaying: 'Şimdi çalıyor',
      nothingPlaying: 'Bir şey çalmıyor — bir istasyon seç',
      loadingStation: 'Bıyıklar frekansı ayarlıyor…',
      playingFrom: (city, country) => (city ? `${city}, ${country}` : country),
      pause: 'Duraklat',
      resume: 'Devam et',
      stop: 'İstasyonu durdur',
      volume: 'Ses seviyesi',
      shortcuts: 'Space: çal/duraklat · ←/→: istasyon · /: ara · Ok ↑/↓: ses',
      searchStations: 'İstasyon ara',
      shortcutHeading: 'Klavye kısayolları',
      shortcutPlayback: 'Çal / duraklat',
      shortcutStations: 'İstasyonlar',
      shortcutSearch: 'Ara',
      shortcutVolume: 'Ses',
      closeSearch: 'Kapat',
      searchLabel: 'İstasyon, ülke veya şehir',
      searchScope: 'Bu oturumda yüklenen istasyonlarda ara.',
      searchEmpty: 'Eşleşen istasyon bulunamadı.',
      searchListen: (station) => `${station} dinle`,
      streamError: 'Bu sinyal kaçtı. Başka bir istasyon dene.',
      factLabel: "Karamel'in radyo bilgisi",
      dismissFact: 'Bilgiyi kapat',
      facts: [
        'Radyo dalgaları elektromanyetik tayftaki en uzun dalga boylarına sahiptir. Karamel, ekstra uzun iplerle ölçülen her şeyi onaylıyor.',
        'Bazı radyo dalga boyları gezegenimizin tamamından daha uzundur. Bu, mantıksız ama etkileyici bir ip yumağıdır.',
        'Radyo dalgaları boşlukta ışık hızında ilerler. Karamel yine de mama kabına önce ulaşır.',
        'Bir hertz, saniyede bir döngü demektir. Karamel frekansı doğal olarak mırıltıyla ölçer.',
        'Antenler vericilerin radyo enerjisi göndermesini, alıcıların da yakalamasını sağlar. Yani dev elektronik kedi kulakları.',
        'Radyo, elektromanyetik sinyalleri hoparlör titreşimlerine dönüştürür. Tebrikler, burası bilimsel onaylı bir dans pistidir.',
        'Yıldızlar ve uzaydaki başka cisimler radyo dalgaları yayar. Evren başından beri gece radyosu işletiyormuş.',
        'İyonosfer bazı radyo sinyallerini bükebilir veya yansıtabilir; Güneş etkinliği de onu değiştirir. Güneş bile frekansla oynuyor.',
      ],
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
    cloudAtlas: {
      metadata: {
        title: 'Karamel’in Bulut Atlası · karamel.games',
        description:
          'Mimari diyagramlar, hizmet karşılaştırmaları ve pratik farklarla etkileşimli AWS ve Google Cloud kısa rehberini keşfet.',
      },
      title: 'Karamel’in Bulut Atlası',
      badge: 'Öğrenme Laboratuvarı 001',
      subtitle: 'Kırk yedi dokümantasyon sekmesi olmadan AWS ↔ Google Cloud.',
      guide: 'Aynı iş yükü. Farklı şekilli bulutlar.',
      guideHalfway:
        'Bulut haritasının yarısı çözüldü. Sekmelerin dinlenebilir.',
      guideComplete: 'Bulutlar arası haritacı unvanı resmen açıldı.',
      backToArcade: 'Oyun salonuna dön',
      lastReviewed: 'Son inceleme · Temmuz 2026',
      progress: (explored, total) =>
        `${total} sistemden ${explored} tanesi çözüldü`,
      reset: 'İlerlemeyi sıfırla',
      cloudCategoriesLabel: 'Bulut kategorileri',
      architectureView: 'Uygulama mimarisi',
      providerView: 'Mimari sağlayıcısı',
      openInArchitecture: (category, provider) =>
        `${provider} mimarisinde ${category} karşılaştırmasını aç`,
      architectureGroups: {
        edge: 'Trafik girer',
        dnsCdn: 'DNS ve CDN',
        apiLoadBalancing: 'API ve yük dengeleme',
        runtimes: 'Uygulama çalışır',
        data: 'Veri yaşar',
        storageBranch: 'Nesne depolama kolu',
        async: 'İş eşzamansız ilerler',
        crossCutting: 'Katmanlar arası',
        security: 'Kimlik ve erişim',
        observability: 'Gözlemlenebilirlik',
      },
      sameJob: 'Aynı iş',
      keyDifference: 'Temel fark',
      billingDrivers: 'Maliyeti belirleyenler',
      bestFit: 'En uygun kullanım',
      memoryHook: 'Karamel’in hafıza ipucu',
      officialDocumentation: 'Resmî dokümantasyon',
      sourceNote:
        'Bulut ürünleri değişir. Mimari ve maliyet kararlarını güncel sağlayıcı dokümantasyonuyla doğrula.',
      providerComparison: 'Resmî sağlayıcı karşılaştırması',
      pricingCalculator: (provider) => `${provider} fiyat hesaplayıcısı`,
      providerNames: { aws: 'AWS', gcp: 'Google Cloud' },
      relationshipLabels: {
        close: 'Yakın eşleşme',
        overlap: 'Örtüşen araçlar',
        different: 'Farklı modeller',
        'no-direct-match': 'Doğrudan eşleşme yok',
      },
      categories: {
        compute: {
          title: 'Sanal makineler',
          purpose:
            'İşletim sistemi kontrolüyle yeniden boyutlandırılabilir sanal makineler kirala.',
          difference:
            'Temel model benzerdir; sunucu aileleri, ağ varsayılanları, diskler ve indirim programları farklıdır.',
          billing:
            'Makine boyutu ve çalışma süresi, bağlı diskler, işletim sistemi, bölge ve dışarı veri aktarımı.',
          bestFor: {
            aws: 'Geniş sunucu seçeneği ve AWS ekosistemiyle entegre iş yükleri.',
            gcp: 'Esnek makine boyutları ve Google’ın küresel ağından yararlanan iş yükleri.',
          },
          memory: 'EC2 ve Compute Engine sana kutuyu kiralar.',
        },
        serverless: {
          title: 'Sunucusuz fonksiyonlar ve iş akışları',
          purpose:
            'Sunucu yönetmeden olay odaklı kod çalıştır ve adımları düzenle.',
          difference:
            'Tetikleyiciler, dağıtım paketleri, çalışma sınırları ve iş akışı entegrasyonları sağlayıcı ekosistemine göre değişir.',
          billing:
            'İstekler, çalışma süresi, ayrılan kaynaklar ve iş akışı geçişleri.',
          bestFor: {
            aws: 'AWS olay kaynakları ve entegrasyonları etrafında kurulan uygulamalar.',
            gcp: 'Cloud Run ve Google Cloud olaylarına bağlı fonksiyonlar.',
          },
          memory: 'Lambda ve Cloud Run functions iş geldiğinde uyanır.',
        },
        containers: {
          title: 'Konteynerler',
          purpose:
            'Konteyner uygulamalarını oluştur, sakla, zamanla ve ölçekle.',
          difference:
            'Kubernetes yakından eşleşir; ECS, Fargate, Cloud Run ve GKE Autopilot yönetim sorumluluğunu farklı böler.',
          billing:
            'İşlem kapasitesi, küme yönetim biçimi, depolama ve ağ trafiği.',
          bestFor: {
            aws: 'ECS ile AWS’e özgü orkestrasyon veya EKS ile yönetilen Kubernetes.',
            gcp: 'GKE kullanan Kubernetes ekipleri veya Cloud Run üzerindeki daha basit uygulamalar.',
          },
          memory:
            'EKS, GKE ile buluşur; yönetilen yollar birebir değil, örtüşür.',
        },
        'object-storage': {
          title: 'Nesne depolama',
          purpose:
            'Medya, yedek, günlük ve statik dosya gibi dayanıklı nesneleri sakla.',
          difference:
            'İkisi de bucket ve depolama sınıfları kullanır; yaşam döngüsü, erişim kontrolü ve aktarım ücretleri farklıdır.',
          billing:
            'Saklanan bayt, işlem sayısı, erişim katmanı ve ağ aktarımı.',
          bestFor: {
            aws: 'AWS hizmetlerine ve S3 ekosistemine derinden bağlı nesne iş yükleri.',
            gcp: 'Google Cloud veri, işlem ve analiz araçlarına bağlı nesne iş yükleri.',
          },
          memory: 'S3 ve Cloud Storage bulutun dev nesne dolaplarıdır.',
        },
        'relational-databases': {
          title: 'İlişkisel veritabanları',
          purpose:
            'Alttaki sunucuları işletmeden yönetilen SQL veritabanları çalıştır.',
          difference:
            'RDS, Cloud SQL ile yakından eşleşir; Aurora, AlloyDB ile örtüşür; küresel Spanner’ın tek bir AWS ikizi yoktur.',
          billing:
            'Veritabanı işlemi, depolama, I/O, yedekler, replikalar ve ağ trafiği.',
          bestFor: {
            aws: 'RDS ile geleneksel motorlar veya Aurora ile AWS’e uyarlanmış ilişkisel iş yükleri.',
            gcp: 'Tanıdık motorlar için Cloud SQL, PostgreSQL performansı için AlloyDB veya küresel ölçek için Spanner.',
          },
          memory: 'Logoyu değil önce motoru ve ölçekleme modelini eşleştir.',
        },
        nosql: {
          title: 'NoSQL veritabanları',
          purpose:
            'Düşük gecikmeli uygulamalar için ilişkisel olmayan veriyi büyük ölçekte sakla.',
          difference:
            'DynamoDB, DocumentDB, Firestore ve Bigtable farklı anahtar-değer, belge ve geniş sütun modelleri kullanır.',
          billing:
            'Okuma-yazma, saklanan veri, ayrılmış veya otomatik kapasite ve indeksler.',
          bestFor: {
            aws: 'DynamoDB ile anahtar-değer veya DocumentDB ile MongoDB uyumlu belge iş yükleri.',
            gcp: 'Firestore ile uygulama belgeleri veya Bigtable ile yüksek hacimli geniş sütun iş yükleri.',
          },
          memory: 'NoSQL tek bir ev değil, bir mahalledir.',
        },
        networking: {
          title: 'Ağ ve içerik dağıtımı',
          purpose:
            'Uygulama trafiğini bağla, yönlendir, dengele, koru ve dağıt.',
          difference:
            'İşler iyi eşleşir; AWS daha bölge merkezliyken Google Cloud daha fazla küresel ağ kaynağı sunar.',
          billing:
            'Yük dengeleme, genel adresler, NAT, istekler ve veri aktarımı.',
          bestFor: {
            aws: 'Geniş AWS hizmet kataloğunda modüler ve bölge odaklı ağlar.',
            gcp: 'Küresel yük dengeleme ve Google omurgasından yararlanan uygulamalar.',
          },
          memory: 'VPC–VPC, Route 53–Cloud DNS, CloudFront–Cloud CDN.',
        },
        messaging: {
          title: 'Mesajlaşma ve olaylar',
          purpose:
            'Kuyruklar, konular ve olay yönlendirmeyle sistemleri birbirinden ayır.',
          difference:
            'SQS, SNS ve EventBridge kuyruk, dağıtım ve yönlendirmeyi ayırır; Cloud Tasks, Pub/Sub ve Eventarc sınırları farklı çizer.',
          billing:
            'İşlemler veya mesajlar, tutulan veri, teslim denemeleri ve ağ trafiği.',
          bestFor: {
            aws: 'Uzmanlaşmış hizmetlerle açık kuyruk, dağıtım ve olay veri yolu kalıpları.',
            gcp: 'Küresel yayın/abonelik, zamanlanmış görev teslimi ve Google Cloud olay yönlendirmesi.',
          },
          memory: 'Hizmet adlarından önce teslim davranışını karşılaştır.',
        },
        security: {
          title: 'Kimlik ve güvenlik',
          purpose:
            'Erişimi, kimlikleri, şifreleme anahtarlarını ve uygulama sırlarını yönet.',
          difference:
            'İkisi de politika tabanlıdır; kaynak hiyerarşileri, kimlikler, roller ve organizasyon kontrolleri farklıdır.',
          billing:
            'IAM genellikle ölçülmez; anahtar işlemleri, sır erişimi ve gelişmiş güvenlik ürünleri ücretli olabilir.',
          bestFor: {
            aws: 'Ayrıntılı hizmet entegrasyonlarıyla AWS hesap ve organizasyon politikaları.',
            gcp: 'Google Cloud kaynak hiyerarşisiyle uyumlu proje ve organizasyon politikaları.',
          },
          memory: 'Aynı en az yetki hedefi, farklı politika dil bilgisi.',
        },
        observability: {
          title: 'Gözlemlenebilirlik',
          purpose:
            'Metrik, günlük, iz, denetim kaydı, pano ve uyarıları topla.',
          difference:
            'Yetenekler eşleşir; telemetri alımı, sorgulama, saklama ve ürün paketleri farklıdır.',
          billing:
            'Telemetri alımı, saklama, sorgular, özel metrikler ve uyarı değerlendirmeleri.',
          bestFor: {
            aws: 'AWS’e özgü metrik, günlük, denetim olayı, pano ve uygulama sinyalleri.',
            gcp: 'Bütünleşik Google Cloud metrikleri, günlükleri, denetim kayıtları, izleri ve uyarıları.',
          },
          memory: 'CloudWatch AWS’i, Cloud Operations Google Cloud’u izler.',
        },
      },
    },
  },
}
