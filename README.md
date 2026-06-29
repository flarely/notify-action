# Flarely Notify — GitHub Action

Send a real-time notification to **Slack, Discord, Telegram, or Email** when anything important happens in your GitHub workflow — a deploy, a test failure, a release, a cron job completing.

Uses [Flarely](https://getflarely.dev) — one HTTP endpoint for any event notification. [Start free](https://app.getflarely.dev/login) (500 events/month, no credit card) or [self-host](https://github.com/flarely/flarely).

---

## Usage

```yaml
- name: Notify on deploy
  uses: flarely/notify-action@v1
  with:
    api-key: ${{ secrets.FLARELY_API_KEY }}
    title: Deployed ${{ github.ref_name }} to production
    level: info
    source: github-actions
```

---

## Examples

### Notify on successful deploy

```yaml
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy
        run: ./deploy.sh

      - name: Notify Flarely
        if: success()
        uses: flarely/notify-action@v1
        with:
          api-key: ${{ secrets.FLARELY_API_KEY }}
          title: 'Deployed ${{ github.ref_name }} to prod'
          message: 'Commit: ${{ github.sha }}'
          level: info
          source: github-actions
```

### Alert on test failure

```yaml
      - name: Run tests
        run: npm test

      - name: Alert on failure
        if: failure()
        uses: flarely/notify-action@v1
        with:
          api-key: ${{ secrets.FLARELY_API_KEY }}
          title: 'Tests failed on ${{ github.ref_name }}'
          message: '${{ github.workflow }} — ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}'
          level: error
          source: github-actions
```

### Scheduled job monitoring

```yaml
on:
  schedule:
    - cron: '0 2 * * *'  # daily at 2am

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - name: Run backup
        run: ./backup.sh

      - name: Confirm backup completed
        if: success()
        uses: flarely/notify-action@v1
        with:
          api-key: ${{ secrets.FLARELY_API_KEY }}
          title: 'Daily backup completed'
          level: info
          source: backup-cron
          fingerprint: daily-backup-${{ github.run_number }}

      - name: Alert if backup failed
        if: failure()
        uses: flarely/notify-action@v1
        with:
          api-key: ${{ secrets.FLARELY_API_KEY }}
          title: 'Daily backup FAILED'
          level: critical
          source: backup-cron
```

---

## Inputs

| Input | Required | Default | Description |
|---|---|---|---|
| `api-key` | ✅ | — | Your Flarely API key (`sk_live_...`) |
| `title` | ✅ | — | Short notification title |
| `message` | No | — | Optional detail / body text |
| `level` | No | `info` | Severity: `info`, `warn`, `error`, `critical` |
| `source` | No | `github-actions` | Label for the event source |
| `fingerprint` | No | — | Custom dedup key — same fingerprint within the dedup window is suppressed |
| `server` | No | `https://app.getflarely.dev` | Override for self-hosted Flarely instances |

## Outputs

| Output | Description |
|---|---|
| `event-id` | ID of the created Flarely event |

---

## Setup

1. Get a free API key at [app.getflarely.dev](https://app.getflarely.dev/login) — 500 events/month, no credit card
2. Add it as a repository secret: **Settings → Secrets → Actions → New secret** → name it `FLARELY_API_KEY`
3. Add the action to your workflow

For self-hosted Flarely, set the `server` input to your instance URL.

---

## License

MIT
