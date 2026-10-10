# Football tactics / Futbol taktikleri

## English

Open **Football tactics** from the homepage or `/football-tactics`. This first
version is a manual board, with two teams of eleven numbered players. It does not
simulate movement or calculate results. API-Football team search and squad loading
are available when the server has been configured with a provider key.

- Choose Home and Away formations independently: 4-3-3, 4-4-2, 4-2-3-1,
  3-5-2, 5-3-2, 4-1-4-1, 4-5-1, 4-4-1-1, 4-1-2-1-2, 4-3-2-1, 3-4-3, 3-4-2-1, or 5-4-1. Home starts at the bottom; Away attacks from the top.
- Drag a player using mouse or touch. Positions stay inside the pitch. Cancelling
  a touch gesture restores the player's starting position.
- Focus a player and use arrow keys to move by 1% of the pitch; Shift moves by 5%.
  Double-click a marker, or press Enter/Space on it, to choose a squad player.
  The sidebar **Choose player** button provides the same action for touch use.
- Player names are optional plain text, up to 30 characters. Names appear below
  markers and in accessible labels and the editor. Long visible labels use an
  ellipsis; the full board name remains in the accessible label and hover title.
  Edge labels stay inside the pitch; names do not intercept pointer gestures.
  Edited board names are not logged or transmitted.
- Changing a formation restores that team's shape and keeps its player names.
  **Reset positions** restores both selected formations, also keeping names.
- **Show opposition** hides or restores Away without deleting its positions.

Coordinates use percentages with top-left as the origin, clamped to 4–96%.
Both teams may be moved anywhere on the pitch. Names, coordinates, and formations
exist only in page memory: navigation away or reload resets the board. No storage
or network access is needed for this feature.

## Türkçe

Ana sayfadaki **Futbol taktikleri** kartından veya `/football-tactics` adresinden
tahtayı aç. İlk sürüm, on birer numaralı oyuncudan oluşan iki takımın elle
düzenlendiği bir tahtadır. Hareket simülasyonu ve sonuç hesabı içermez. Sunucuda
sağlayıcı anahtarı yapılandırıldığında API-Football takım arama ve kadro getirme
özellikleri kullanılabilir.

- Ev sahibi ve Deplasman dizilişlerini ayrı ayrı seç: 4-3-3, 4-4-2, 4-2-3-1,
  3-5-2, 5-3-2, 4-1-4-1, 4-5-1, 4-4-1-1, 4-1-2-1-2, 4-3-2-1, 3-4-3, 3-4-2-1 veya 5-4-1. Ev sahibi alttan, Deplasman üstten başlar.
- Oyuncuyu fareyle veya dokunarak sürükle. Konumlar sahanın içinde kalır.
  Dokunma hareketi iptal edilirse oyuncu başlangıç konumuna döner.
- Oyuncuya odaklanıp ok tuşlarıyla sahanın %1'i kadar taşı; Shift ile %5'lik
  adımlar at. Kadrodan seçim yapmak için işarete çift tıkla veya Enter/Boşluk
  kullan. Dokunmatik kullanımda yandaki **Oyuncu seç** düğmesi aynı işi yapar.
- Oyuncu adı isteğe bağlı düz metindir; en fazla 30 karakter kabul edilir.
  Adlar sahadaki işaretlerin altında, düzenleyicide ve erişilebilir oyuncu
  etiketlerinde görünür. Uzun görsel etiketler üç noktayla kısaltılır; tam tahta adı
  erişilebilir etikette ve fareyle üzerine gelindiğinde korunur. Kaydedilmez,
  günlüklenmez ve başka bir sunucuya gönderilmez.
- Dizilişi değiştirmek yalnızca ilgili takımın konumlarını düzenler; adlar korunur.
  **Konumları sıfırla**, iki takımı da seçili dizilişine döndürür ve adları korur.
- **Rakibi göster**, Deplasman oyuncularını konumlarını silmeden gizler veya gösterir.

Koordinatların başlangıcı sol üst köşedir; %4–96 arasında tutulur. Her iki takım
da sahanın her yerine taşınabilir. Adlar, konumlar ve dizilişler yalnızca açık
sayfanın belleğindedir. Sayfadan ayrılmak veya yenilemek tahtayı sıfırlar. Bu
özellik için depolama ya da ağ bağlantısı gerekmez.

## Squad fetching / Kadro getirme

In the Home or Away squad panel, choose **Choose team** (or **Change team**).
The popup focuses the search field. Type 3–60 characters; results appear after
a 600 ms typing pause. Enter searches immediately. Identical searches within
the open popup reuse results; **Search more teams** retains wider provider search.
Typing a new query cancels previous timers/requests and hides obsolete results.
Queries of fewer than three characters make no request. Closing the popup cancels
pending work. Paused partial team names may also be sent to the server/provider;
the existing shared cache and quota protection still apply.
Tab stays within the popup. Escape or the close button dismisses it and returns
focus to its opener without changing the board. Selecting a team loads its squad
and closes the popup on success; errors keep it open with a retry action.
After its squad loads, select a board player and choose **Assign squad player**.
The assignment preserves coordinates, formation, and slot number. Duplicate
assignment within a team is disabled. Manual edits detach the roster assignment.
Names longer than 30 characters are shortened for the editor; the squad dropdown
retains the provider's full name. Selecting a squad prefills empty formation slots
by broad position: goalkeeper, defenders, midfielders and attackers. Missing or
unknown positions leave slots blank. Within each position, players are suggested
by shirt number (missing numbers last), then provider ID; this is not an official
or predicted starting lineup. Slot roles come from the formation, even if markers
have been dragged elsewhere. Coordinates, formations, manual names and valid
existing squad assignments are preserved. Switching teams replaces old roster
assignments absent from the new squad; empty squad responses do not erase the
board. Formation changes preserve names and do not automatically select players
again. Assignments remain in page memory and disappear on reload.

