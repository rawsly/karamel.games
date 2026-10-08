# Hangman / Adam Asmaca

## English: online rooms

The homepage Hangman card opens **Play with friends**. Create a room with a name
and English/Turkish word language, then share its invite link or 8-character code.
The host starts after 2–8 people join. **Play solo** retains local Hangman play.
Room word language stays fixed; the site language selector changes the interface.

Each player starts at **100 points**. Everyone chooses a word exactly **3 times**,
in join order, for 3 complete rotations (6–24 rounds). **Highest score wins**;
tied leaders share the win. Zero is a score floor, not an early-ending condition.
The host can start another match after results, resetting every score to 100.

The chooser sees three random, distinct words with category and points. Ordinary
words pay 20 points per letter position; curated harder words pay 30. Total value
is letter count × per-position value. Longer words at the same rate pay more.
The chooser “rents” responsibility for the word, with **no up-front payment**.
Guessers see category, value and blank positions; only the chooser sees the word.
Each language has 37 curated words, with already-used words avoided in a match.

Guessers act in join order, starting after the chooser and skipping the chooser.
With two players, the guesser keeps every turn. A valid letter always ends the
turn, even if correct. A correct letter reveals and credits every matching
position. Duplicate/invalid letters neither consume a turn nor change scores.
Keyboard letters and on-screen buttons work only on the active player's turn.

| Action                              | Scoring                                                                    |
| ----------------------------------- | -------------------------------------------------------------------------- |
| Correct letter                      | Finder earns value for each newly revealed position at round end.          |
| Wrong letter                        | Immediately costs 10 points and adds one shared mistake.                   |
| Correct whole-word guess            | Guesser earns all remaining positions; the round ends.                     |
| Wrong whole-word guess              | Immediately costs half the word's total value and adds one shared mistake. |
| Positions still hidden at round end | Chooser earns their total value.                                           |

**Guess the word!** is available on your turn, once per round per guesser. Invalid
input does not consume the attempt. A failed attempt uses the turn; later letter
turns remain available. All words use the selected language's alphabet. Turkish
I/ı and İ/i are distinct. Whole words ignore leading/trailing spaces and use
locale-aware uppercase plus Unicode normalization. No free-text guess is sent
to other players. Letter rewards and chooser rewards settle **once at round end**;
penalties take effect immediately and are clamped at zero before later rewards.

Revised GIRAFFE example (7 positions × 20 = 140): Player 2 finds two positions,
Player 3 finds one, Player 4 finds none, and Player 5 finds one. With three missing
positions and no penalties, ending scores are **160, 140, 120, 100, 120**: the
chooser earns 60; the guessers earn 40, 20, 0, 20. A guess of F finds both Fs.
If the word is fully solved, the chooser earns nothing from missing positions.

A turn lasts 20 seconds; timeout skips it without a scoring penalty. The chooser
has 30 seconds; otherwise the first offered word is selected automatically. Six
shared mistakes or a 3-minute deadline end the round. Reveals advance after 8
seconds or when the host presses **Next round**. Server deadlines decide races.
Every scoreboard shows current points, credited positions and chooser-turn count.

Text chat is available in all rooms, including two-player rooms. Everyone in the
room, including the chooser, sees it. Messages are plain text, limited to 200
characters, rate-limited, and only the latest 40 stay in memory. Voluntary clues
through chat or voice are possible; the game does not enforce secrecy between
friends. Names are limited to 20 characters. Rooms close when empty or after 15
minutes of lobby/results inactivity; server restarts lose all temporary rooms.

A roster is locked during a match; newcomers can join the lobby or after results.
**Leaving, reloading, or losing the connection cancels an active match**, resets
the remaining lobby to 100, and declares no winner. This keeps completed matches
fair in chooser counts. The oldest remaining player becomes host if needed.
Rejoin via the invite and start a fresh match; identity/scores are not restored.
There is no persistent ranking or protection against a friend cancelling a match
by leaving. Names, chat, guesses, words and scores are not logged or saved in
browser storage; they are shared with relevant participants and held in memory.

