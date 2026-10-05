# The record room / Plak odası

Open **The record room** from the homepage, or visit `/record-player`. The twenty curated records display the recording's performer; instrumentals have no singer. Their original colored vinyl labels and sleeves are drawn in CSS.

## English

The homepage card features a decorative wooden turntable illustration with vinyl grooves, a tonearm, and an open dust cover. It scales for mobile screens and respects reduced-motion preferences.

**Loop** repeats the current record until switched off. **Shuffle** chooses a different record for Next or automatic advance; it may revisit earlier records, rather than exhaust the whole collection before repeating. Previous returns through the most recent 100 selections, falling back to the preceding collection record when history is empty. Both toggles start off and last only while the player is open. Loop takes priority over Shuffle when a record ends; manual Next or queue selection still changes records. Local imports participate in Shuffle too.

Choose a record to open a player that fills the viewport. Press Play, the platter, or the tonearm to begin. The vinyl rotates and the tonearm lowers only while audio is playing. Use previous/next, the seek slider, volume, or repeat. The right-hand collection is the listening queue: it wraps at the end, advances automatically after a record finishes, and keeps playing when you switch while playback is active. Selecting while paused loads the next record without autoplay. On mobile the collection appears below the deck. The curated collection contains 20 records. Search by title, artist, composer or genre in the gallery or queue. Search does not change playback order. The queue scrolls independently and keeps the selected record visible.

Back to collection or Escape stops audio and restores focus to the selected card. The player fills the viewport without a native fullscreen button. Keyboard users can tab through all controls and activate buttons with Enter/Space. On the workspace: Space toggles playback, left/right select previous/next, up/down change volume by 5%, and `/` focuses queue search. Click an empty part of the workspace to focus it. Shortcuts ignore modifiers, held-key repeats and focused buttons, links, editable fields or sliders, preserving their native behavior. Reduced-motion users get stationary vinyl and no hover movement. The language follows the site's English/Turkish selector.

Playback failures display a retry button; users can also choose another record. Metadata must load before seeking. Actual duration comes from the audio file. Media loading does not start playback. No accounts, server uploads, listening-history storage, analytics events, or third-party playback requests are added. Credits link to external websites only when opened. Browser/OS volume restrictions may apply, especially on mobile Safari; device volume remains available.

## Türkçe

Ana sayfa kartında plak çizgileri, kol ve açık kapak içeren ahşap bir pikap çizimi bulunur. Çizim telefon ekranına uyum sağlar ve azaltılmış hareket tercihini dikkate alır.

**Döngü** kapatılana kadar mevcut plağı tekrarlar. **Karıştır**, Sonraki düğmesinde veya plak bitince farklı bir plak seçer; tüm koleksiyonu tüketmeden daha önce çalınan bir plağa dönebilir. Önceki düğmesi son 100 seçim üzerinden geri gider; geçmiş yoksa koleksiyondaki önceki plağa geçer. İki düğme de başlangıçta kapalıdır ve yalnızca çalar açıkken geçerlidir. Plak bitince Döngü, Karıştır'dan önceliklidir; Sonraki veya listeden seçim plağı değiştirmeye devam eder. Yerel dosyalar da karıştırmaya dahildir.

Ana sayfadan **Plak odası** bağlantısını açın veya `/record-player` adresine gidin. Bir plak seçtiğinizde ekranı kaplayan çalar açılır. Çal düğmesine, plağa veya kola dokunarak başlatın. Plak yalnızca ses çalarken döner ve kol iner. Önceki/sonraki, konum, ses ve tekrar kontrolleri kullanılabilir. Koleksiyon sağda, telefonda çaların altında görünür. Çalma sırasında plak değiştirmek müziği sürdürür; duraklatılmışken değiştirmek yeni plağı otomatik başlatmaz. Plak bitince sıradakine geçilir ve koleksiyon sonunda başa dönülür. Hazır koleksiyonda 20 plak vardır. Koleksiyonda veya sıradaki plaklarda başlık, sanatçı, besteci veya tür ile arama yapılabilir. Arama çalma sırasını değiştirmez. Sıradaki plak listesi kendi içinde kayar ve seçilen plağı görünür tutar.

