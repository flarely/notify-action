const core = require('@actions/core');

async function run() {
  const apiKey     = core.getInput('api-key', { required: true });
  const title      = core.getInput('title',   { required: true });
  const message    = core.getInput('message');
  const level      = core.getInput('level')   || 'info';
  const source     = core.getInput('source')  || 'github-actions';
  const fingerprint = core.getInput('fingerprint');
  const server     = core.getInput('server')  || 'https://app.getflarely.dev';

  const body = { title, level, source };
  if (message)     body.message     = message;
  if (fingerprint) body.fingerprint = fingerprint;

  const url = `${server.replace(/\/$/, '')}/v1/ingest`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    core.setFailed(`Flarely request failed [${res.status}]: ${JSON.stringify(data)}`);
    return;
  }

  core.setOutput('event-id', data.id);
  core.info(`Flarely event ${data.status}: ${data.id}`);
}

run().catch(err => core.setFailed(err.message));