## Türkçe: çevrimiçi odalar

Ana sayfadaki Adam Asmaca kartı **Arkadaşlarla oyna** ekranını açar. Adınla ve
İngilizce/Türkçe kelime dili seçimiyle oda oluştur; davet bağlantısını veya 8
karakterli oda kodunu paylaş. 2–8 kişi katılınca ev sahibi maçı başlatır.
**Tek başına oyna** yerel oyunu açar. Odanın kelime dili sabittir; site dilini
değiştirmek yalnızca arayüzü değiştirir.

Herkes **100 puanla** başlar. Katılma sırasıyla her oyuncu **3 kez kelime seçer**;
maç üç tam seçim döngüsü, yani 6–24 tur sürer. **En yüksek puan kazanır**; eşit
liderler ortak kazanır. Puan 0’ın altına inmez; 0’a ulaşmak maçı bitirmez. Sonuçtan
sonra ev sahibi yeni maç başlatabilir; herkes tekrar 100 puandan başlar.

Kelimeyi seçen, kategori ve puanı görünen üç farklı rastgele seçenek alır. Normal
kelimelerde konum başına 20, daha zor olarak belirlenmiş kelimelerde 30 puan vardır.
Toplam değer = harf konumu sayısı × konum değeri. Aynı konum değerinde uzun kelime
daha değerlidir. Kelime “kiralamak” sorumluluk almaktır; **peşin puan ödemezsin**.
Tahmin edenler kategori, değer ve boş konumları görür; kelimeyi yalnızca seçen görür.
Her dilde 37 kelime vardır; maçta kullanılan kelimeler tekrar seçeneğe alınmaz.

Tahmin sırası, kelimeyi seçenden sonraki oyuncuyla başlar; katılma sırasıyla ilerler
ve seçeni atlar. İki kişide bütün tahmin sıraları diğer oyuncudadır. Geçerli harf
doğru olsa da sıranı bitirir. Doğru harf aynı harfin bütün konumlarını açar ve bu
konumları sana yazar. Tekrar/ geçersiz harf sırayı veya puanı değiştirmez. Klavye
ve harf düğmeleri yalnızca sırası gelen oyuncuda çalışır.

| İşlem                       | Puan                                                                   |
| --------------------------- | ---------------------------------------------------------------------- |
| Doğru harf                  | Açılan her yeni konumun değeri, bulana tur sonunda eklenir.            |
| Yanlış harf                 | Hemen 10 puan götürür ve ortak hata sayısını bir artırır.              |
| Doğru kelime tahmini        | Kalan bütün konumlar tahmin edene yazılır; tur biter.                  |
| Yanlış kelime tahmini       | Kelimenin toplam değerinin yarısı hemen gider; bir ortak hata eklenir. |
| Tur sonunda kapalı konumlar | Toplam değerleri kelimeyi seçene eklenir.                              |

**Kelimeyi tahmin et!** her tahmin eden için tur başına bir kez, kendi sırasında
kullanılabilir. Geçersiz giriş hakkını tüketmez. Yanlış tahmin sıranı bitirir;
sonraki sıralarında harf seçebilirsin. Girişler odanın dilindeki harflerden oluşur.
I/ı ile İ/i ayrıdır. Kelime tahmininde baştaki/sondaki boşluklar yok sayılır;
dile uygun büyük harf ve Unicode normalleştirmesi uygulanır. Yazdığın kelime
tahmini diğer oyunculara gönderilmez. Ödüller **tur sonunda bir kez** eklenir;
cezalar hemen uygulanır, önce 0 sınırı korunur, sonra ödüller kazanılabilir.

Güncellenmiş GIRAFFE örneği (7 konum × 20 = 140): 2. oyuncu iki, 3. oyuncu bir, 4. oyuncu sıfır, 5. oyuncu bir konum bulursa üç konum kapalı kalır. Ceza yoksa
son puanlar **160, 140, 120, 100, 120** olur. Kelimeyi seçen 60; diğerleri 40,
20, 0 ve 20 kazanır. F harfi iki F konumunu birden açar. Kelime tamamen bulunursa
kelimeyi seçen kapalı konum ödülü kazanmaz.