Double-click a marker or use Enter/Space or **Choose player** to open a quick
picker. Matching positions appear first; other squad players remain available.
Players used in another slot on the same team are disabled with **Already on the
board**. The current player stays selectable, and the other team is independent.
Selection changes only the slot's name and squad identity. Escape/close cancels
and restores focus. This picker uses the loaded squad without extra API requests.
Without a squad it offers guidance; manual name editing still works. Horizontal
and vertical position sliders have been removed; drag and arrow-key movement
remain available.

Ev sahibi veya Deplasman panelinde **Takım seç** ya da **Takımı değiştir** kullan.
Açılır pencerede arama alanına odaklanılır. 3–60 karakter yaz; 600 ms yazma
molası sonrasında sonuçlar gösterilir. Enter ile hemen arayabilirsin. Aynı açık
penceredeki tekrarlanan aramalar sonuçları yeniden kullanır; **Daha fazla takım
ara** sağlayıcıda daha geniş arama yapar. Üç karakterden kısa metin istek göndermez.
Yeni metin önceki isteği ve zamanlayıcıyı iptal eder; eski sonuçları gizler.
Yazmaya ara verilen kısmi takım adları da sunucuya/sağlayıcıya gönderilebilir.
Tab odağı pencerede tutar. Escape veya kapatma düğmesi bekleyen işi iptal eder,
tahtayı değiştirmeden odağı açan düğmeye döndürür. Takım seçimi başarılı olunca
pencere kapanır; hata durumunda yeniden deneme için açık kalır. Kadro
yüklendikten sonra sahadaki oyuncuyu seçip **Kadrodan oyuncu ata** menüsünü kullan.
Konum, diziliş ve tahta numarası korunur. Aynı takımda bir oyuncu iki kez atanamaz.
Adı elle değiştirmek kadro bağlantısını kaldırır. 30 karakterden uzun adlar
düzenleyicide kısaltılır; kadro menüsünde tam ad bulunur. Takım seçince boş
diziliş konumlarına mevkilerine göre kaleci, savunmacı, orta saha ve hücumcu
önerilir. Mevkisi bilinmeyen oyuncular otomatik atanmaz; eksik mevkiler boş kalır.
Aynı mevki içinde forma numarası, ardından sağlayıcı kimliği kullanılır. Bu bir
resmî veya tahmini ilk on bir değildir. Konumlar, diziliş, elle yazılan adlar ve
geçerli mevcut atamalar korunur. Takım değiştirince yeni kadroda bulunmayan eski
kadro atamaları değiştirilir; boş kadro yanıtı tahtayı silmez. Diziliş değiştirmek
adları korur; oyuncuları yeniden seçmez. Atamalar sayfa yenilendiğinde silinir.

İşarete çift tıklamak, Enter/Boşluk veya **Oyuncu seç** hızlı seçim penceresini
açar. Önce uygun mevkiler, sonra diğer kadro oyuncuları gösterilir. Aynı takımda
başka konuma atanmış oyuncular **Zaten tahtada** etiketiyle devre dışıdır; mevcut
oyuncu seçilebilir. Diğer takım bağımsızdır. Seçim sadece adı ve kadro bağlantısını
değiştirir. Escape/kapatma odağı geri getirir. Ek API isteği gönderilmez. Kadro
olmadığında yönlendirme gösterilir; adlar elle düzenlenebilir. Yatay/dikey konum
kaydırıcıları kaldırılmıştır; sürükleme ve ok tuşları kullanılabilir.

The UI shows provider and retrieval time, with a cache label when applicable.
Retrieval time is not a provider transfer-verification timestamp. This is the
registered squad supplied by API-Football, not a confirmed starting eleven.
Coverage depends on the provider/account. Empty data and errors are visible with
manual retry. Squads persist in a shared SQLite database and are reused for seven
days by default; provider search responses for one day. Search checks saved teams
first. Choose **Search more teams** for wider provider results. Failed refreshes
or exhausted quota show older saved squads with a warning and the original
**Last fetched** date. Empty results expire after one hour.
No automatic background refresh or retry consumes quota.

