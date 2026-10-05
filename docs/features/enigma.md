# Enigma machine and live rooms

## English

Open `/enigma`. All machine settings are operated on the drawing; there are no settings or message form fields.

- Click the cartridge name (I–V) to cycle rotor types. Choosing an occupied type swaps the cartridges so all three stay distinct.
- Turn the arrows above/below each window to change its starting letter. The small Start label always shows the configured initial letter; the large window shows the rotor after composing the current message.
- Turn each ring collar with −/+. Letters wrap A–Z. The B reflector is fixed.
- Click two free plugboard sockets to connect them. Click a connected socket to remove its cable. Click the selected socket again to cancel selection. Up to ten cables; cable direction and connection order do not change the setup.
- Compose with round keys, Space, Backspace and Clear message. Alternatively focus the machine (Tab or click its background) and type/paste with a physical keyboard. Enter transmits. The paper strip shows the draft and its Enigma ciphertext. Unsupported input is rejected with visible feedback. Each message starts from the configured initial positions.
- Flip **Connect** after setting up. Other people using the same rotor order, rings, starting letters and plugboard join the same room. Settings lock while connecting/connected. Use **Leave room** before changing them. Setup changes clear the draft. Reset restores I/II/III, AAA rings/windows, and no cables.
- **Transmit** sends the ciphertext. Acknowledgement from the relay clears the draft; pending transmission disables composition. Received ciphertext is decrypted in the browser and appears with an anonymous operator identifier. The server-assigned identifier prevents client impersonation of that identifier; it is not verified identity.
- A failed connection keeps the unsent draft and offers explicit Reconnect. It never automatically resends. If a message reached the server but its acknowledgement was lost, manual retransmission may duplicate it. Leave/reload clears local history; a new connection sees only future transmissions.

This is a public educational playground, not private messaging. Anyone with matching or guessed settings can join, and default configurations are particularly easy to guess. Enigma is broken historically; retained word boundaries make this toy weaker. Room fingerprints are rendezvous identifiers, not passwords or proof of possession. No authentication, moderation or end-to-end security claim is provided.

Normalization uppercases text and maps Ç/Ğ/İ/ı/Ö/Ş/Ü to C/G/I/I/O/S/U. Spaces, ASCII punctuation, numbers and line breaks remain unchanged and do not turn the rotors. Original case/diacritics cannot be recovered. Messages are limited to 2,000 characters and must contain at least one letter or digit to transmit. Browser transcripts keep the newest 100 messages. Perspective and overhead views work without WebGL; motion respects reduced-motion settings.

## Türkçe

`/enigma` sayfasını açın. Bütün makine ayarları çizim üzerinden yapılır; ayar veya mesaj form alanı bulunmaz.

- Rotor türünü değiştirmek için kartuş adına (I–V) tıklayın. Seçilen tür başka yerde takılıysa rotorlar yer değiştirir; üçü de farklı kalır.
- Başlangıç harfini değiştirmek için konumun üstündeki/altındaki okları kullanın. Küçük Başlangıç etiketi ilk ayarı, büyük pencere ise yazılan mesajdan sonraki rotor konumunu gösterir.
- Halka ayarlarını −/+ ile çevirin. A–Z döngüseldir. B yansıtıcısı sabittir.
- Fiş Paneli'nde iki boş soketi seçerek kablo bağlayın. Bağlı sokete tıklayarak kabloyu çıkarın. Seçili sokete tekrar tıklayarak seçimi iptal edin. En fazla on kablo; yön ve bağlama sırası ayarı değiştirmez.
- Yuvarlak tuşları, Boşluk, Geri sil ve Mesajı temizle düğmelerini kullanın. Makineye odaklanıp fiziksel klavyeyle yazabilir/yapıştırabilirsiniz. Enter mesajı iletir. Kâğıt şerit mesajı ve şifreli çıktıyı gösterir. Desteklenmeyen karakterler görünür geri bildirimle reddedilir. Her mesaj başlangıç konumlarından işlenir.
- Ayarlar tamamlandığında **Bağlan** anahtarını kullanın. Rotor sırası, halkalar, başlangıç harfleri ve kabloları aynı olan kişiler aynı odaya katılır. Bağlantıda ayarlar kilitlenir; değiştirmek için **Odadan ayrıl** düğmesini kullanın. Ayar değişimi taslağı siler. Sıfırlama I/II/III, AAA ve kablosuz ayarlara döner.
- **İlet**, şifreli metni gönderir. Sunucu onaylayınca taslak temizlenir; onay beklenirken yazma durur. Gelen metin tarayıcıda çözülür ve anonim operatör kimliğiyle görünür. Bu kimlik doğrulanmış bir kişi anlamına gelmez.
- Bağlantı kesilince gönderilmemiş taslak korunur; **Yeniden bağlan** ile tekrar deneyebilirsiniz. Otomatik tekrar gönderim yoktur. İletim sunucuya ulaşıp onay kaybolduysa elle tekrar gönderim aynı mesajı iki kez iletebilir. Ayrılınca/yenileyince geçmiş silinir. Yeni bağlantıda yalnızca sonraki mesajlar görünür.

