# Worldwide Radio

Worldwide Radio lives at `/world-radio`. Explore a local 3D atlas, choose a Karamel cat pin or a station from the list, and listen through a single browser audio player. English and Turkish interfaces share the same behavior.

## Explore and listen

- The Three.js globe uses bundled `world-atlas` geography, blue oceans, sage land, subtle borders, and restrained lighting. Texture paths wrap at the international date line. The initial view faces north so European starter stations remain useful when zooming closer.
- Drag or use touch to orbit; use the wheel or pinch to zoom. Camera position and zoom survive station selection and country loading.
- Overview pins are compact caramel dots. Close zoom reveals the original vector Karamel face. The selected station remains a recognizable cat at every zoom level.
- Stations in the same country and rounded one-degree geographic cell share a pin with a count. Open the pin to choose a station in the list. Cluster locations use the first station's coordinates; selection anchors the pin to the selected station's coordinates.
- Country labels have 40 bundled interior anchors and localized names. Labels on the far side of the globe disappear, and overlapping labels yield to the selected station's location. This is an overview labeling set, not complete country or city coverage.
- A selected station shows its name and known locality. Curated starter entries have known cities. Radio Browser supplies a **region**, not a verified city; its `state` field is kept separately. No cities are inferred or reverse-geocoded.
- The globe has its own desktop area beside the station and player panels. Mobile uses a horizontally scrolling picker. When WebGL is unavailable, the interface explains this and keeps the list and player usable.
- **All countries** returns to the overview while the current station keeps playing. A country catalog can contain up to 300 fetched entries plus known starter/overview entries; at most 240 stations are considered for globe pins, prioritizing the current country and selected station.

## Directory loading and recovery