Arayüzde kaynak, getirilme zamanı ve gerektiğinde önbellek etiketi görünür.
Getirilme zamanı, transferlerin doğrulandığı zaman değildir. API-Football'un
kayıtlı kadrosudur; doğrulanmış ilk on bir değildir. Kapsam sağlayıcıya ve hesaba
bağlıdır. Boş veri ve hatalar gösterilir; yeniden deneme kullanıcı tarafından
başlatılır. Kadrolar ortak SQLite veritabanında saklanır ve varsayılan olarak yedi
gün yeniden kullanılır; sağlayıcı arama sonuçları bir gün saklanır. Arama önce
kayıtlı takımlara bakar. Daha geniş sonuçlar için **Daha fazla takım ara** kullan.
Güncelleme başarısızsa veya kota dolmuşsa eski kadro, uyarı ve özgün **Son getirilme
zamanı** ile gösterilir. Boş sonuçlar bir saat sonra yeniden alınabilir.

Team searches and team IDs are sent to this application's server. Only cache
misses, expired refreshes and uncached wider searches reach API-Football.
Edited tactical names and board positions are not transmitted.
No external photos or logos are loaded. The server stores only normalized public
football data in a bounded persistent database; it never logs keys, search terms,
or error bodies. Search cache keys are hashed rather than stored as raw queries.

Takım aramaları ve takım kimlikleri uygulama sunucusuna gönderilir. Yalnızca kayıt
bulunmadığında, süresi dolan veri yenilenirken veya önbellekte olmayan geniş arama
yapılırken API-Football'a istek gönderilir. Elle düzenlenen adlar ve saha konumları gönderilmez. Harici fotoğraf
ve logo yüklenmez. Sunucu yalnızca normalleştirilmiş futbol verilerini sınırlı
kalıcı veritabanında tutar; anahtarları, arama metinlerini veya hata içeriklerini günlüklemez.

## Server setup

