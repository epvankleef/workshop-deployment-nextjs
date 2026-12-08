import Spel from './Spel.js';
import Statusbalk from './Statusbalk.js';

export default function Home() {
  return (
    <>
      <main className="pagina">
        <header className="kop">
          <h1>Reactietijd-race</h1>
          <p>Wacht tot het vlak groen wordt en tik dan zo snel als je kunt.</p>
        </header>
        <Spel />
      </main>
      <Statusbalk />
    </>
  );
}