The overview requests up to 1,500 popular records from [Radio Browser](https://docs.radio-browser.info/). Normalization selects one station per country first, then fills the 240-station overview. Coverage shown in the interface describes the loaded subset, not the complete global directory.

Each request tries `all.api.radio-browser.info`, then the verified official `de1.api.radio-browser.info` mirror. Each attempt has a six-second deadline, including response parsing, giving a maximum twelve-second attempt window. A canceled request does not try another mirror. Failed HTTP responses, malformed JSON, invalid top-level payloads, and empty global results can trigger recovery through the mirror. A valid empty country response is reported separately from an error.

Only healthy, uniquely identified entries with names, countries, uppercase two-letter country codes, finite geographic coordinates, and parsed HTTPS stream URLs without credentials are accepted. Individual malformed records are skipped. Exact-country results are filtered by country code. Stream codec and HLS metadata are preserved; directory health does not prove browser playback compatibility.

Starter stations remain available during loading and if both directory attempts fail. **Retry directory** explicitly retries global or current-country discovery. Successful country responses are cached in memory for the current page session. Changing countries or leaving the route cancels obsolete requests, and late responses cannot replace the current catalog. There is no persistent station cache or listening history.

The six starter stations are Radio Paradise, KEXP, WFMU, FIP, NTS Radio 1, and Radio Swiss Jazz. Swiss Jazz replaces the SomaFM starter that failed browser playback in the dated verification below. Its [official reception page](https://www.radioswissjazz.ch/en/reception/internet) publishes the HTTPS MP3 stream; its [studio address](https://www.radioswissjazz.ch/en/contact) identifies Basel.

## Playback and keyboard behavior

Audio starts only after a listener chooses a station. The player starts at 35% volume and supports pause, resume, stop, and retry. Starting another station replaces the current source. Stopping or leaving the route pauses audio, clears the source, reloads the media element to release its connection, and cancels pending timers.

Loading and buffering have a fifteen-second deadline. A rejected play request, media error, stalled loading, or ended stream produces a localized recovery message. An old play promise cannot change a newer attempt's state. Retry uses the latest matching stream URL from the loaded country catalog when available. HLS streams require native browser support; an unsupported browser receives a clear message and can choose another station. No HLS library or audio relay is included.

Karamel dances, the equalizer moves, and radio facts appear only after the actual media `playing` event. Buffering, pause, stop, and errors end the fact cycle. Facts use a shuffled deck, appear after 30–45 seconds, and remain for eight seconds. The selected area stays steady while loading or playing. Decorative movement and automatic rotation respect reduced-motion preferences.

Background shortcuts are Space for play/pause, Left and Right arrows for previous/next station, and Arrow Up/Down for five-point volume changes. They yield to focused buttons, links, inputs, selects, text areas, and editable content. Tab and Shift+Tab always retain normal focus navigation. Pin drags do not trigger station selection; native buttons and the list provide keyboard alternatives.

A labeled keyboard guide below the desktop station list presents these actions and slash search with high-contrast keycaps. On mobile, a compact guide appears inside the player. The desktop list scrolls within a bounded height to leave room for the guide.

## Production security and privacy

### Space atmosphere

The space backdrop uses local CSS gradients and SVG shapes for stars, a sun glow, a cratered moon, and a ringed planet. These decorative bodies are static, hidden from assistive technology, and ignore pointer events. Their positions and sizes adapt to mobile screens. No extra image requests or WebGL resources are needed.

### Station search

Press `/` on the page background or choose **Search stations** to open search. Match loaded station names, countries, regions, or known cities. This searches the current session's worldwide and country catalogs, without additional requests or saving queries. It does not search the entire remote directory. Choose a result to play it; Escape or Close dismisses the dialog and restores focus. Tab stays inside the dialog. Left and Right arrows still switch stations; `/` opens search. Typing in editable fields preserves normal input.

Türkçe: `/` veya **İstasyon ara** ile aramayı aç. Oturumda yüklenen istasyonlarda ad, ülke, bölge veya bilinen şehir bilgisiyle ara. Arama metni kaydedilmez ve ek ağ isteği gönderilmez. Sonucu seçerek yayını aç; Escape veya **Kapat** ile çık. Sol ve sağ oklar istasyon değiştirir.

`Caddyfile` permits directory fetches only to the two selected Radio Browser HTTPS origins. `media-src 'self' https:` permits direct HTTPS audio from changing station hosts, without opening general fetch or script destinations. This explicit media rule prevents audio from inheriting the restrictive `default-src 'self'` policy. There is no proxy or server-side fetching of arbitrary station URLs.

Geography and country anchors are bundled, with no map tiles, geolocation permission, or reverse-geocoding service. Directory loading contacts Radio Browser; choosing a station contacts that station's server, which can see the visitor's IP address and normal browser request information. Directory requests omit credentials and referrers. Volume and station/country state live in the current page session. The feature does not save listening history or log listener input.

## Verification

Unit/component regressions cover directory validation and recovery, cancellation and deadlines, exact-country filtering, playback ownership, buffering and stream-end recovery, retry controls, native keyboard navigation, date-line paths, geographic grouping, front-side visibility, label collision priority, localization, and marker budgeting.

Production browser tests run under **Caddy's effective response headers**, using intercepted external directory requests and a generated WAV fixture. They require decoded audio and advancing media time, rather than merely checking the selected station label. They also cover unrelated blocked fetches, fallback playback, country clusters, vector pins, zoom/camera stability, pointer drags, desktop layout, and mobile/no-WebGL behavior.

To test the exact Docker image locally:

```powershell
docker build --tag karamel-games:radio-test .
$env:RADIO_TEST_CONTAINER_IMAGE = 'karamel-games:radio-test'
pnpm exec playwright test --config playwright.production.config.ts
```

The launcher binds only `127.0.0.1:4180`, labels its unique test container, and the teardown stops only that container. CI runs this production browser suite after normal browser journeys. Alternatively, use `pnpm test:e2e:production` with a native Caddy on PATH or `CADDY_BIN` set to its executable path. The native mode serves the built `dist` directory with the repository's headers.

Required project checks remain `pnpm format`, `pnpm format:check`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm test:e2e`, and `pnpm test:container` from a suitable POSIX shell.

Local validation on 2026-10-05 passed 144 unit/component tests, 13 standard browser journeys, and 10 production Docker browser tests. Type checking, linting, the production build, and the container smoke check passed. The entire project was formatted. The build retains its non-blocking warning about the Three.js radio chunk exceeding 500 kB. Hosted CI and deployment have not been run for this change.

The smoke launcher uses an HTTP site on port 80 so its existing `localhost` and `127.0.0.1` Host-header checks both reach the configured site; its published port remains bound to the local machine.

### Dated external-service check: 2026-10-05

Chromium against local production Caddy loaded 240 stations across 133 countries. A separate live `TR` request returned ten Turkish records with its ten-record test limit. Radio Paradise, KEXP, WFMU, FIP, NTS, and the replacement Radio Swiss Jazz stream decoded and advanced playback time. SomaFM's `ice2` and current `ice5` MP3 endpoints both failed in that browser session. These are dated service samples, not an uptime guarantee or validation of every community station. The public production deployment was not changed by these checks.

## Türkçe kullanım ve sınırlar

Küreyi sürükleyerek gez, tekerlek veya yakınlaştırma hareketiyle yaklaş. Yakınlaşınca noktalar Karamel simgesine dönüşür; seçili istasyon her ölçekte kedi olarak görünür. Sayılı bir işaret, aynı ülke ve yaklaşık konumdaki birden fazla istasyonu listede açar. **Tüm ülkeler**, çalan yayını durdurmadan dünya listesine döner.

Ülke adları Türkçeleştirilir. Başlangıç istasyonlarının bilinen şehirleri gösterilebilir; dizinin `state` alanı bölge bilgisidir ve şehir olarak kabul edilmez. Eksik şehirler tahmin edilmez. Ülke etiketleri 40 başlangıç konumunu kapsar; bütün ülkelerin veya şehirlerin adlandırıldığı iddia edilmez.

Dizin alınamazsa başlangıç istasyonları gösterilir; **Dizini yeniden dene** ile tekrar deneyebilirsin. Her dizin sunucusu için altı saniye, yayın açılışı veya takılan yayın için on beş saniye beklenir. Boş ülke sonucu ile bağlantı hatası ayrı açıklanır. Yayın açılamazsa **İstasyonu yeniden dene** veya başka bir istasyon seç. HLS desteği tarayıcıya bağlıdır; desteklenmeyen biçim açıklanır.

Yayın sen seçmeden başlamaz. Ses başlangıçta %35'tir. Space çal/duraklat, Sol ve sağ oklar istasyon değiştir, yukarı/aşağı oklar ses düzeyini ayarlar; odaklı denetimler kendi klavye davranışlarını korur. Tab normal odak geçişi içindir. Karamel yalnızca gerçekten çalan yayında hareket eder. 3B görünüm kullanılamazsa istasyon listesi çalışmaya devam eder.

İstasyon listesi, ülke önbelleği ve ses düzeyi sayfa oturumunda tutulur; dinleme geçmişi kaydedilmez. Harita verileri uygulamadadır ve konum izni istenmez. Dizin için Radio Browser'a, yayını seçtiğinde ise istasyonun kendi sunucusuna bağlanılır; bu sunucular IP adresini ve normal tarayıcı istek bilgilerini görebilir. Yayınların çalışması dış servislerin durumuna bağlıdır.

## Fact sources

- [NASA Radio Waves](https://science.nasa.gov/ems/05_radiowaves/)
- [NASA Radio vs. Optical Spectrum](https://www.nasa.gov/directorates/somd/space-communications-navigation-program/radio-vs-optical-spectrum/)
- [NASA Basics of Space Flight: Electromagnetics](https://science.nasa.gov/learn/basics-of-space-flight/chapter6-1/)
- [NOAA Introduction to the Ionosphere](https://www.ngdc.noaa.gov/stp/IONO/ionointro.html)
