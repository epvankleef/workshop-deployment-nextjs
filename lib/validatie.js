// Controleert een score voordat die in de database komt.
// Gebruikt door de API-route; de regels staan hier op één plek.

export const MIN_MS = 100; // sneller dan 100 ms is menselijk onmogelijk
export const MAX_MS = 2000;
export const MAX_NAAM = 12;

export function valideerScore(invoer) {
  if (!invoer || typeof invoer !== 'object') {
    return { ok: false, fout: 'Geen geldige gegevens ontvangen.' };
  }

  const { naam, ms } = invoer;

  if (typeof naam !== 'string' || naam.trim() === '') {
    return { ok: false, fout: 'Vul een bijnaam in.' };
  }
  const schoneNaam = naam.trim();
  // [...tekst] telt tekens (ook emoji) zoals MySQL dat doet
  if ([...schoneNaam].length > MAX_NAAM) {
    return { ok: false, fout: `Je bijnaam mag maximaal ${MAX_NAAM} tekens zijn.` };
  }

  if (!Number.isInteger(ms) || ms < MIN_MS || ms > MAX_MS) {
    return { ok: false, fout: `De tijd moet tussen ${MIN_MS} en ${MAX_MS} ms liggen.` };
  }

  return { ok: true, naam: schoneNaam, ms };
}