Sıra 20 saniyedir; süre dolunca puan cezası olmadan geçer. Kelime seçmek için 30
saniye verilir; süre dolarsa ilk seçenek otomatik seçilir. Altı ortak hata veya
3 dakika turu bitirir. Sonuç 8 saniye sonra ya da ev sahibi **Sonraki tur** dediğinde
ilerler. Eşzamanlı işlemlerde sunucu süresi belirleyicidir. Puan tablosunda güncel
puan, bulunan konum ve kelime seçme sayısı görünür.

İki kişilik odalar dahil herkes sohbet edebilir; seçen dahil bütün oda görür.
Mesajlar düz metindir, en fazla 200 karakterdir, gönderim sıklığı sınırlandırılır;
son 40 mesaj bellekte tutulur. Arkadaşlar sesle veya sohbetle isteyerek ipucu
verebilir; oyun aralarında gizlilik zorlamaz. Adlar 20 karakterle sınırlıdır.
Boş odalar kapanır; lobi/sonuç ekranında 15 dakika işlem olmazsa oda sona erer.
Sunucu yeniden başlatılırsa geçici odalar kaybolur.

Maçta oyuncu listesi sabittir; yeni oyuncu lobiye veya sonuçtan sonra katılır.
**Ayrılmak, sayfayı yenilemek veya bağlantıyı kaybetmek devam eden maçı iptal eder**;
kalanlar 100 puanlık lobiye döner, kazanan ilan edilmez. Tamamlanan maçlarda herkesin
seçim sayısı eşit kalır. Gerekirse en önce katılan kalan oyuncu ev sahibi olur.
Davetle tekrar katılıp yeni maç başlat; önceki kimlik/puan geri yüklenmez. Kalıcı
sıralama yoktur; arkadaşın ayrılıp maçı iptal edebilir. Adlar, sohbet, tahminler,
kelimeler ve puanlar günlüğe veya tarayıcı depolamasına yazılmaz; ilgili oyuncularla
paylaşılır ve geçici bellekte tutulur.

## Solo play / Tek kişilik oyun

Visit `/hangman` directly or choose **Play solo / Tek başına oyna**. Choose letters
with the keyboard or buttons; six wrong letters lose the round. **New word / Yeni
kelime** resets it without immediately repeating the last word. Changing language
starts a new round. Solo rounds stay in memory and reset on reload/navigation.

`/hangman` adresini aç veya **Tek başına oyna** seç. Klavye/düğmelerle harf tahmin
et; altı yanlış harfte tur kaybedilir. **Yeni kelime** bir önceki kelimeyi hemen
tekrarlamadan tur açar. Dil değişimi yeni tur başlatır. Tek kişilik ilerleme bellekte
kalır; yenilemede veya başka sayfaya geçince sıfırlanır.

## Engineering and verification

See the [rule and edge-case test matrix](hangman-test-coverage.md) for regression cases, mutation checks and verification limits.

`src/shared/hangman.ts` defines the protocol and public rules; server-only
`hangmanWords.ts` and `hangmanGame.ts` choose, value and settle words.
`hangmanRelay.ts` personalizes snapshots and bounds frames, joins and room traffic.
`/ws/hangman` attaches to dev/preview and the production Node entrypoint; Caddy
proxies it to the existing relay service. No new ports/services are required.

Domain tests cover rules, locale, positions, floors, deadlines, exact example,
rotations, score ownership and cancelled matches. Real WebSocket tests check
personalized secrets, isolated rooms, chat, malicious inputs and stale revisions.
React/hook tests cover entry, turn controls, connection races, scoring display and
escaping. Browser journeys cover two/three people, all rotations, replay, chat,
penalties, mobile overflow and disconnects. Production-container coverage uses
`playwright.enigma-production.config.ts` when Docker is available.
