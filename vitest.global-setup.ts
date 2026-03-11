import { execSync } from 'node:child_process';

export default function globalSetup() {
  try {
    execSync('docker compose up -d --wait', { stdio: 'inherit' });
  } catch {
    // Fall back to podman-compose (no --wait support)
    execSync('podman compose up -d', { stdio: 'inherit' });
    // Wait for PostgreSQL to be ready
    for (let i = 0; i < 30; i++) {
      try {
        execSync('PGPASSWORD=postgres psql -h localhost -p 54329 -U postgres -c "SELECT 1"', {
          stdio: 'ignore',
        });
        return;
      } catch {
        execSync('sleep 1');
      }
    }
    throw new Error('PostgreSQL did not become ready in time');
  }
}