Use a direct API-Sports/API-Football key from its dashboard. Copy `.env.example`
to the ignored `.env.local`, fill `API_FOOTBALL_KEY`, and restart `pnpm dev` or
`pnpm preview`. No `VITE_` prefix, browser key field, or client storage is used.
For production, set `API_FOOTBALL_KEY` in the Docker Compose runtime environment
(or use an ignored env file with Compose's `--env-file` option). No deployment is
performed by this feature change.

The existing Node service serves `/api/football/teams` and `/api/football/squad`;
Caddy proxies those paths. Saved results remain readable without a key; missing
keys return HTTP 503 only when no saved result can satisfy the request. Atomic
SQLite reservations limit requests to 80 per UTC day and 10 per minute, shared
by services using the same file. Counters and five-minute provider backoff survive
restarts. Failed refreshes retain previous data; an empty refresh does not replace
a usable squad. The provider quota remains authoritative, including calls made
outside this application. Concurrent requests in one service share one fetch.
Requests time out after ten seconds and responses are capped at 256 KiB.
Storage retains up to 10,000 responses and 20,000 teams, evicting oldest records
when full. Provider IDs, names, numbers, positions and retrieval dates persist.
API keys, board edits and upstream error bodies are never saved.

Development and preview use ignored `.data/football.sqlite`. Production Compose
mounts the `football-data` named volume at `/app/data`; the image prepares it for
the non-root node user while retaining the read-only container filesystem.
Rebuild the service image when deploying this change. Preserve this volume during
updates; deleting it removes cached data and local quota accounting. Back up the
volume with the service stopped because SQLite also uses WAL sidecar files.
No external database service or host Caddy change is required.

`API_FOOTBALL_DATABASE` selects the file. `API_FOOTBALL_SQUAD_TTL_HOURS` defaults
to 168; use 24 during relevant transfer windows and restart the service. Accepted
freshness is greater than zero and at most 720 hours, resolving to whole
milliseconds. Invalid configuration fails startup with a generic error. No global
transfer calendar is assumed. Shorter freshness applies immediately to saved
squads; longer freshness takes full effect after their next fetch. Refreshes only
occur on user requests. Older squads can remain available indefinitely as clearly
marked fallback results, subject to storage bounds. Treat this as an application
cache rather than a redistributed data product.

Geliştirme ve önizlemede veriler `.data/football.sqlite` dosyasında; üretimde
`football-data` Docker biriminde tutulur. Yeniden başlatma kayıtları ve istek
sayacını silmez. Birimi silmek verileri siler. Kadro tazeliği varsayılan 168
saattir; ilgili transfer döneminde `API_FOOTBALL_SQUAD_TTL_HOURS=24` ayarla ve
hizmeti yeniden başlat. Yenileme yalnızca istek üzerine yapılır. Son getirilme
tarihi, sağlayıcının transferi doğruladığı tarih değildir. API anahtarı, tahta
adları ve konumları kaydedilmez; yalnızca normalleştirilmiş sağlayıcı verisi tutulur.

See [the squad plan](../plans/football-squads.md) for provider sources and scope.
Before public deployment, verify publication rights for the intended use:
[API-Football's terms](https://www.api-football.com/terms) distinguish API access
from permission to publish third-party competition data.

## Verification

`tactics.test.ts` covers eleven-player formation geometry, team mirroring,
bounded movement, identity preservation, and team isolation. Page tests cover
keyboard movement, editing, reset, presets, and hiding the opponent. Playwright
tests cover homepage navigation, mouse/touch movement and cancellation,
boundaries, English/Turkish UI, and mobile overflow.

Persistent cache tests cover restarts, missing-key reads, shared quota/backoff,
stale fallback, empty refresh protection, configurable freshness, concurrent
refreshes and local/wider search. Browser tests cover bilingual stale labels and
wider search. See [the cache plan](../plans/football-persistent-cache.md).

Popup tests verify debouncing, duplicate requests, cancellation, late-response
isolation and successful selection. Browser coverage verifies keyboard focus,
Escape, Turkish mobile layout, assigned/manual visible names and pitch-edge labels.
See [the UI plan](../plans/football-search-ui.md).

Roster tests cover every formation's role allocation, deterministic suggestions,
unknown/missing roles, manual-name protection, squad replacement and duplicate
rejection. Player-picker journeys cover position prefilling, double-click,
keyboard/touch access, used-player states, team isolation and preserved geometry.
See [the player-picker plan](../plans/football-player-picker.md).

## Player search and scrolling

Open **Choose player** (or double-click a board marker). The header, close button
and search controls remain visible while only the results scroll. **Search squad
players** filters names immediately, including partial names, without an API call.
Suggested positions and already-used player states remain visible in filtered lists.

Use **Search all players** for a custom lineup, even before choosing a team.
Enter at least four characters of the player's surname and press **Search players**
or Enter. The provider searches surnames rather than arbitrary full names; coverage
can vary. **Load more players** requests the next page only when selected. Profiles
supply names and IDs, so no current club or position is inferred. Selecting a result
keeps the board slot number and coordinates. Each provider player can occupy only
one slot per side. Team changes preserve custom choices; manual editing removes
the provider association. Board changes last for this page session and are not
stored in the shared database.

Wider searches use the same server-only key, daily/minute budget and persistent
SQLite response cache. Non-empty player search pages remain fresh for seven days;
empty results for one hour. Refresh failure can return clearly dated older results.
Only normalized IDs/names and response metadata persist; upstream photos, birth
information and other unused profile fields are discarded. Every search and page
can cost one provider request when its cached result is missing or expired.

**Oyuncu seç** düğmesini kullan veya sahadaki işarete çift tıkla. Başlık, kapatma
düğmesi ve arama alanı sabit kalır; yalnızca sonuçlar kayar. **Kadro oyuncularında
ara** adları anında süzer ve API isteği kullanmaz. **Tüm oyuncularda ara** ile takım
seçmeden de özel bir kadro kurabilirsin: soyadının en az dört karakterini yaz,
**Oyuncuları ara** düğmesine veya Enter'a bas. **Daha fazla oyuncu getir** yalnızca
seçildiğinde sonraki sayfayı ister. Güncel takım veya mevki tahmin edilmez. Seçim
konumu ve tahta numarasını korur; aynı oyuncu bir tarafta yalnızca bir kez atanır.
Takım değişikliği özel seçimleri korur. Adı elle düzenlemek sağlayıcı bağlantısını
kaldırır. Tahta düzenlemeleri yalnızca açık sayfa oturumunda kalır.

Oyuncu aramaları aynı sunucu anahtarını, kota sayacını ve kalıcı önbelleği kullanır.
Dolu sonuçlar yedi gün, boş sonuçlar bir saat taze kabul edilir. Yenileme başarısız
olursa tarihi belirtilen eski kayıtlar gösterilebilir. Yeni arama veya sonuç sayfası,
önbellekte bulunmuyorsa ya da süresi dolmuşsa bir sağlayıcı isteği kullanabilir.
Fotoğraf ve doğum bilgisi gibi kullanılmayan profil alanları saklanmaz.

See [the implementation plan](../plans/football-player-search.md) and the provider's
[Profiles endpoint documentation](https://api-sports.io/documentation/football/v3#tag/Players/operation/get-players-profiles).
Tests cover cached/shared-budget searches, response validation, preserved custom
selections, squad filtering, scrolling headers, explicit search and pagination,
request cancellation, keyboard access and mobile layouts.

## Team names and colors

Selected club names appear in the board heading beside their side and formation.
Long names wrap; hiding opposition hides its heading too. Before selecting a
club, the heading uses Home/Away labels. **Home color** and **Away color** independently
change marker and swatch colors using the device's color picker. Number text
automatically uses black or white for contrast; circles and squares still identify
the two sides. Formation changes and position resets preserve names and colors.
Colors last only while this page is open and do not request or alter provider data.

Seçilen takımın adı, tahtanın üstünde tarafı ve dizilişiyle birlikte görünür. Uzun
adlar satıra bölünür; rakibi gizlemek başlığını da gizler. Takım seçilmeden önce
Ev sahibi/Deplasman etiketleri kullanılır. **Ev sahibi rengi** ve **Deplasman rengi**
cihazın renk seçicisiyle işaretlerin ve takım simgelerinin rengini ayrı ayrı değiştirir.
Numaralar okunabilirlik için otomatik olarak siyah veya beyaz olur. Daire ve kare
şekilleri iki tarafı ayırt etmeye devam eder. Diziliş değiştirmek ve konumları
sıfırlamak adları ve renkleri korur. Renkler yalnızca açık sayfada kalır; sağlayıcı
isteği veya veritabanı değişikliği yapılmaz.

There are thirteen presets, including narrow midfield and three-back shapes.
See [the plan](../plans/football-board-identity.md) for scope and verification.

## Player portraits / Oyuncu fotoğrafları

Uncheck Show player photos in board controls to use numbered circles and
rectangles. Squad lists and the picker keep their portraits. The toggle preserves
lineups and arrows, works in fullscreen and lasts until you leave the page.
Saha kontrollerinde Oyuncu fotoğraflarını göster seçeneğini kapatarak numaralı
daire ve dikdörtgenleri kullanabilirsin. Kadro listeleri ve seçici fotoğrafları
göstermeye devam eder. Seçenek kadroları ve okları korur, tam ekranda çalışır ve
sayfadan ayrılana kadar geçerlidir.

Provider player photos appear in the squad lists, player picker (including wider
player search), and board markers. Numbers or initials appear when a photo is
missing or cannot load. Photo URLs are saved with the existing squad cache; images
load directly from API-Sports with no referrer. Image requests go to the provider's
media host and do not require an additional squad API call. Only HTTPS player-image
URLs on media.api-sports.io are accepted. Existing cached squads without photos
keep working; photos appear after the normal squad refresh. Replacing a name
manually or returning a player removes its portrait. Board edits remain in memory.

Sağlayıcının oyuncu fotoğrafları kadro listelerinde, oyuncu seçicide (geniş oyuncu
araması dahil) ve saha işaretlerinde gösterilir. Fotoğraf yoksa veya yüklenemezse
numara ya da baş harfler gösterilir. Fotoğraf adresleri mevcut kadro önbelleğine
kaydedilir; görseller yönlendiren sayfa bilgisi gönderilmeden doğrudan API-Sports'tan
yüklenir. Görsel istekleri sağlayıcının medya sunucusuna gider ve ek kadro API
çağrısı gerektirmez. Yalnızca media.api-sports.io üzerindeki HTTPS oyuncu görseli
adresleri kabul edilir. Fotoğrafsız eski kadrolar çalışmaya devam eder; fotoğraflar
normal kadro yenilemesinde gelir. Adı elle değiştirmek veya oyuncuyu kadroya geri
almak fotoğrafı kaldırır. Saha düzenlemeleri bellekte tutulur.

## Squad list layout and returning players / Kadro düzeni ve oyuncuları geri alma

On desktop the normal-mode sidebar sticks to the viewport and scrolls independently.
It contains formations, the selected player and squads, and can be collapsed.
Board settings above the pitch contains team colors and visibility toggles; expand
it to adjust them. The sidebar toggle and collapsed settings controls share aligned
top edges and heights. On small screens
the sidebar stays in the natural page flow.
Masaüstünde yan panel normal modda sabitlenir, bağımsız kayar ve daraltılabilir.
Panelde dizilişler, seçili oyuncu ve kadrolar bulunur. Sahanın üstündeki Saha ayarları
bölümünü açarak takım renklerini ve görünürlük seçeneklerini değiştirebilirsin.
Tam ekran düğmesi de sahanın üstündedir. Tam ekran ve kapalı ayar düğmelerinin üst
kenarları ve yükseklikleri hizalıdır. Küçük ekranlarda yan panel sayfanın normal
akışında kalır.

The board header matches the squad lists: Home on the left, Away on the right.
Saha başlığı kadro listeleriyle aynı sıradadır: solda Ev sahibi, sağda Deplasman.

The tactics page uses the full available width. Side lists are at least 260px wide
and share extra desktop space, so longer player names have room beside portraits.
Names wrap without clipping. At widths below 1320px, both lists
move beneath the pitch. Drag an unassigned squad member onto a circle, or drag an
assigned member back to its own squad list. A floating name card and highlighted
targets show where the drop will go. Returning a player clears the assignment and
preserves the circle's original position; the player becomes available in the list.
Drops onto the other team's list are cancelled. Only members of the currently
loaded squad can be returned. The selected-player panel also provides a Return
player to squad button, and selecting a list name then a circle still works.

Taktik sayfası mevcut ekran genişliğinin tamamını kullanır. Yan listeler en az 260px
genişliktedir ve masaüstündeki ek alanı paylaşır; uzun oyuncu adları fotoğrafların
yanında daha rahat gösterilir. Adlar kesilmeden alt satıra geçer. 1320px altındaki
ekranlarda iki liste sahanın altına taşınır. Atanmamış oyuncuyu bir daireye veya
sahadaki oyuncuyu kendi kadro listesine sürükleyebilirsin. Sürüklenen ad kartı ve
vurgulanan hedefler bırakılacak yeri gösterir. Geri alınan oyuncunun ataması
temizlenir, dairenin önceki konumu korunur ve oyuncu listede yeniden görünür.
Rakip takımın listesine bırakma iptal edilir. Yalnızca yüklü kadronun oyuncuları
geri alınabilir. Seçili oyuncu panelindeki kadroya geri alma düğmesi de kullanılabilir;
listeden ad seçip ardından daireye basarak atama yapmak da mümkündür.

## Tactical arrows / Taktik okları

The mode button and its A shortcut badge stay vertically centered together on
desktop and mobile.

Mod düğmesi ve A kısayol etiketi masaüstünde ve mobilde aynı hizada ortalanır.

Click the header mode control or press A to switch between moving and drawing.
The shortcut is shown beside the control. Sidebar action buttons are removed;
Delete removes the selected arrow, Ctrl/Cmd+Z undoes changes, and Escape exits drawing.
Başlıktaki mod düğmesine tıklayarak veya A tuşuyla taşıma ve çizim arasında geçiş
yapabilirsin. Kısayol düğmenin yanında gösterilir. Yan paneldeki işlem düğmeleri
kaldırılmıştır; Delete seçili oku siler, Ctrl/Cmd+Z geri alır, Escape çizimden çıkar.

A clickable icon and text button in the board header describes the next action:
Switch to arrow mode or Switch to player mode. The A shortcut provides the same toggle, including fullscreen.
Saha başlığındaki tıklanabilir simge ve metin düğmesi sonraki eylemi gösterir:
Ok moduna geç veya Oyuncu moduna geç. A kısayolu tam ekranda da aynı geçişi sağlar.

Attached tails also stop at the starting player's outline, keeping numbers and
portraits unobstructed. Arrow actions and help live in the sidebar formation panel, outside
the central pitch column; the field stays centered between squad lists.
Bağlı okların başlangıcı da oyuncunun dış kenarında durur; numaralar ve fotoğraflar
kapanmaz. Ok düğmeleri ve yardım, orta saha sütunu yerine yan paneldeki diziliş bölümündedir.
Saha kadro listelerinin ortasında kalır.

Visible arrow lines stop at the attached head's outline position. Editing uses
offset handles without extra connector lines across player markers.
Görünür ok çizgileri bağlı ok ucunun dış kenardaki konumunda biter. Düzenleme
tutamaçları oyuncu işaretlerinin üzerinden geçen ek bağlantı çizgileri göstermez.

Attached arrowheads stop at the player's outline along the incoming direction,
using the rendered marker size on desktop, mobile and fullscreen.
Oyuncuya bağlı ok uçları geliş yönünde oyuncunun dış kenarında durur; masaüstü,
mobil ve tam ekrandaki işaret boyutu dikkate alınır.

Arrowheads remain visible above player markers, including portraits and attached
endpoints. Their visual layer does not intercept pointer input, so players can
still be dragged normally. Heads follow live player movement and arrow edits.

Ok uçları fotoğraflar ve oyuncuya bağlı uçlar dahil olmak üzere oyuncu işaretlerinin
üstünde görünür. Görsel katman dokunma veya fare girişini engellemez; oyuncular
normal şekilde sürüklenebilir. Ok uçları oyuncu hareketlerini ve ok düzenlemelerini
anında takip eder.

Arrow endpoints are sticky: start or finish a stroke on a player marker to attach
that end to its center. It follows mouse/keyboard player movement, formation
changes and position resets. Each end attaches independently; a free end stays
where you drew it. Attachments follow the board slot even if its player name is
replaced. Selected attached handles are green and offset so the player remains
draggable. Drag a handle away to detach it, or onto another player to attach it.
Moving the whole arrow detaches both ends; Ctrl+Z restores the previous bindings.

Ok uçları yapışkandır: çizimi oyuncu işaretinin üzerinde başlat veya bitir; o uç
oyuncunun merkezine bağlanır. Fare/klavye hareketlerini, diziliş değişikliklerini ve
konum sıfırlamayı takip eder. İki uç bağımsız bağlanır; boşta kalan uç yerinde kalır.
Bağlantı, adı değiştirilse de aynı tahta işaretini takip eder. Bağlı tutamaçlar yeşil
ve oyuncunun yanında gösterilir; oyuncu sürüklenebilir. Ucu dışarı sürüklemek ayırır,
başka oyuncuya bırakmak yeniden bağlar. Tüm oku taşımak iki bağlantıyı kaldırır;
Ctrl+Z önceki bağlantıları geri getirir.

Unassigned Home squad players appear to the left of the pitch and Away players
to the right on wide screens. On smaller screens the lists sit below the pitch.
Drag a name onto a same-team circle to assign it, or select the name and then
click a circle (keyboard: Enter/Space). A highlighted circle shows a valid drop.
The previous squad player returns to the list; positions stay unchanged. Drops
outside a marker, onto the other team, or cancelled gestures do nothing. Escape
cancels a selection. These lists use the loaded squad without additional API calls.

Geniş ekranlarda atanmamış ev sahibi oyuncuları sahanın solunda, deplasman
oyuncuları sağında görünür; küçük ekranlarda listeler sahanın altına geçer.
Oyuncu adını aynı takımın dairesine sürükle veya önce adı, sonra daireyi seç
(klavye: Enter/Boşluk). Uygun hedef vurgulanır. Önceki kadro oyuncusu listeye döner;
konum değişmez. Daire dışına, diğer takıma bırakmak veya hareketi iptal etmek tahtayı
değiştirmez. Escape seçimi iptal eder. Listeler yüklenen kadroyu kullanır; ek API isteği yapmaz.

**Streaming** or **S** shows the board in fullscreen. Use
**Exit streaming**, S again, or Escape to leave. The board keeps its
players, arrows and edits. Browsers without fullscreen permission use the same
workspace over the viewport. Player/team dialogs remain usable. The toggle
shortcut is inactive while typing or when a dialog is open.

**Yayın modu** veya **S** tahtayı tam ekranda gösterir.
**Yayından çık**, tekrar S veya Escape ile çıkabilirsin. Oyuncular,
oklar ve değişiklikler korunur. Tarayıcı tam ekranı desteklemiyorsa aynı alan
ekranı kaplar. Oyuncu/takım pencereleri kullanılabilir. Yazı yazarken veya pencere
açıkken açma/kapatma kısayolu çalışmaz.

Instructions in the sidebar are collapsed by default. Expand **How to
use** to read drawing, editing and shortcut guidance. Arrows are created by
dragging on the pitch; there is no coordinate-entry form.

Yan paneldeki açıklamalar başlangıçta kapalıdır. Çizim, düzenleme ve
kısayol bilgilerini görmek için **Nasıl kullanılır?** bölümünü aç. Oklar sahada
sürükleyerek çizilir; konum girme formu bulunmaz.

In **Move players** mode, drag an arrow's line to move the whole arrow. Selected
arrows have two endpoint handles: drag one to change direction or length.
Tab focuses arrows and handles; arrow keys adjust them (Shift takes bigger steps).
Completed edits undo with Ctrl+Z. Cancelled gestures leave the original unchanged.
Selecting a player clears arrow selection. A highlighted line and handles replace
the rectangular focus outline; there is no arrow dropdown.

**Oyuncuları taşı** modunda okun çizgisini sürükleyerek tüm oku taşı. Seçili okun
iki ucundaki tutamaçları sürükleyerek yönünü veya uzunluğunu değiştir. Tab ile ok
ve uçlarına odaklan; ok tuşlarıyla taşı (Shift daha büyük adım atar). Düzenlemeler
Ctrl+Z ile geri alınır. İptal edilen hareketler oku değiştirmez. Oyuncu seçmek ok
seçimini kaldırır. Odak, dikdörtgen yerine çizgi ve uçlarla gösterilir; açılır liste yoktur.

Press **A** or click the header mode button to toggle arrow drawing.
**Ctrl+Z** (Mac: **Cmd+Z**) undoes the latest arrow
addition, edit or deletion, up to 100 changes. During a stroke, undo cancels
the draft first. Shortcuts leave typing fields and open dialogs alone. Arrow undo
does not change players or formations; leaving the page resets the history.

**A** veya başlıktaki mod düğmesi ile ok çizimini aç/kapat.
**Ctrl+Z** (Mac: **Cmd+Z**), en son ok ekleme,
düzenleme veya silme işlemini geri alır (en fazla 100 değişiklik).
Çizim sırasında önce taslak iptal edilir. Yazı alanlarında ve açık pencerelerde
kısayollar devreye girmez. Oyuncular ve dizilişler değişmez; sayfadan çıkmak geçmişi sıfırlar.

Choose **Draw arrows** and drag from start to end with a mouse, pen or touch.
Drawing over a player creates an arrow without moving the player. Switch to
**Move players** to move markers again. Escape cancels a draft and returns to
movement; cancelled gestures and very short strokes create no arrow.
Select an arrow directly on the pitch, then press **Delete**.
Focused arrows support Enter/Space selection and
Delete/Backspace removal. Up to 30 arrows scale with the pitch and remain through
formation, color and roster changes or position resets. They last only while this
page stays open, are independent of players, and do not use the API or database.

**Ok çiz** seçip fare, kalem veya dokunmayla başlangıçtan bitişe sürükle. Oyuncunun
üzerinden çizmek oyuncuyu taşımaz; tekrar taşımak için **Oyuncuları taşı** seç.
Escape taslağı iptal eder ve taşımaya döner. İptal edilen veya çok kısa hareketler
ok oluşturmaz. Oku doğrudan sahadan seçip **Delete** kullan.
Odaklanan ok Enter/Boşluk ile seçilebilir,
Delete/Backspace ile silinebilir. En fazla 30 ok saha boyutuna uyum sağlar;
diziliş, renk, kadro ve konum sıfırlamalarında korunur. Oklar oyunculardan
bağımsızdır, yalnızca sayfa açıkken kalır; API veya veritabanını kullanmaz.

Provider names with valid UTF-8 bytes misread as Latin-1/Windows-1252 are repaired
on ingestion, cached reads and client parsing (for example, O. Mimović). Correct
accented names are preserved, and no provider refresh is needed for saved squads.
Sağlayıcıdan bozuk kodlamayla gelen adlar yeni veri alınırken ve önbellekten okunurken
düzeltilir; doğru aksanlı adlar korunur. Kayıtlı kadrolar için ek API isteği gerekmez.

Search terms sent to the provider have accents removed (Beşi becomes besi); team
and player names keep their accents. Service/data failures pause only the failed
query for five minutes. Authentication failures pause provider requests with 503;
only rate limits return 429. Cached results remain available. The local safety
budget and minute limit are separate from the provider dashboard. Previously
recorded 502 cooldowns no longer block other queries. Older cooldowns without a
recorded cause retain their existing 429 status until they expire.

Sağlayıcıya gönderilen aramalarda aksanlar kaldırılır (Beşi → besi); takım ve
oyuncu adları korunur. Servis/veri hataları yalnızca başarısız sorguyu beş dakika
bekletir. Kimlik doğrulama hataları sağlayıcı isteklerini 503 ile durdurur; yalnızca
hız veya kota sınırları 429 döndürür. Önbellek kullanılmaya devam eder. Yerel günlük
ve dakikalık sınırlar sağlayıcı panelinden ayrıdır. Kayıtlı 502 beklemeleri diğer
sorguları engellemez. Nedeni kaydedilmemiş eski beklemeler sona erene kadar 429 kalır.

# Streaming view

The horizontal pitch places Home on the left and Away on the right, matching the scoreboard. Switching back to player mode hides arrow editing handles; click an existing arrow to show them again. In normal mode, collapse the sidebar with its own header button and restore it using Expand sidebar beside the board settings.

**Clear arrows / Okları temizle** is available as a streaming button or the **C** shortcut. It removes all arrows, cancels an unfinished gesture, and supports Ctrl/Cmd+Z undo. Shortcuts do not run while typing, in formation menus or modal dialogs. Formation chevrons use SVG icons and point upward when expanded.

Click **Home / Ev sahibi** or **Away / Deplasman** in the scoreboard in any mode to search for and load a team with the existing team picker. The dialog returns focus to that team button when closed. Click a formation to open its dropdown; changing it moves that team's players into the selected shape while preserving player assignments and arrows. These controls also work in streaming with the sidebar hidden.

Streaming uses 64px player markers (52px on small screens), thinner arrows with smaller heads, and a 52px floating streaming action. Exit streaming has a dark background and white border. Arrow hit targets and attachment positions stay unchanged.

The streaming button floats at the bottom right. Press S or click the button to enter or exit streaming; the shortcut ignores typing, menus and modal dialogs. The editor sidebar is hidden in streaming; exit streaming to access its controls. Formation triggers open a themed, scrollable menu with a checkmark for the selected shape. Use arrow keys, Home or End to move between options, Enter/Space to choose, or Escape to dismiss without leaving streaming. Clicking outside also dismisses it.

The mode control is a clickable button: **Switch to arrow mode / Ok moduna geç** starts drawing; **Switch to player mode / Oyuncu moduna geç** restores player movement. The **A** shortcut provides the same toggle.

Fullscreen controls use larger 56px targets with 18px text, larger player markers, and roomier input fields. On narrow or short screens targets use 48px and text uses 16px to preserve pitch space. The editor sidebar scrolls independently. Normal page controls keep their existing size.

Choose **Streaming / Yayın modu** for a fullscreen horizontal board with team names and formations. Editing panels and squad rails are hidden. Player dragging, keyboard movement and the A arrow shortcut remain available. Exit streaming or press Escape to return; player assignments, positions and arrows stay in memory. Browsers that deny fullscreen use a viewport overlay. This is a presentation view for screen capture, not a video broadcasting service.

Optional team `colors.primary` (six-digit hex) and `jersey` images from the provider's football jerseys directory are validated on server and browser. When supplied, loading a squad applies its primary color and pitch markers use the jersey image. Manual color controls remain available. Missing or failed images fall back to existing portraits or numbered markers. A team logo is not a jersey. The current squad endpoint does not document kit images or team colors, so their live availability is not assumed and no extra API requests are made.

New page navigation starts at the top, including browser back/forward. Same-page hash links retain normal anchor behavior.

Normal mode starts with the editor sidebar expanded. Use **Collapse sidebar / Paneli daralt** or **Expand sidebar / Paneli genişlet** to toggle it without losing edits. The choice survives entering and exiting streaming. Streaming is the only fullscreen mode; the separate Fullscreen button and Alt+Enter shortcut have been removed.

# Board orientation

Goalkeeper labels stay centered under their starting markers in both board modes. Labels use edge alignment when players are moved closer to the pitch boundary.

The global player popup accepts a full name or surname. Full-name searches query the provider by surname and filter each returned page using the complete name, ignoring case and accents. Provider first and last names are combined when available. Use Load more players to check later pages. Provider surname pages share the cache; filtered results do not replace the underlying cache. Board labels use GK, DF, MF, and FW position codes; accessible descriptions retain full position names.

Player icons are 56 pixels in normal mode and 80 pixels in streaming mode, with 64-pixel streaming targets on small screens. Mobile portraits are enlarged too. Arrow attachments follow the visible marker outline as the board resizes.

Team search results keep the crest, team name, country flag, and country on one line. Long names truncate to fit narrow screens; the button's accessible label retains the full team and country names.

Selecting a team replaces the default Home/Away label with its name and shows the provider crest and country flag when available. Team search also shows country flags. Team identity and stadium data are preserved in the local provider cache without additional API calls. Older cached results may lack these optional details until refreshed through wider search.

The Stadium field beside Board settings updates whenever you select a Home team, using its stadium when available. In streaming mode it sits on the left of the controls. Edit it for neutral venues or other grounds; edits persist across normal and streaming modes until the next Home team selection. Selecting Away leaves the stadium unchanged.

Player markers use squad shirt numbers and show position and number beneath the name. Without squad data, labels use the formation slot number and role. Missing provider shirt numbers are omitted from the detail label. Positions are shown in English or Turkish for recognized broad roles.

Both normal and streaming modes use a horizontal pitch, with Home on the left and Away on the right. Normal mode fits the available board width and keeps the squad lists below the pitch. Collapsing the sidebar gives the pitch more space.
