# Deploying karamel.games to Amazon Lightsail

This runbook targets a standard Ubuntu 24.04 LTS Lightsail instance. The app is
built into a Caddy container, and Docker Compose keeps its HTTPS certificates
and configuration in persistent named volumes.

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

[Caddy obtains and renews certificates automatically][caddy-https] after both
hostnames point to the instance and ports 80 and 443 are reachable.

## 4. Create a dedicated deployment key

Create an ED25519 key outside this repository, add its public key to the
Lightsail user's `~/.ssh/authorized_keys`, and confirm that it can connect. The
default Ubuntu username is normally `ubuntu`.

Verify the server host-key fingerprint through an existing trusted Lightsail
connection before placing its `ssh-keyscan -H <STATIC_IP>` output in GitHub.

## 5. Configure GitHub

Create a `production` environment in the private repository. Optional required
reviewers provide a useful approval gate. Add these [environment secrets][github-secrets]:

| Secret                  | Value                               |
| ----------------------- | ----------------------------------- |
| `LIGHTSAIL_HOST`        | Lightsail static IPv4               |
| `LIGHTSAIL_USER`        | SSH user, normally `ubuntu`         |
| `LIGHTSAIL_SSH_KEY`     | Dedicated private deployment key    |
| `LIGHTSAIL_KNOWN_HOSTS` | Verified hashed SSH host-key record |

Never commit the private key. The deployment workflow writes it to the runner's
temporary SSH configuration with mode `0600`.

## 6. Deploy

Open **Actions → Deploy production → Run workflow** on the `main` branch. The
workflow reruns CI, uploads an immutable release directory, builds the image on
Lightsail, waits for the container health check, updates the `current` symlink,
and verifies `https://karamel.games/healthz`. Re-running the same commit reuses
its completed release directory without overwriting it. If a failed extraction
leaves an incomplete release, the workflow reports its exact path so you can
inspect and remove only that directory before retrying.

Useful production checks:

```sh
curl --fail https://karamel.games/healthz
curl --head https://www.karamel.games
sudo docker compose --file /opt/karamel.games/current/compose.production.yml ps
sudo docker compose --file /opt/karamel.games/current/compose.production.yml logs --follow web
```

## Roll back

List the release directories, select the last known-good commit SHA, and run:

```sh
cd /opt/karamel.games/releases/<PREVIOUS_SHA>
sudo env APP_VERSION=<PREVIOUS_SHA> docker compose \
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