Bu, herkese açık bir eğitim oyunudur; özel mesajlaşma değildir. Ayarları bilen veya tahmin eden herkes katılabilir. Varsayılan ayarlar kolayca tahmin edilebilir. Enigma kırılabilir; oda parmak izi parola veya yetki kanıtı değildir. Kullanıcı doğrulama, moderasyon ve uçtan uca güvenlik iddiası yoktur.

Metin büyük harfe çevrilir; Ç/Ğ/İ/ı/Ö/Ş/Ü, C/G/I/I/O/S/U olur. Boşluklar, ASCII noktalama, sayılar ve satır sonları korunur; rotorları ilerletmez. İlk harf boyutu ve Türkçe işaretler geri alınamaz. En fazla 2.000 karakter; iletmek için en az bir harf veya sayı gerekir. Tarayıcı son 100 mesajı tutar. Görünümler WebGL gerektirmez ve azaltılmış hareket tercihini destekler.

## Data flow and deployment

The browser hashes a canonical, versioned full configuration with SHA-256 and sends only that fingerprint in a WebSocket join frame to `/ws/enigma`. Raw settings and plaintext are not sent by the client. Frames carry ciphertext, per-message identifiers, anonymous participant identifiers and presence counts. A fingerprint can still be tested against guessed configurations. The relay necessarily sees ciphertext, fingerprints, network addresses and membership while connected. It writes no input/settings/message logs and keeps no history or database. Disconnect removes membership; empty rooms disappear. TLS protects transport when deployed over HTTPS; Enigma itself remains insecure.

`pnpm dev` attaches the relay to Vite's HTTP server (localhost/127.0.0.1 origins on the chosen port). `pnpm preview` also serves rooms. Development servers are local test tools, not public hosting. Production uses one private Node chat service behind Caddy, with `/ws/enigma` reverse proxy and HTTPS/WSS. See [deployment guide](../deployment.md#enigma-websocket-relay). Static-only hosting cannot provide rooms. A server restart disconnects everyone and loses memberships; no catch-up history exists. This first relay supports one process; do not scale multiple independent replicas without a shared room design.

Limits: 32 clients per room, 256 connections total, 16 connections and 60 attempts/minute per client address, 20 frames/10 seconds per connection (including join), 8 KiB frame limit, 2,000-character message limit, 5-second join deadline, 30-second heartbeat, and slow-client disconnect above 64 KiB send backlog. Limits are prototype safeguards, not a public-scale abuse solution.

Verification commands: `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm format:check`, `pnpm test:e2e`, and `pnpm test:e2e:enigma-production` (Docker required). Production tests run an isolated Compose project and remove only its containers/network afterwards. They exercise actual independent browser sockets through production Caddy headers.

Historical wiring: [Enigma Museum](https://enigmamuseum.com/rotwirg.htm), [Codes and Ciphers](https://www.codesandciphers.org.uk/enigma/rotorspec.htm), [double stepping](https://www.cryptomuseum.com/people/hamer/files/double_stepping.pdf). Infrastructure references: [ws](https://github.com/websockets/ws), [Caddy WebSocket reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy).

## Workspace layout / Çalışma alanı

**English:** On desktop, the machine stays on the left and conversation on the right. Each panel scrolls independently, so operating the lower part of the machine never moves the chat off screen. Full screen expands the workspace and hides the site navigation; Exit full screen or Escape returns to the page. Browser fullscreen is used when supported, with a viewport-sized fallback otherwise. Setup, draft and room connection survive layout changes. On narrow screens use Machine / Chat to switch panels; the chat button shows the current message count. Returning to Chat follows the latest message. The How to operate · privacy disclosure holds instructions and the educational-chat warning.

**Türkçe:** Masaüstünde makine solda, sohbet sağda kalır. Paneller ayrı kaydırılır; makinenin alt bölümünü kullanmak sohbeti ekran dışına taşımaz. Tam ekran çalışma alanını büyütür ve site menüsünü gizler. Tam ekrandan çık veya Escape ile sayfaya dönülür. Destekleniyorsa tarayıcının tam ekranı, aksi durumda ekranı kaplayan görünüm kullanılır. Görünüm değişince ayarlar, taslak ve oda bağlantısı korunur. Dar ekranlarda Makine / Sohbet düğmeleriyle geçiş yapın; sohbet düğmesi mesaj sayısını gösterir. Sohbete dönünce son mesaja gidilir. Kullanım · gizlilik bölümünde talimatlar ve eğitim amaçlı sohbet uyarısı bulunur.

Developer note: machine and workspace CSS is imported by the main stylesheet entry. Browser coverage checks actual rendered styling on navigation and reload, alongside chat and layout behavior.

The always-visible What is Enigma? / Enigma nedir? link opens Crypto Museum's illustrated English explanation in a new tab, keeping the current machine and chat session open. It covers rotors, the plugboard, the electrical path and weaknesses: https://www.cryptomuseum.com/crypto/enigma/working.htm

The homepage card includes a decorative vector illustration of the wooden machine, three rotor windows, lampboard, keyboard and plugboard. It scales to narrow screens, stays hidden from screen readers, and keeps the whole card as the Enigma entry link.

The homepage Enigma card includes an Enter room / Odaya gir action, styled like the other cards and sharing the same accessible link to /enigma.
