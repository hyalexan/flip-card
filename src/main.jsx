import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const cards = [
  'Claim','Member','Provider','Sponsor','Utilization Management','Claim Estimate','Mass Adjudication','Appeals and Grievance','Call Tracking','QNXT Analytics','Reporting Services','Configuration','User Security','Carriers/Programs','Benefit Plans','Claim Finance Codes','Case Management','Contracts','DOFR','External Claim Editing','Fee Tables','Medical Codes','Medical Policy','Policy Administrator','Rules','A/R Account','A/R Configuration','A/R Payment Application','A/R Payment Entry','Payment Manager','Premium Billing','Claim Reconciliation','Claim Troubleshooter','EDI Manager','Member Troubleshooter','Payment Troubleshooter','PCP Assignment','Process Log Browser','Provider Troubleshooter','Scheduler','Service Transaction'
].map((answer, i) => ({ answer, id: i }));

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function App() {
  const [deck, setDeck] = useState(() => shuffle(cards));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [guess, setGuess] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [result, setResult] = useState(null);
  const card = deck[index];

  const reveal = () => setFlipped(true);
  const nextCard = () => {
    setIndex((current) => (current + 1) % deck.length);
    setFlipped(false); setGuess(''); setAnswered(false); setResult(null);
  };

  const markAnswer = (correct) => {
    if (answered) return;
    setAnswered(true); setResult(correct ? 'correct' : 'missed'); setFlipped(true);
    if (correct) { setScore((n) => n + 1); setStreak((n) => n + 1); }
    else setStreak(0);
  };

  const submitGuess = (event) => {
    event?.preventDefault();
    if (!guess.trim()) { reveal(); return; }
    const given = normalize(guess), answer = normalize(card.answer);
    markAnswer(given === answer || answer.includes(given) || given.includes(answer));
  };

  useEffect(() => {
    const handleKey = (event) => {
      if (event.code === 'Space' && !flipped) { event.preventDefault(); reveal(); }
      if (event.key === 'Enter' && !flipped) submitGuess();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const shuffleDeck = () => {
    setDeck(shuffle(cards)); setIndex(0); setFlipped(false); setGuess('');
    setScore(0); setStreak(0); setAnswered(false); setResult(null);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark" aria-hidden="true"><span /></div><span>Flip Card</span></div>
        <button className="shuffle-button" type="button" onClick={shuffleDeck}><span>↻</span> Shuffle deck</button>
      </header>

      <section className="game-area">
        <div className="progress-row">
          <div><span className="eyebrow">Card {index + 1} of {deck.length}</span><div className="progress-track"><div style={{ width: `${((index + 1) / deck.length) * 100}%` }} /></div></div>
          <div className="stats"><div><strong>{score}</strong><span>Score</span></div><div><strong>{streak}</strong><span>Streak</span></div></div>
        </div>

        <div className="card-wrap">
          <button className={`flip-card ${flipped ? 'is-flipped' : ''}`} type="button" onClick={!flipped ? reveal : undefined} aria-label={flipped ? `Answer: ${card.answer}` : 'Flip card to reveal answer'}>
            <div className="card-inner">
              <div className="card-face card-front">
                <div className="corner corner-top" /><span className="card-kicker">What is this card?</span>
                <div className="question-mark">?</div><span className="card-hint">Name the QNXT module</span>
                <div className="tap-hint"><span>Tap to reveal</span><b>↗</b></div><div className="corner corner-bottom" />
              </div>
              <div className="card-face card-back">
                <div className="answer-label">The answer is</div><h1>{card.answer}</h1><div className="category-pill">QNXT Module</div>
              </div>
            </div>
          </button>
        </div>

        <div className="controls">
          {!flipped ? (
            <form className="guess-form" onSubmit={submitGuess}>
              <label htmlFor="guess">Your guess</label>
              <div className="guess-row"><input id="guess" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Type your answer…" autoComplete="off" /><button type="submit">Check guess</button></div>
              <button className="skip-button" type="button" onClick={reveal}>Reveal answer</button>
            </form>
          ) : (
            <div className={`answer-controls ${result || ''}`}>
              {answered ? <div className="result-message"><span>{result === 'correct' ? '✓' : '—'}</span>{result === 'correct' ? 'You got it!' : 'Nice try'}</div> : <span className="result-message neutral"><span>?</span>Did you guess it?</span>}
              <div className="answer-actions"><button type="button" className="miss-button" onClick={() => markAnswer(false)} disabled={answered}>Miss</button><button type="button" className="got-button" onClick={() => markAnswer(true)} disabled={answered}>I got it</button></div>
              {answered && <button className="next-button" type="button" onClick={nextCard}>Next card <span>→</span></button>}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
