# Production logging / Üretim günlükleri

The Node backend writes one JSON event per line to stdout. Docker retains up to
three 10 MB files per service using the existing configuration. No new collector,
external account or hosting resources are required. Container recreation may
discard old logs; export logs privately before recreating containers when needed.
This is operational logging, not a long-term audit archive.

Events include UTC timestamp, level, backend service and deployment commit.
HTTP requests include a generated request ID, fixed route label, status and elapsed
milliseconds. Find the ID in the response's `X-Request-ID` header in browser
developer tools, then match it in backend logs. Client-supplied IDs are ignored.
Health successes are debug-only to avoid repetitive probe logs.

Football events distinguish `missing_key`, `provider_auth` (401/403),
`provider_quota`, `local_limit`, `cooldown`, `provider_http`, `provider_payload`
and `provider_failure` (network, timeout or invalid data). Cache hits, stale
fallback and provider successes appear at debug level. A shared upstream request
may belong to the first request ID; every HTTP response still has its own ID.
Raw exceptions, URLs, searches, player/team names, credentials, IP addresses,
request headers and provider responses are excluded from application logs.
Startup/fatal errors use safe error codes where available, never raw messages.

Set `LOG_LEVEL=info` in the production environment file; use `debug` temporarily
for cache diagnostics. Other levels are `warn`, `error` and `silent`. Invalid
levels fall back to info. Browser console logging remains separate and is silent
in production by default; browser errors are not uploaded to this infrastructure.
Caddy runtime errors remain in web container logs and host Caddy's journal;
application request IDs cover requests reaching Node, not errors at the outer proxy.

```sh
cd /opt/karamel.games/current
sudo docker compose --file compose.production.yml logs --since 15m --tail 200 chat
sudo docker compose --file compose.production.yml logs --follow chat
sudo docker compose --file compose.production.yml logs --since 15m --tail 100 web
sudo journalctl -u caddy --since "15 minutes ago" --no-pager
```

Ctrl+C stops following logs without stopping services. Avoid sharing raw proxy
logs publicly; they can contain network/request details outside the application's
allowlist. No public log endpoint is exposed.

Node arka ucu stdout'a satır başına bir JSON olayı yazar. Docker her hizmet için
en fazla üç adet 10 MB günlük dosyası tutar. Yeni hizmet veya kaynak gerekmez.
Konteyner yeniden oluşturulursa eski günlükler kaybolabilir; gerektiğinde önce
özel bir konuma aktar. Bu yapı uzun süreli denetim arşivi değildir.

Olaylar UTC zamanı, seviye, hizmet ve yayın commit'ini içerir. HTTP olaylarında
sunucunun ürettiği istek kimliği, sabit rota adı, durum ve süre bulunur.
Tarayıcı geliştirici araçlarındaki yanıtın `X-Request-ID` başlığını günlüklerde ara.
İstemcinin gönderdiği kimlik kullanılmaz; başarılı sağlık kontrolleri yalnızca
debug seviyesinde görünür.

Futbol günlükleri eksik anahtarı (`missing_key`), reddedilen anahtarı
(`provider_auth`), kotayı, yerel sınırları ve sağlayıcı hatalarını ayırır.
Önbellek ve başarılı sağlayıcı işlemleri debug seviyesindedir. Aynı sağlayıcı
isteğini paylaşan HTTP isteklerinin kimlikleri farklıdır; sağlayıcı olayı ilkine
bağlanabilir. Aramalar, adlar, IP adresleri, başlıklar, anahtarlar, ham hata
mesajları ve sağlayıcı yanıtları uygulama günlüklerine yazılmaz.

Üretim ortam dosyasında `LOG_LEVEL=info` kullan; önbellek incelemesi için geçici
olarak debug seç. warn, error ve silent da desteklenir. Geçersiz seviye info olur.
Tarayıcı günlükleri ayrı kalır ve varsayılan olarak üretimde kapalıdır; buraya
yüklenmez. Yukarıdaki komutlarla arka uç, web ve Caddy günlüklerini incele.
Ctrl+C yalnızca takibi durdurur. Proxy günlükleri farklı hassas bilgiler
içerebilir; herkese açık paylaşma. Dışarıya açık günlük uç noktası bulunmaz.
