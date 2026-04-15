import { spawn } from 'node:child_process';

function buildMysqlUrl(env) {
  const host = env.MYSQL_HOST;
  const port = env.MYSQL_PORT || '3306';
  const database = env.MYSQL_DATABASE;
  const user = env.MYSQL_USER;
  const password = env.MYSQL_PASSWORD;

  if (!host || !database || !user || !password) {
    return null;
  }

  return `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(database)}`;
}

function resolveEnv(baseEnv) {
  const env = { ...baseEnv };

  if (!env.DATABASE_URL) {
    const derivedUrl = buildMysqlUrl(env);
    if (derivedUrl) {
      env.DATABASE_URL = derivedUrl;
    }
  }

  return env;
}

const command = process.argv.slice(2).join(' ').trim();

if (!command) {
  console.error('Usage: node scripts/render-command.mjs "<command>"');
  process.exit(1);
}

const child = spawn(command, {
  env: resolveEnv(process.env),
  shell: true,
  stdio: 'inherit',
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 1);
});
