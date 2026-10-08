import type { Language } from '../../i18n/language'

export const designCopy = {
  en: {
    title: 'System Design Lab',
    description:
      'Explore failure modes, architecture decisions, and operational trade-offs for senior developers.',
    action: 'Explore system design',
    eyebrow: 'ENGINEERING / BEYOND THE HAPPY PATH',
    intro: 'Think in systems. Design for reality.',
    subtitle:
      'A workspace for the decisions behind resilient systems. Start with the problem, challenge the architecture, and follow what happens when things break.',
    preview: 'Layout preview · Lessons in development',
    audience: 'For senior developers',
    topics: 'Design topics',
    brief: 'The problem',
    visual: 'Architecture workspace',
    visualNote: 'Illustrative request path · not a production blueprint',
    sections: ['Failure modes', 'Trade-offs', 'Operational playbook'],
    sectionNotes: [
      'Where the design breaks, how failures propagate, and what graceful degradation should look like.',
      'Compare alternatives through latency, consistency, cost, and complexity.',
      'Make observability, rollout, recovery, and ownership part of the design.',
    ],
    media: 'Visual explanations',
    storyboard: 'Animation storyboard',
    storyboardNote:
      'Reserved for step-by-step request flows and failure scenarios.',
    video: 'Video walkthrough',
    videoNote: 'Reserved for a narrated exploration of the design decisions.',
    soon: 'Content planned',
    question: 'Questions to pressure-test the design',
    prompts: [
      'What fails first under pressure?',
      'What does the user experience during failure?',
      'How will we know the system has recovered?',
    ],
    back: 'All experiences',
    nodes: ['Clients', 'Traffic routing', 'Application pool', 'Data layer'],
    path: 'Request flow',
    lesson: 'LESSON PREVIEW',
  },
  tr: {
    title: 'Sistem Tasarımı Atölyesi',
    description:
      'Kıdemli geliştiriciler için hata senaryolarını, mimari kararları ve operasyonel ödünleşimleri keşfedin.',
    action: 'Sistem tasarımını keşfet',
    eyebrow: 'MÜHENDİSLİK / İDEAL SENARYONUN ÖTESİ',
    intro: 'Sistemleri düşün. Gerçekler için tasarla.',
    subtitle:
      'Dayanıklı sistemlerin arkasındaki kararlar için bir çalışma alanı. Problemden başla, mimariyi sorgula ve işler ters gittiğinde olanları incele.',
    preview: 'Düzen önizlemesi · Dersler hazırlanıyor',
    audience: 'Kıdemli geliştiriciler için',
    topics: 'Tasarım konuları',
    brief: 'Problem',
    visual: 'Mimari çalışma alanı',
    visualNote: 'Örnek istek akışı · üretim mimarisi değildir',
    sections: ['Hata senaryoları', 'Ödünleşimler', 'Operasyon rehberi'],
    sectionNotes: [
      'Tasarımın nerede bozulduğunu, hataların nasıl yayıldığını ve kontrollü hizmet kaybını incele.',
      'Gecikme, tutarlılık, maliyet ve karmaşıklık üzerinden alternatifleri karşılaştır.',
      'Gözlemlenebilirlik, yayına alma, kurtarma ve sorumluluğu tasarıma dahil et.',
    ],
    media: 'Görsel anlatımlar',
    storyboard: 'Animasyon taslağı',
    storyboardNote:
      'Adım adım istek akışları ve hata senaryoları için ayrılan alan.',
    video: 'Video anlatımı',
    videoNote: 'Tasarım kararlarının sesli anlatımı için ayrılan alan.',
    soon: 'İçerik planlanıyor',
    question: 'Tasarımı sınayacak sorular',
    prompts: [
      'Yük altında önce ne bozulur?',
      'Hata sırasında kullanıcı ne yaşar?',
      'Sistemin düzeldiğini nasıl anlayacağız?',
    ],
    back: 'Tüm deneyimler',
    nodes: [
      'İstemciler',
      'Trafik yönlendirme',
      'Uygulama havuzu',
      'Veri katmanı',
    ],
    path: 'İstek akışı',
    lesson: 'DERS ÖNİZLEMESİ',
  },
} satisfies Record<Language, unknown>

export const designTopics = [
  {
    id: 'load-balancing',
    en: [
      'Load balancing',
      'How does a load balancer work?',
      'Explore how traffic reaches healthy instances, and what happens when an instance stops responding.',
    ],
    tr: [
      'Yük dengeleme',
      'Yük dengeleyici nasıl çalışır?',
      'Trafiğin sağlıklı sunuculara nasıl ulaştığını ve bir sunucu yanıt vermediğinde olanları incele.',
    ],
  },
  {
    id: 'caching',
    en: [
      'Caching',
      'How to use cache properly?',
      'Explore freshness, invalidation, and behavior when the cache becomes unavailable.',
    ],
    tr: [
      'Önbellekleme',
      'Önbellek nasıl doğru kullanılır?',
      'Güncelliği, geçersiz kılmayı ve önbellek erişilemez olduğunda sistem davranışını incele.',
    ],
  },
  {
    id: 'balancer-design',
    en: [
      'Designing a balancer',
      'How to design a load balancer?',
      'Explore routing policies, health signals, and the failure boundaries of the balancer itself.',
    ],
    tr: [
      'Dengeleyici tasarımı',
      'Yük dengeleyici nasıl tasarlanır?',
      'Yönlendirme politikalarını, sağlık sinyallerini ve dengeleyicinin kendi hata sınırlarını incele.',
    ],
  },
  {
    id: 'secrets',
    en: [
      'Secrets management',
      'How to handle secrets in an app?',
      'Explore credential delivery, rotation, access boundaries, and recovery when dependencies fail.',
    ],
    tr: [
      'Gizli bilgi yönetimi',
      'Uygulamada gizli bilgiler nasıl yönetilir?',
      'Kimlik bilgilerinin iletimini, yenilenmesini, erişim sınırlarını ve bağımlılık hatalarından kurtarmayı incele.',
    ],
  },
  {
    id: 'ddos',
    en: [
      'DDoS resilience',
      'What is a DDoS attack?',
      'Explore traffic overload, defensive layers, and preserving useful service during an incident.',
    ],
    tr: [
      'DDoS dayanıklılığı',
      'DDoS saldırısı nedir?',
      'Trafik aşırı yükünü, savunma katmanlarını ve olay sırasında hizmetin korunmasını incele.',
    ],
  },
] as const
