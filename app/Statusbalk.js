'use client';

import { useEffect, useState } from 'react';

// Laat zien welke versie draait, op welke server, en of de database bereikbaar is.
export default function Statusbalk() {
  const [status, setStatus] = useState(null);
  const [onbereikbaar, setOnbereikbaar] = useState(false);

  useEffect(() => {
    async function haalStatus() {
      try {
        const res = await fetch('/api/status', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setStatus(await res.json());
        setOnbereikbaar(false);
      } catch {
        setOnbereikbaar(true);
      }
    }
    haalStatus();
    const id = setInterval(haalStatus, 10000);
    return () => clearInterval(id);
  }, []);

  let dbKlasse = 'db-onbekend';
  let dbTekst = 'database controleren…';
  if (onbereikbaar) {
    dbKlasse = 'db-fout';
    dbTekst = 'server niet bereikbaar';
  } else if (status?.db === 'ok') {
    dbKlasse = 'db-ok';
    dbTekst = 'database verbonden';
  } else if (status?.db === 'fout') {
    dbKlasse = 'db-fout';
    dbTekst = `database niet bereikbaar (${status.melding})`;
  }

  return (
    <footer className="statusbalk">
      <div className="statusbalk-inhoud">
        <span>
          versie <b>{status?.versie ?? '…'}</b>
        </span>
        <span>
          server <b>{status?.server ?? '…'}</b>
        </span>
        <span>
          node <b>{status?.node ?? '…'}</b>
        </span>
        <span className={dbKlasse} aria-live="polite">
          <i className="bol" aria-hidden="true" />
          {dbTekst}
        </span>
      </div>
    </footer>
  );
}
