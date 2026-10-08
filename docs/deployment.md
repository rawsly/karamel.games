# Deploying karamel.games to Amazon Lightsail

This runbook targets a standard Ubuntu 24.04 LTS Lightsail instance that already
runs Caddy for other applications. The host Caddy owns ports 80 and 443 and
manages HTTPS. The app's container listens only on `127.0.0.1:18080`, so it is
not directly reachable from the internet and does not interfere with other
sites on the instance.

## 1. Create the Lightsail host

1. Create an Ubuntu 24.04 LTS instance. A plan with at least 2 GB RAM is
   recommended because production images are built on the instance.
2. [Create and attach a static IPv4 address][lightsail-static-ip] to the
   instance.
3. In the instance's Networking tab, [allow TCP 80 and TCP 443][lightsail-firewall] from all IPv4
   addresses. Keep TCP 22 available for SSH; use key-only authentication and
   restrict its source addresses whenever your deployment setup permits it.
4. If IPv6 is enabled, configure its firewall separately for ports 80 and 443.

The GitHub-hosted deployment runner connects over SSH and does not have one
stable source IP. Restricting SSH to a fixed address therefore requires a
self-hosted runner, VPN, or another private connectivity layer.

## 2. Install Docker Engine and Compose

Connect to the instance and follow [Docker's official Ubuntu repository setup][docker-ubuntu].
The resulting package installation should include:

```sh
sudo apt-get update
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo docker run --rm hello-world
sudo docker compose version
```

Do not use Docker's convenience installation script for this production host.

Prepare the release directory:

```sh
sudo install -d -m 755 /opt/karamel.games/releases
```

## 3. Point GoDaddy DNS at Lightsail

In the GoDaddy DNS records for `karamel.games`, [create or edit the A record][godaddy-a-record]:

| Type  | Name  | Value                 |
| ----- | ----- | --------------------- |
| A     | `@`   | Lightsail static IPv4 |
| CNAME | `www` | `@`                   |

Remove conflicting parked A or CNAME records. Do not publish an AAAA record
unless the Lightsail instance is configured and reachable over IPv6. DNS can
take time to propagate; verify both names before deploying:

```sh
dig +short karamel.games A
dig +short www.karamel.games
```

[The host Caddy obtains and renews certificates automatically][caddy-https] after both
hostnames point to the instance and ports 80 and 443 are reachable.

## 4. Create a dedicated deployment key

Create a key pair on your own computer, not on Lightsail and not inside this
repository. The empty passphrase is intentional: a GitHub Actions runner cannot
answer an interactive passphrase prompt. Keep this key dedicated to this one
deployment.

Run these commands in **Windows PowerShell**:

```powershell
ssh -V
New-Item -ItemType Directory -Force "$env:USERPROFILE\.ssh" | Out-Null
ssh-keygen -t ed25519 -C "github-actions-karamel-games" -f "$env:USERPROFILE\.ssh\karamel_games_deploy" -N '""'
```

If the final argument is rejected, omit `-N '""'` and press Enter twice when
asked for a passphrase.

This creates two files:

- `%USERPROFILE%\.ssh\karamel_games_deploy` is the private key. Never copy it to
  the server or commit it.
- `%USERPROFILE%\.ssh\karamel_games_deploy.pub` is the public key. It is safe to
  install on the server.

First connect using the Lightsail browser SSH client or your existing working
key. The default Ubuntu username is normally `ubuntu`. On the server, create
the SSH directory and authorized-keys file with the permissions required by
OpenSSH:

```sh
install -d -m 700 ~/.ssh
touch ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

On your computer, display the public key:

```powershell
Get-Content "$env:USERPROFILE\.ssh\karamel_games_deploy.pub"
```

Copy the complete single line beginning with `ssh-ed25519`. Back on Lightsail,
append it to `~/.ssh/authorized_keys` using an editor such as
`nano ~/.ssh/authorized_keys`. Do not replace existing lines: they may be keys
used by you or other deployments. Confirm ownership and permissions:

```sh
chown -R "$(id -un):$(id -gn)" ~/.ssh
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

Open a second **Windows PowerShell** window and test the new key before closing
the trusted session:

```powershell
ssh -i "$env:USERPROFILE\.ssh\karamel_games_deploy" -o IdentitiesOnly=yes ubuntu@<STATIC_IP>
```

If it fails, inspect `sudo journalctl -u ssh --since "10 minutes ago"` on the
server. Do not disable password or existing-key access until the dedicated key
has successfully connected.

### 4.1 Add this site to the existing host Caddy

The repository's Compose service publishes the app on loopback port `18080`.
Check that another application is not already using it:

```sh
sudo ss -ltnp | grep ':18080'
```

Before the first deployment, add the following site blocks to the existing
`/etc/caddy/Caddyfile`. Keep all blocks for your other applications intact:

```caddyfile
karamel.games {
    reverse_proxy 127.0.0.1:18080
}

www.karamel.games {
    redir https://karamel.games{uri} permanent
}
```

If port `18080` is already used, choose another loopback port, change the
`HTTP_PORT` default in `compose.production.yml`, and use the same port in the
`reverse_proxy` directive. Then validate and reload the existing Caddy
configuration without stopping the other sites:

```sh
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
sudo systemctl status caddy --no-pager
```

Do not run `caddy start` and do not replace the whole Caddyfile. A reload applies
the added site blocks while preserving the other configured applications.

### 4.2 Create the verified known-hosts value

Verify the server host-key fingerprint through an existing trusted Lightsail
connection. On the **Ubuntu VM**, print the ED25519 fingerprint:

```sh
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

In **Windows PowerShell**, replace the example address, collect the public
host-key record, and print its fingerprint:

```powershell
$staticIp = "203.0.113.10"
$scan = ssh-keyscan -T 10 -t ed25519 $staticIp
$keyLine = $scan | Where-Object { $_ -match '^\S+\s+ssh-ed25519\s+' } | Select-Object -First 1
if (-not $keyLine) { throw "No ED25519 host key received from $staticIp on TCP port 22" }

Set-Content -Encoding ascii "$env:TEMP\lightsail_known_hosts" $keyLine
$keyParts = $keyLine -split '\s+'
Set-Content -Encoding ascii "$env:TEMP\lightsail_host_key.pub" "$($keyParts[1]) $($keyParts[2])"
ssh-keygen -lf "$env:TEMP\lightsail_host_key.pub"
Get-Content "$env:TEMP\lightsail_known_hosts"
```

`ssh-keyscan` alone does not authenticate the server; the fingerprint comparison
is what protects against saving an attacker's key. The two SHA256 fingerprints
must match. The separate `.pub` file is used only for fingerprinting; the
`lightsail_known_hosts` line is the value needed by GitHub.

If the command reports that no key was received, confirm that `$staticIp` is the
Lightsail static IPv4 address and that the Lightsail firewall allows inbound TCP 22. Also confirm that SSH is listening by running `sudo systemctl status ssh` in
the Lightsail browser SSH session.

## 5. Configure GitHub

Create a `production` environment in the private repository. Optional required
reviewers provide a useful approval gate. Add these [environment secrets][github-secrets]:

| Secret                  | Value                                                                           |
| ----------------------- | ------------------------------------------------------------------------------- |
| `LIGHTSAIL_HOST`        | Lightsail static IPv4                                                           |
| `LIGHTSAIL_USER`        | SSH user, normally `ubuntu`                                                     |
| `LIGHTSAIL_SSH_KEY`     | Entire contents of `~/.ssh/karamel_games_deploy`, including the BEGIN/END lines |
| `LIGHTSAIL_KNOWN_HOSTS` | Entire verified line from `lightsail_known_hosts`                               |

Never commit the private key. The deployment workflow writes it to the runner's
temporary SSH configuration with mode `0600`.

In **Windows PowerShell**, display the exact values to copy into GitHub:

```powershell
Get-Content -Raw "$env:USERPROFILE\.ssh\karamel_games_deploy"
Get-Content -Raw "$env:TEMP\lightsail_known_hosts"
```

Paste the first output into `LIGHTSAIL_SSH_KEY`, including its BEGIN and END
lines. Paste the second into `LIGHTSAIL_KNOWN_HOSTS`. Do not add quotes. On the
Ubuntu VM, also confirm that automation can use sudo without a password:

```sh
sudo -n true
```

This must exit successfully. The default Lightsail `ubuntu` user normally has
this access.

## 6. Deploy

Every push to `main`, including a merged pull request, automatically starts
**Deploy production**. The workflow requires its reusable CI job to pass before
deploying; failed checks prevent deployment. Feature branches and pull requests
do not deploy. Production runs are serialized without cancelling an active run.
Any configured `production` environment approval rules still apply.

For a manual retry, open **Actions → Deploy production → Run workflow**, select
`main`, and run it. The workflow reruns CI, uploads an immutable release directory, builds the image on
Lightsail, waits for the container health check, updates the `current` symlink,
and verifies `https://karamel.games/healthz`. Re-running the same commit reuses
its completed release directory without overwriting it. If a failed extraction
leaves an incomplete release, the workflow reports its exact path so you can
inspect and remove only that directory before retrying.

From **Windows PowerShell**, verify the public endpoints:

```powershell
curl.exe --fail https://karamel.games/healthz
curl.exe --head https://www.karamel.games
```

The first command must print `ok`; the second must redirect to
`https://karamel.games/`. On the **Ubuntu VM**, run:

```sh
curl --fail http://127.0.0.1:18080/healthz
sudo docker compose --file /opt/karamel.games/current/compose.production.yml ps
sudo docker compose --file /opt/karamel.games/current/compose.production.yml logs --follow web
sudo journalctl -u caddy --since "10 minutes ago" --no-pager
```

Press Ctrl+C to stop following Docker logs; this does not stop the app.

## Troubleshooting

### Football API credentials and server logs

Production reads **API_FOOTBALL_KEY**, not API_KEY or VITE_API_FOOTBALL_KEY.
A missing key or provider HTTP 401/403 produces a football API 503; this does
not establish the cause of a proxy-wide service-unavailable response.

Keep configuration outside immutable releases on the **Ubuntu host**:

```sh
sudo install -d -m 700 /etc/karamel.games
sudo touch /etc/karamel.games/production.env
sudo chmod 600 /etc/karamel.games/production.env
sudo nano /etc/karamel.games/production.env
```

Enter the following, replacing the placeholder privately:

```dotenv
API_FOOTBALL_KEY=your_actual_api_sports_key
LOG_LEVEL=info
```

The deployment workflow uses this file when present. It is read by root via
Compose's `--env-file`; it is not copied into an image or release archive.
If absent, deployments retain their existing environment behavior. A GitHub
secret named API_FOOTBALL_KEY alone is not read by this workflow.

To apply the file to the **current release** without waiting for a deployment:

```sh
cd /opt/karamel.games/current
release_sha=$(basename "$(readlink -f /opt/karamel.games/current)")
sudo env APP_VERSION="$release_sha" docker compose \
  --env-file /etc/karamel.games/production.env \
  --file compose.production.yml \
  up --detach --no-build --force-recreate --wait chat web
```

This briefly recreates backend/web containers and disconnects multiplayer rooms;
the football database volume stays in place. Keep other existing environment
overrides in the same file. Do not print `docker compose config`, container
environment output, or the environment file when collecting diagnostics: these
can expose credentials. Rotation/revocation happens in the provider dashboard;
update this file and recreate services to apply a replacement key.

See [production logging](features/production-logging.md) for request IDs, failure
categories, log retention and inspection commands. The logging code is available
only after its release is deployed; credential configuration works with existing
production Compose as well.

Üretimde anahtar adı **API_FOOTBALL_KEY** olmalıdır. Eksik anahtar veya
sağlayıcının 401/403 yanıtı futbol uç noktasında 503 üretir; tüm sitenin proxy
hatasını açıklaması garanti değildir. Yukarıdaki komutlarla Ubuntu sunucusunda
yalnızca root'un okuyabildiği `/etc/karamel.games/production.env` dosyasını oluştur.
Anahtarı ve `LOG_LEVEL=info` satırını ekle. Yeni dağıtım iş akışı bu dosyayı varsa
okur; mevcut yayına uygulamak için yukarıdaki Compose komutunu kullan.
Konteynerler kısa süreli yeniden oluşturulur ve odalar kopar; veritabanı korunur.
Mevcut diğer ortam ayarlarını da bu dosyada tut. Anahtarı VITE_ değişkenine,
Git deposuna veya paylaşılan tanılama çıktısına koyma. Günlük altyapısı kendi
yayını dağıtıldıktan sonra kullanılabilir; anahtar ayarı mevcut Compose ile çalışır.

- `Permission denied (publickey)`: ensure the `.pub` line is in
  `/home/ubuntu/.ssh/authorized_keys` and the GitHub secret contains the private
  key, not the `.pub` file.
- `Host key verification failed`: recreate and fingerprint the known-hosts value
  before replacing the secret.
- `sudo: a password is required`: the deployment user needs non-interactive sudo.
- `address already in use`: use an unused matching port in Compose and the host
  Caddyfile.
- `502 Bad Gateway`: check loopback health, Compose status, and Docker/Caddy logs.
- Certificate errors: confirm DNS and inbound TCP ports 80 and 443.

## Roll back

List the release directories, select the last known-good commit SHA, and run:

```sh
cd /opt/karamel.games/releases/<PREVIOUS_SHA>
compose_env=()
if sudo test -f /etc/karamel.games/production.env; then
  compose_env=(--env-file /etc/karamel.games/production.env)
fi
sudo env APP_VERSION=<PREVIOUS_SHA> docker compose \
  "${compose_env[@]}" \
  --file compose.production.yml \
  up --detach --no-build --remove-orphans --wait
sudo ln -sfn /opt/karamel.games/releases/<PREVIOUS_SHA> /opt/karamel.games/current
```

The workflow deliberately does not prune old images or release directories so
rollback remains available. Remove old releases manually only after confirming
that a newer deployment is healthy.

[caddy-https]: https://caddyserver.com/docs/automatic-https
[docker-ubuntu]: https://docs.docker.com/engine/install/ubuntu/
[github-secrets]: https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions
[godaddy-a-record]: https://www.godaddy.com/help/add-or-edit-an-a-record-42546
[lightsail-firewall]: https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-firewall-and-port-mappings-in-amazon-lightsail.html
[lightsail-static-ip]: https://docs.aws.amazon.com/lightsail/latest/userguide/lightsail-create-static-ip.html

## Enigma WebSocket relay

The Enigma room needs the `chat` service in `compose.production.yml`, built from the Dockerfile's `chat` target. Caddy proxies `/ws/enigma` to `chat:3001`; no chat port is published on the host. The existing host Caddy HTTPS reverse proxy supports WebSocket upgrades automatically. Browser connections use WSS on HTTPS. The production default `CHAT_ORIGINS=https://karamel.games` rejects other origins; set a comma-separated list when deliberately hosting another hostname. Include matching WSS origins in the Content Security Policy if using a different production domain.

The relay is a new long-running process, limited to 128 MiB and half a CPU in Compose. It has no database, volume or message history. The web service waits for the relay health check. Inspect resource availability before deploying to an existing host. This change does not deploy itself from a feature branch; the established main-branch CI/deployment gate still applies. A restart/deploy disconnects all rooms. Public site `/healthz` checks the static server; relay health is checked separately by Compose and is not implied by a static health response.

Compose enables `CHAT_TRUST_PROXY=1` because only the private Caddy service should reach the relay. Caddy accepts forwarded addresses from private upstream proxies (the existing host Caddy) and forwards the sanitized chain. Do not publish the Node port or enable trusted-proxy mode on a directly accessible server: client-supplied forwarded addresses could defeat the per-address limits. Keep the Docker network restricted to this application's services. Direct Node development defaults to trusting only its socket peer address. Origin checking limits browser use; it is not user authentication.

For a production-shaped local check run `pnpm test:e2e:enigma-production`. It builds both images, binds the isolated test web container to `127.0.0.1:4181`, exercises rooms under the real Caddy policy, then removes that test project's containers/network. Images remain cached. For manual local Compose use set `CHAT_ORIGINS` to the actual local browser origin; keep `SITE_ADDRESS=http://:80`. No host Caddy, production deployment, or existing application's containers are changed by the test.

The test override compose.enigma-test.yml allocates 10.251.7.0/24 explicitly so an exhausted automatic Docker address pool does not require removing unrelated networks. Set ENIGMA_TEST_SUBNET to another unused private subnet if it overlaps your environment. Docker rejects overlapping network allocations.
