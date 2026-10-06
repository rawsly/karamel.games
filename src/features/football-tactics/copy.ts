export const tacticsCopy = {
  en: {
    fullscreen: 'Fullscreen',
    returnPlayer: 'Return player to squad',
    returned: (name: string) =>
      `${name} returned to the unassigned squad list.`,
    exitFullscreen: 'Exit fullscreen',
    title: 'Football tactics',
    kicker: 'Your touchline. Your game plan.',
    intro: 'Build your shape, move the players, and find the space.',
    prototype: 'TACTICS BOARD · FIRST WHISTLE',
    home: 'Home',
    away: 'Away',
    formation: 'formation',
    color: 'color',
    player: 'player',
    pitch: 'Football tactics pitch',
    instructions:
      'Drag a player, or focus one and use arrow keys. Hold Shift for bigger steps. Double-click a player to choose a squad member.',
    showAway: 'Show opposition',
    showPhotos: 'Show player photos',
    boardSettings: 'Board settings',
    reset: 'Reset positions',
    name: 'Player name',
    nameHint: 'Optional · up to 30 characters',
    x: 'Horizontal position',
    y: 'Vertical position',
    selected: 'Selected player',
    selectionHint:
      'Select a marker to edit its name. Double-click or press Enter/Space to choose a player.',
    session:
      'This board stays in this tab while you use it. Leaving or reloading resets it.',
    roster:
      'Numbered players for now. Live team squads are planned for a future version.',
    manual:
      'A manual tactics board. Players do not move automatically, and it does not predict match results.',
    resetHint: 'Restores both current formations. Player names stay.',
    resetStatus: 'Both teams returned to their formations.',
    shapeStatus: (team: string, formation: string) =>
      `${team} switched to ${formation}.`,
    moved: (name: string, x: number, y: number) =>
      `${name}: horizontal ${x}%, vertical ${y}%.`,
    back: 'Back to the toy box',
    open: 'Open tactics board',
    cardIntro:
      'Two teams, thirteen formations, and a pitch full of possibilities.',
  },
  tr: {
    fullscreen: 'Tam ekran',
    returnPlayer: 'Oyuncuyu kadroya geri al',
    returned: (name: string) => `${name}, atanmamış kadro listesine döndü.`,
    exitFullscreen: 'Tam ekrandan çık',
    title: 'Futbol taktikleri',
    kicker: 'Saha kenarı senin. Oyun planı senin.',
    intro: 'Dizilişini kur, oyuncuları taşı ve boş alanları bul.',
    prototype: 'TAKTİK TAHTASI · İLK DÜDÜK',
    home: 'Ev sahibi',
    away: 'Deplasman',
    formation: 'dizilişi',
    color: 'rengi',
    player: 'oyuncu',
    pitch: 'Futbol taktik sahası',
    instructions:
      'Oyuncuyu sürükle veya odaklayıp ok tuşlarıyla taşı. Shift ile daha büyük adımlar at. Kadrodan seçim yapmak için oyuncuya çift tıkla.',
    showAway: 'Rakibi göster',
    showPhotos: 'Oyuncu fotoğraflarını göster',
    boardSettings: 'Saha ayarları',
    reset: 'Konumları sıfırla',
    name: 'Oyuncu adı',
    nameHint: 'İsteğe bağlı · en fazla 30 karakter',
    x: 'Yatay konum',
    y: 'Dikey konum',
    selected: 'Seçili oyuncu',
    selectionHint:
      'Adı düzenlemek için işareti seç. Oyuncu seçmek için çift tıkla ya da Enter/Boşluk kullan.',
    session:
      'Tahta, kullandığın sürece bu sekmede kalır. Sayfadan çıkmak veya yenilemek tahtayı sıfırlar.',
    roster:
      'Şimdilik numaralı oyuncular var. Güncel takım kadroları sonraki bir sürüm için planlanıyor.',
    manual:
      'Elle düzenlenen bir taktik tahtasıdır. Oyuncular kendiliğinden hareket etmez; maç sonucu tahmin edilmez.',
    resetHint:
      'İki takımı da seçili dizilişine döndürür. Oyuncu adları korunur.',
    resetStatus: 'İki takım da dizilişine döndü.',
    shapeStatus: (team: string, formation: string) =>
      `${team}, ${formation} dizilişine geçti.`,
    moved: (name: string, x: number, y: number) =>
      `${name}: yatay %${x}, dikey %${y}.`,
    back: 'Oyuncak kutusuna dön',
    open: 'Taktik tahtasını aç',
    cardIntro: 'İki takım, on üç diziliş ve olasılıklarla dolu bir saha.',
  },
} as const
