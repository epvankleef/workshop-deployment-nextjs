'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MAX_MS, MAX_NAAM, MIN_MS } from '../lib/validatie.js';

const MIN_WACHT = 1500;
const MAX_WACHT = 4000;
const NAAM_SLEUTEL = 'reactietijd-naam';

// Fases: klaar → wachten (rood) → nu (groen) → resultaat
//                    └─ te vroeg getikt → teVroeg
export default function Spel() {
  const [fase, setFase] = useState('klaar');
  const [tijd, setTijd] = useState(null);
  const [naam, setNaam] = useState('');
  const [opslaan, setOpslaan] = useState({ status: 'idle', melding: '' });
  const [scores, setScores] = useState(null);
  const [scoresFout, setScoresFout] = useState(false);
  const timerRef = useRef(null);
  const startRef = useRef(0);

  // Bijnaam van vorige keer terugzetten
  useEffect(() => {
    try {
      setNaam(localStorage.getItem(NAAM_SLEUTEL) || '');
    } catch {
      // localStorage niet beschikbaar (bijv. privémodus): dan maar zonder
    }
  }, []);

  // Top 10 ophalen, en elke 3 seconden opnieuw
  const haalScores = useCallback(async () => {
    try {
      const res = await fetch('/api/scores', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setScores(await res.json());
      setScoresFout(false);
    } catch {
      setScoresFout(true); // vorige lijst blijft staan
    }
  }, []);

  useEffect(() => {
    haalScores();
    const id = setInterval(haalScores, 3000);
    return () => clearInterval(id);
  }, [haalScores]);

  // De klok start op het moment dat het vlak groen wordt.
  // useLayoutEffect draait direct bij die wijziging, dus een tik kan er nooit tussen komen.
  useLayoutEffect(() => {
    if (fase === 'nu') startRef.current = performance.now();
  }, [fase]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function start() {
    clearTimeout(timerRef.current);
    setFase('wachten');
    const wacht = MIN_WACHT + Math.random() * (MAX_WACHT - MIN_WACHT);
    timerRef.current = setTimeout(() => setFase('nu'), wacht);
  }

  function tik() {
    if (fase === 'klaar' || fase === 'teVroeg') {
      start();
    } else if (fase === 'wachten') {
      clearTimeout(timerRef.current);
      setFase('teVroeg');
    } else if (fase === 'nu') {
      setTijd(Math.round(performance.now() - startRef.current));
      setOpslaan({ status: 'idle', melding: '' });
      setFase('resultaat');
    }
    // In 'resultaat' doen tikken niets: zo telt een dubbele tik niet als nieuwe ronde.
  }

  function onPointerDown(e) {
    if (e.button !== 0) return; // alleen linkermuisknop / vinger
    tik();
  }

  // Spatiebalk werkt overal op de pagina, behalve als je in een veld typt of een andere knop bedient
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key !== ' ' || e.repeat) return;
      if (e.target.closest?.('input, textarea, button:not(.veld)')) return;
      e.preventDefault();
      tik();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fase]); // tik() hangt alleen af van de fase

  async function slaOp(e) {
    e.preventDefault();
    setOpslaan({ status: 'bezig', melding: '' });
    try {
      localStorage.setItem(NAAM_SLEUTEL, naam.trim());
    } catch {
      // niet erg
    }

    let res;
    try {
      res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ naam, ms: tijd }),
      });
    } catch {
      setOpslaan({ status: 'fout', melding: 'Geen verbinding met de server.' });
      return;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setOpslaan({ status: 'fout', melding: data.fout || 'Opslaan is mislukt.' });
      return;
    }
    setOpslaan({ status: 'klaar', melding: '' });
    haalScores();
  }

  const opslaanbaar = tijd !== null && tijd >= MIN_MS && tijd <= MAX_MS;

  return (
    <div className="spel">
      <div>
        <button
          type="button"
          className="veld"
          data-fase={fase}
          onPointerDown={onPointerDown}
        >
          <VeldTekst fase={fase} tijd={tijd} />
        </button>

        {fase === 'resultaat' && (
          <div className="na-afloop">
            {!opslaanbaar && (
              <p className="uitleg">
                {tijd < MIN_MS
                  ? `Sneller dan ${MIN_MS} ms kan niet: dat was gokken.`
                  : `Langer dan ${MAX_MS / 1000} seconden telt niet mee.`}
              </p>
            )}

            {opslaanbaar && opslaan.status !== 'klaar' && (
              <form className="opslaan" onSubmit={slaOp}>
                <label className="verborgen" htmlFor="naam">
                  Bijnaam
                </label>
                <input
                  id="naam"
                  className="invoer"
                  value={naam}
                  onChange={(e) => setNaam(e.target.value)}
                  placeholder="Je bijnaam"
                  maxLength={MAX_NAAM}
                  autoComplete="nickname"
                  required
                />
                <button className="knop" type="submit" disabled={opslaan.status === 'bezig'}>
                  {opslaan.status === 'bezig' ? 'Opslaan…' : 'Opslaan'}
                </button>
              </form>
            )}

            {opslaan.status === 'klaar' && <p className="uitleg">Opgeslagen!</p>}
            {opslaan.status === 'fout' && (
              <p className="uitleg fout" role="alert">
                {opslaan.melding}
              </p>
            )}

            <button className="knop knop-licht" type="button" onClick={start}>
              Nog een keer
            </button>
          </div>
        )}
      </div>

      <Top10 scores={scores} fout={scoresFout} mijnNaam={naam.trim().toLowerCase()} />
    </div>
  );
}

function oordeel(ms) {
  if (ms < 200) return 'Bliksemsnel!';
  if (ms < 250) return 'Snel!';
  if (ms < 350) return 'Netjes.';
  return 'Wakker worden!';
}

function VeldTekst({ fase, tijd }) {
  switch (fase) {
    case 'wachten':
      return <span className="veld-groot">Wacht…</span>;
    case 'nu':
      return <span className="veld-groot">Tik!</span>;
    case 'teVroeg':
      return (
        <>
          <span className="veld-groot">Te vroeg!</span>
          <span className="veld-klein">Tik om het opnieuw te proberen</span>
        </>
      );
    case 'resultaat':
      return (
        <>
          <span className="veld-groot">
            {tijd}
            <span className="eenheid"> ms</span>
          </span>
          <span className="veld-klein">{oordeel(tijd)}</span>
        </>
      );
    default:
      return (
        <>
          <span className="veld-groot">Tik om te starten</span>
          <span className="veld-klein toetsenbord">of druk op de spatiebalk</span>
        </>
      );
  }
}

function Top10({ scores, fout, mijnNaam }) {
  return (
    <section className="top10" aria-labelledby="top10-kop">
      <h2 id="top10-kop">Top 10</h2>

      {scores === null && !fout && <p className="uitleg">Laden…</p>}
      {scores !== null && scores.length === 0 && (
        <p className="uitleg">Nog geen tijden. Zet jij de eerste neer?</p>
      )}

      {scores !== null && scores.length > 0 && (
        <ol>
          {scores.map((s, i) => (
            <li key={s.naam} className={s.naam.toLowerCase() === mijnNaam ? 'ik' : undefined}>
              <span className="plek">{i + 1}</span>
              <span className="naam">{s.naam}</span>
              <span className="ms">
                {s.ms}
                <small> ms</small>
              </span>
            </li>
          ))}
        </ol>
      )}

      {fout && <p className="uitleg fout">De top 10 kan nu niet worden ververst.</p>}
    </section>
  );
}
