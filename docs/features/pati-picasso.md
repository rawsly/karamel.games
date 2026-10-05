# Pati Picasso / Çiz, tahmin et, mırılda

## English

Open Pati Picasso from the homepage or `/pati-picasso`. Enter a nickname (1–20 characters), choose a winning score (100–5000), and create a lobby. Copy the invite link to friends; they enter their own nicknames and join. The first cat is the host. A game needs 2–8 connected players. Only the host starts games and rematches. The host role passes to the next connected cat on departure.

Each cat takes a turn drawing a secret word with mouse, pen, or touch. Choose ink, brush thickness, an eraser, or clear the board. Guessers see the word's length, not the word itself. Type guesses in the guessing corner; matching ignores case, surrounding/repeated spaces, and Unicode compatibility differences, using the lobby language. Spelling and accents otherwise matter. The creator's language selects the EN/TR word bank independently of each visitor's interface language.

Rounds last 80 seconds and end early when all eligible guessers succeed. First correct guess earns 100 points, then 80, 60, 40, and 20 for each remaining cat. The drawer earns 25 per correct guess. Server arrival order determines the order. Repeated correct guesses never earn extra points. A player who has guessed correctly cannot send further guesses; the drawer cannot guess. First to reach the target wins immediately. If drawer and guesser both cross on the same guess, the guesser wins. A five-second reveal separates rounds. A rematch clears scores.

Mid-round arrivals can watch the existing drawing and participate next round. If the drawer leaves, the round reveals and passes to the next cat. If fewer than two cats remain, play returns to the lobby. Refreshing or reconnecting creates a new participant with zero points; the prototype does not retain reconnect identities. Scores are not global rankings. Rooms disappear when the last participant leaves or the server restarts.

Invite links are access to the lobby; anyone with one can join. Nicknames, stroke coordinates, and guesses are processed in server memory and shared with the room. Correct guesses are announced without publishing the answer until reveal. No database, accounts, image uploads, content logging, or persistent history is added. Avoid personal information. This visual party game has labeled keyboard-accessible lobby, brush, and guessing controls, but drawing itself requires a pointer and sight. Touch scrolling remains available outside the drawing board.

Limits: 8 cats per lobby, 128 live lobbies, 256 connections and 16 connections per IP for this endpoint; 8 KB inbound frames, bounded message/connection rates, and a bounded board (600 stroke batches / 12,000 points per round). The drawer can clear a full board. Guesses are at most 80 characters and at least 500 ms apart. Nicknames cannot contain invisible/control characters. Errors explain missing/full lobbies and lost connections. There is no moderation or kick workflow in this first version; use invite links with friends.

## Türkçe

Ana sayfadan Pati Picasso'yu veya `/pati-picasso` adresini aç. Kedi adını (1–20 karakter) yaz, hedef puanı (100–5000) seç ve lobi oluştur. Davet bağlantısını arkadaşlarınla paylaş; onlar kendi adlarını yazarak katılır. İlk kedi ev sahibidir. Oyun 2–8 bağlı oyuncuyla oynanır. Oyunu ve rövanşı yalnızca ev sahibi başlatır; ayrıldığında görev sıradaki bağlı kediye geçer.

Her kedi sırayla gizli kelimeyi fare, kalem veya parmağıyla çizer. Kalem rengi, kalınlığı, silgi ve temizleme kontrollerini kullan. Tahmin edenler kelimeyi değil harf sayısını görür. Tahmin köşesine cevabını yaz. Eşleştirme büyük/küçük harf, baştaki/sondaki ve tekrarlanan boşluklar ile Unicode uyumluluk farklarını yok sayar; diğer yazım ve aksan farkları önemlidir. Kelimeler lobiyi oluşturan kişinin dilinden (TR/EN) gelir; arayüz dili kişisel kalır.

Tur 80 saniyedir; tüm uygun oyuncular bildiğinde erken biter. İlk doğru tahmin 100, sonrakiler 80, 60, 40 ve kalan her kedi için 20 puan kazandırır. Çizen kişi her doğru tahmin için 25 puan alır. Sıralamayı sunucuya ulaşma sırası belirler. Tekrarlanan doğru tahmin puan kazandırmaz; bilen kişi tekrar tahmin gönderemez, çizen kişi tahmin edemez. Hedefe ilk ulaşan anında kazanır. Aynı tahminde çizen ve bilen hedefi geçerse bilen kazanır. Turlar arasında kelime beş saniye gösterilir. Rövanş puanları sıfırlar.

Tur başladıktan sonra katılanlar mevcut çizimi izler, sonraki turda oynar. Çizen ayrılırsa kelime açıklanır ve sıra sonraki kediye geçer. İki kişiden az kalırsa lobiye dönülür. Yenileme veya yeniden bağlanma sıfır puanlı yeni bir katılımcı oluşturur; bu prototip bağlantı kimliğini korumaz. Puanlar genel sıralama değildir. Son kişi ayrılınca veya sunucu yeniden başlayınca oda silinir.

Bağlantıyı bilen herkes katılabilir. Kedi adları, çizgi koordinatları ve tahminler sunucu belleğinde işlenir ve odadakilerle paylaşılır. Doğru cevap açıklanana kadar tahmin metni gösterilmez. Veritabanı, hesap, resim yükleme, içerik günlüğü ve kalıcı geçmiş yoktur. Kişisel bilgi paylaşma. Lobi, fırça ve tahmin kontrolleri etiketlidir ve klavyeyle kullanılabilir; çizim görme ve işaretçi kullanımı gerektirir. Çizim tahtası dışında dokunarak kaydırma kullanılabilir.

Sınırlar: lobi başına 8 kedi, 128 açık lobi, bu uç noktada 256 bağlantı ve IP başına 16 bağlantı; 8 KB gelen mesaj, bağlantı/mesaj hız sınırları, tur başına 600 çizgi paketi / 12.000 nokta. Tahta dolarsa çizen temizleyebilir. Tahmin en fazla 80 karakterdir ve aralarında en az 500 ms bulunmalıdır. Adlarda görünmez/kontrol karakterleri kabul edilmez. Hatalar dolu/kapanmış lobi ve bağlantı kaybını açıklar. İlk sürümde moderasyon ve oyuncu atma yoktur; davetleri arkadaşlarınla paylaş.

## Engineering and deployment

`server/drawingGame.ts` owns scoring, word selection, deadlines, permissions, and recipient-specific views. `server/drawingRelay.ts` provides `/ws/drawing` on the existing chat service, with origin validation, rate/capacity limits, heartbeat cleanup, and backpressure. The browser only imports engine types; word banks remain server-side. Drawing batches are normalized coordinates, not uploaded images; stale round commands are ignored. Caddy routes both multiplayer endpoints to the same service. Production needs both app and chat images updated together. This feature adds no new service or host resource allocation.

Use `corepack pnpm dev` for a real local multiplayer room. `corepack pnpm test:e2e e2e/pati-picasso.spec.ts` verifies independent browser clients. `corepack pnpm test:e2e:enigma-production` now verifies both games through the actual production Caddy/Node containers; its existing name is retained for script compatibility. Deploying or merging is a separate action.
