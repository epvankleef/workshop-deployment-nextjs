import { getPool } from '../../../lib/db.js';
import { valideerScore } from '../../../lib/validatie.js';

// GET /api/scores → top 10, beste tijd per naam
export async function GET() {
  try {
    const [rijen] = await getPool().execute(
      'SELECT naam, MIN(ms) AS ms FROM scores GROUP BY naam ORDER BY ms ASC LIMIT 10'
    );
    return Response.json(rijen);
  } catch (fout) {
    console.error('Top 10 ophalen mislukt:', fout);
    return Response.json({ fout: 'Database niet bereikbaar' }, { status: 500 });
  }
}

// POST /api/scores → nieuwe score opslaan
export async function POST(request) {
  let invoer;
  try {
    invoer = await request.json();
  } catch {
    return Response.json({ fout: 'Geen geldige JSON ontvangen.' }, { status: 400 });
  }

  const score = valideerScore(invoer);
  if (!score.ok) {
    return Response.json({ fout: score.fout }, { status: 400 });
  }

  try {
    await getPool().execute('INSERT INTO scores (naam, ms) VALUES (?, ?)', [score.naam, score.ms]);
    return Response.json({ naam: score.naam, ms: score.ms }, { status: 201 });
  } catch (fout) {
    console.error('Score opslaan mislukt:', fout);
    return Response.json({ fout: 'Database niet bereikbaar' }, { status: 500 });
  }
}