Koleksiyona dön düğmesi veya Escape sesi durdurur ve odağı seçilen plağa geri getirir. Çalar zaten ekranı kaplar; ayrıca tam ekran düğmesi yoktur. Tab ile kontroller arasında gezilebilir; düğmeler Enter/Boşluk ile çalışır. Çalışma alanındayken Boşluk çalma durumunu değiştirir, sol/sağ ok önceki/sonraki plağı seçer, yukarı/aşağı ok sesi %5 değiştirir ve `/` aramayı açar. Alanı odaklamak için boş bir yerine tıklayın. Değiştirici tuşlar, basılı tuş tekrarları ve odaklanmış düğmeler, bağlantılar, metin alanları veya kaydırıcılar kendi davranışlarını korur. Hareket azaltma tercihi varsa plak dönmez ve üzerine gelme hareketi uygulanmaz. Dil, sitenin dil seçimini takip eder.

Çalma hatasında yeniden deneme düğmesi görünür; başka bir plak da seçilebilir. Konum kontrolü kayıt bilgisi yüklendikten sonra etkinleşir. Kullanıcı çalmayı başlatana kadar ses çalınmaz. Hesap, sunucuya yükleme, dinleme geçmişi, yeni analitik olayları veya üçüncü taraf ses isteği eklenmedi. Kaynak bağlantıları açıldığında dış sitelere gider. Bazı tarayıcılarda, özellikle mobil Safari'de, cihazın ses düğmeleri kullanılmalıdır.

## Private local records / Özel yerel plaklar

**English:** Use **Add local audio files** in the gallery to select one or more files from your device. Accepted filename extensions: MP3, WAV, Ogg/OGA, M4A, AAC, FLAC, Opus and WebM. Browser decoding support varies; an unsupported or corrupt recording uses the normal playback error/retry flow. Empty files, non-audio MIME types, unsupported extensions and files above 100 MB are skipped with a count. Up to 30 private records may be added alongside the 20 curated records. Titles come from filenames without the extension (limited to 150 characters); embedded artist metadata is not read. Local records are labeled private and never given invented license or artist claims.

Files use temporary browser object URLs. They are not uploaded, shared, copied into local storage or saved between visits. Closing the player stops audio but keeps these records in the current tab; removing one or leaving the record-room route revokes its URL. Reloading clears them. Reopening the room after navigating away starts with the curated collection. Selecting the same file twice adds separate entries. Your file's rights remain unchanged.

**Türkçe:** Koleksiyondaki **Yerel ses dosyaları ekle** ile cihazınızdan bir veya birden fazla dosya seçin. MP3, WAV, Ogg/OGA, M4A, AAC, FLAC, Opus ve WebM uzantıları kabul edilir. Sesin çözülmesi tarayıcı desteğine bağlıdır; bozuk veya desteklenmeyen kayıtta çalma hatası ve yeniden deneme görünür. Boş dosyalar, ses olmayan MIME türleri, desteklenmeyen uzantılar ve 100 MB üstü dosyalar atlanır; sayısı bildirilir. 20 hazır plağa ek olarak en fazla 30 özel plak eklenebilir. Başlık uzantısız dosya adından alınır ve 150 karakterle sınırlıdır; dosyadaki sanatçı bilgisi okunmaz. Özel dosyalara uydurma sanatçı veya lisans bilgisi verilmez.

Dosyalar geçici tarayıcı adresleriyle çalınır. Sunucuya yüklenmez, paylaşılmaz, yerel depolamaya kopyalanmaz ve sonraki ziyaretlere kaydedilmez. Çaları kapatmak sesi durdurur, özel plaklar mevcut sekmede kalır. Plağı kaldırmak veya plak odasından başka sayfaya geçmek geçici adresi temizler. Yenileme ve yeniden ziyaret hazır koleksiyonla başlar. Aynı dosya iki kez seçilirse ayrı kayıtlar eklenir. Dosyanın kullanım hakları değişmez.

