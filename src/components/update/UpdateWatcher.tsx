'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';

const CHECK_EVERY_MS = 60_000;
const RELOAD_AFTER_MS = 1500;
/** Baked in at build time (next.config.ts `env`), so it names the deployment this tab runs. */
const MY_VERSION = process.env.APP_VERSION ?? 'dev';

/** Never reload under someone mid-drive, mid-test or mid-payment: wait until they leave the page. */
function isBusyPath(pathname: string): boolean {
  return /^\/simulation\/[^/]+/.test(pathname) || /^\/(tests\/play|pay)(\/|$)/.test(pathname);
}

async function fetchLiveVersion(): Promise<string | null> {
  try {
    const response = await fetch('/api/version', { cache: 'no-store' });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    if (typeof body !== 'object' || body === null || !('version' in body)) return null;
    return typeof body.version === 'string' ? body.version : null;
  } catch {
    return null; // offline or the deploy is switching over: try again next time
  }
}

/**
 * Notices when a new version of the site went live while this tab was open, shows the
 * "Шинэчлэлт хийгдэж байна…" screen and reloads, so nobody keeps running old code.
 */
export function UpdateWatcher() {
  const pathname = usePathname();
  const [hasNewVersion, setHasNewVersion] = useState(false);
  const isUpdating = hasNewVersion && !isBusyPath(pathname);

  useEffect(() => {
    if (MY_VERSION === 'dev' || hasNewVersion) return;
    async function checkVersion() {
      if (document.visibilityState !== 'visible') return;
      const liveVersion = await fetchLiveVersion();
      if (liveVersion && liveVersion !== 'dev' && liveVersion !== MY_VERSION) {
        setHasNewVersion(true);
      }
    }
    const timer = window.setInterval(checkVersion, CHECK_EVERY_MS);
    document.addEventListener('visibilitychange', checkVersion);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', checkVersion);
    };
  }, [hasNewVersion]);

  useEffect(() => {
    if (!isUpdating) return;
    const timer = window.setTimeout(() => window.location.reload(), RELOAD_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [isUpdating]);

  if (!isUpdating) return null;
  return <LoadingScreen message="Шинэчлэлт хийгдэж байна…" />;
}
