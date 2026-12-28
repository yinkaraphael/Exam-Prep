import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const apiDir = path.join(root, 'app', 'api');
const backupDir = path.join(root, '.api-pages-backup');
const outDir = path.join(root, 'out');
const nextDir = path.join(root, '.next');

function moveIfExists(from, to) {
  if (fs.existsSync(from)) {
    if (fs.existsSync(to)) {
      fs.rmSync(to, { recursive: true, force: true });
    }
    fs.renameSync(from, to);
    return true;
  }
  return false;
}

const movedApi = moveIfExists(apiDir, backupDir);

try {
  // Ensure stale server-mode output/types don't interfere with static export
  if (fs.existsSync(path.join(nextDir, 'types'))) {
    fs.rmSync(path.join(nextDir, 'types'), { recursive: true, force: true });
  }
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }

  console.log(
    `Building static export for GitHub Pages (basePath: "${process.env.NEXT_PUBLIC_BASE_PATH || ''}")...`
  );
  const localNext = path.join(root, 'node_modules', '.bin', 'next');
  const nextCmd = fs.existsSync(localNext) ? `"${localNext}" build` : 'npx next build';
  execSync(nextCmd, {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production',
      STATIC_EXPORT: 'true',
    },
  });

  // Ensure .nojekyll is always present in the exported folder
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
  console.log('Static export ready in ./out (with .nojekyll).');
} finally {
  if (movedApi) {
    moveIfExists(backupDir, apiDir);
    console.log('Restored app/api route handlers.');
  }
}