## Recording provenance

Verified 2026-10-05. Files in `public/audio/records/` are unchanged Ogg and MP3 recordings downloaded from the exact sources linked below, around 128 MB total. Only the chosen record loads into the audio element; the gallery does not preload all music. No paid license is required; Creative Commons conditions still apply. Do not describe the whole collection as copyright-free.

| Record          | Performer / composer             | Recording rights                                                                       | Source                                                                                                                                                                                                                                                                                |
| --------------- | -------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Entertainer | IE / Scott Joplin                | Performer dedicated recording to public domain worldwide; composition is public domain | [Commons](https://commons.wikimedia.org/wiki/File:The_Entertainer_-_Scott_Joplin.ogg), [Public Domain Mark](https://creativecommons.org/publicdomain/mark/1.0/)                                                                                                                       |
| Maple Leaf Rag  | William J. Leslie / Scott Joplin | Recording CC BY-SA 2.5; composition public domain                                      | [Commons](https://commons.wikimedia.org/wiki/File:Maple_Leaf_RagQ.ogg), [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/)                                                                                                                                               |
| AcidJazz        | Kevin MacLeod / Kevin MacLeod    | CC BY 3.0                                                                              | [Commons](https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_-_AcidJazz.ogg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)                                                                                                                                            |
| I Knew a Guy    | Kevin MacLeod / Kevin MacLeod    | CC BY 3.0 for this Commons copy                                                        | [Commons](https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_-_I_Knew_a_Guy.ogg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), [composer's current free attribution offering](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100199) |

Commons lists the Kevin MacLeod imports as awaiting its own external license review. The credit metadata explicitly identifies CC BY 3.0, and MacLeod's [licensing page](https://incompetech.com/music/royalty-free/licenses/) confirms free use with attribution. The composer's current offering uses CC BY 4.0 for I Knew a Guy; the bundled historical Commons file retains its stated 3.0 attribution. Performer, title, original source, license link and unchanged-recording notice are visible in the player. Preserve credits and the audio's license when redistributing; adaptations of Maple Leaf Rag's recording must retain the applicable share-alike license.

For new records, verify the composition AND performance rights, add an unchanged local audio file and full credits to `records.ts`, and update this document. Counts derive from the current collection length. An old song alone is not evidence that a modern recording is freely reusable.

## Verification

Playback and active-queue icons use consistent SVG geometry rather than font glyphs. Button contents are centered explicitly, and the transport grid keeps Play/Pause centered on the deck with Repeat on the right. Browser coverage measures horizontal/vertical icon centers and the Play button's centerline on desktop and mobile.

Component tests cover opening, playback events, seeking, volume, switching, repeat, errors, old promise rejection, localization, focus, shortcuts, search, file validation, object URL disposal and cleanup. Playwright journeys play all twenty real bundled files plus a private file, check desktop/mobile layout, reduced motion, keyboard selection, errors and focus restoration. Required commands: `pnpm format`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, and `pnpm exec playwright test e2e/record-player.spec.ts`.

## Expanded collection sources

These 16 recordings are by Kevin MacLeod (incompetech.com), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Recording and composition credits are shown in the player. Download URLs and ISRC identifiers are retained in `src/features/record-player/curated-records.json`; the official catalog displays attribution instructions for each track. Files are unchanged.

| Title                    | Official source                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------- |
| Night in Venice          | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1900056) |
| Jazz Brunch              | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700074) |
| Bossa Antigua            | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700069) |
| Lobby Time               | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600054) |
| Carefree                 | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037) |
| Monkeys Spinning Monkeys | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400011) |
| Local Forecast           | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300010) |
| Sidewalk Shade           | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200103) |
| Easy Lemon               | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200076) |
| Batty McFaddin           | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200003) |
| Cipher                   | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100844) |
| Wallpaper                | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100843) |
| Sneaky Snitch            | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100772) |
| Investigations           | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100646) |
| Backed Vibes (clean)     | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100479) |
| Off to Osaka             | [Incompetech](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100128) |
