import { useRouter } from 'next/router';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

const QUESTION_DURATION = 45; // duration per question in seconds

/**
 * Generate a random arithmetic question and its answer based on the
 * selected training type. The returned object contains a human‑readable
 * question string and the numeric answer. If an unrecognised type is
 * provided, the function defaults to multiplication.
 *
 * @param {string} type The training category (e.g. multiplication, addition‑subtraction)
 * @returns {{ question: string, answer: number }}
 */
function generateQuestion(type) {
  // Helper to generate a random integer inclusive of min and max
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  switch (type) {
    case 'addition-subtraction': {
      let a = randInt(0, 90);
      let b = randInt(0, 90);
      const isAddition = Math.random() < 0.5;
      // For subtraction ensure non‑negative result by swapping if necessary
      if (!isAddition && b > a) {
        [a, b] = [b, a];
      }
      const op = isAddition ? '+' : '-';
      const answer = isAddition ? a + b : a - b;
      return { question: `${a} ${op} ${b}`, answer };
    }
    case 'exponent': {
      const base = randInt(2, 9);
      // Exponents up to 3 keep results manageable
      const exponent = randInt(2, 3);
      const answer = Math.pow(base, exponent);
      return { question: `${base}^${exponent}`, answer };
    }
    case 'root': {
      // Choose a perfect square by squaring a random base
      const base = randInt(2, 10);
      const number = base * base;
      return { question: `√${number}`, answer: base };
    }
    case 'multiplication':
    default: {
      const a = randInt(1, 10);
      const b = randInt(1, 10);
      return { question: `${a} × ${b}`, answer: a * b };
    }
  }
}

/**
 * Training page component
 *
 * Displays arithmetic questions one at a time with a countdown timer. Users
 * can input answers and proceed to the next question either by submitting
 * the form or letting the timer expire. A progress bar visualizes the
 * remaining time for each question. Clicking the Stop button exits the
 * session and returns to the home page.
 */
export default function Training() {
  const router = useRouter();
  const { type } = router.query;

  const [questionData, setQuestionData] = useState({ question: '', answer: null });
  const [userAnswer, setUserAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(QUESTION_DURATION);
  const [sessionActive, setSessionActive] = useState(true);

  // Keep track of whether the previous answer was correct, incorrect, or null (no previous answer)
  const [lastResult, setLastResult] = useState(null);

  // Store the correct answer of the previous question for feedback
  const [lastAnswer, setLastAnswer] = useState(null);

  // Initialize a new question whenever the type changes or a new question is requested
  const startNewQuestion = useCallback(() => {
    if (!type) return;
    const nextQ = generateQuestion(type);
    setQuestionData(nextQ);
    setUserAnswer('');
    setTimeLeft(QUESTION_DURATION);
  }, [type]);

  // When the route parameter is available, start the first question
  useEffect(() => {
    if (type) {
      startNewQuestion();
    }
  }, [type, startNewQuestion]);

  // Countdown timer effect
  useEffect(() => {
    if (!sessionActive) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // When time runs out, treat as if the answer was submitted
          // Call the returned handler immediately with no event
          handleSubmit(true)();
          return QUESTION_DURATION;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [sessionActive, questionData]);

  /**
   * Handle answer submission
   *
   * Evaluates the user’s answer. For simplicity we move to the next
   * question regardless of correctness; extending this function to track
   * scores or provide feedback would be straightforward. The timer is
   * reset with every new question.
   */
  /**
   * Handle answer submission
   *
   * @param {boolean} timedOut Indicates whether the submission was triggered by the timer expiring
   */
  function handleSubmit(timedOut = false) {
    return (e) => {
      // If called by event handler, e will be the event; when called by timer we pass a boolean and no event
      if (e && typeof timedOut !== 'boolean') {
        // In this case timedOut is actually the event and e is the boolean – swap them
        const ev = timedOut;
        timedOut = false;
        e = ev;
      }
      if (e && e.preventDefault) e.preventDefault();
      // Determine correctness
      let isCorrect = false;
      if (!timedOut) {
        // Compare numeric values; parseFloat returns NaN for invalid entries
        const userVal = parseFloat(userAnswer);
        if (!isNaN(userVal) && Math.abs(userVal - questionData.answer) < 1e-9) {
          isCorrect = true;
        }
      }
      setLastResult(timedOut ? 'timeout' : isCorrect ? 'correct' : 'incorrect');
      // Preserve the current correct answer for feedback before generating a new question
      setLastAnswer(questionData.answer);
      startNewQuestion();
    };
  }

  // Automatically clear the result message after a brief delay
  useEffect(() => {
    if (lastResult === null) return;
    const timeout = setTimeout(() => {
      setLastResult(null);
    }, 1200);
    return () => clearTimeout(timeout);
  }, [lastResult]);

  /**
   * Ends the training session and navigates back to the home page. This
   * function clears the timer by setting `sessionActive` to false before
   * triggering the route change.
   */
  function handleStop() {
    setSessionActive(false);
    router.push('/');
  }

  if (!type) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Memuat…</p>
      </div>
    );
  }

  // Progress percentage for the width of the progress bar
  const progressPercent = (timeLeft / QUESTION_DURATION) * 100;

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-4">
      <h2 className="text-2xl font-semibold text-blue-600 mb-4 capitalize">
        {type.replace(/-/g, ' ')}
      </h2>
      {/* Feedback message for the previous answer */}
      {lastResult && (
        <div
          className={`mb-2 text-lg font-medium ${
            lastResult === 'correct' ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {lastResult === 'correct' && 'Benar!'}
          {lastResult === 'incorrect' &&
            `Salah, jawaban yang benar ${lastAnswer !== null ? lastAnswer : ''}`}
          {lastResult === 'timeout' &&
            `Waktu habis! Jawaban yang benar ${lastAnswer !== null ? lastAnswer : ''}`}
        </div>
      )}
      {/* Progress bar */}
      <div className="w-full max-w-md mb-4">
        <div className="h-4 bg-gray-200 rounded-md overflow-hidden">
          <div
            className="h-full bg-green-500 transition-width"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="text-sm text-right mt-1">
          {timeLeft} detik
        </div>
      </div>
      {/* Question display */}
      <div className="w-full max-w-md bg-white p-4 rounded-lg shadow-md flex flex-col items-center">
          <p className="text-xl font-medium mb-4">{questionData.question}</p>
          <form onSubmit={handleSubmit()} className="w-full flex flex-col space-y-3">
            <input
              type="number"
              className="border border-gray-300 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Jawaban Anda"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              autoFocus
            />
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md shadow-md"
            >
              Selanjutnya
            </button>
          </form>
      </div>
      <button
        className="mt-6 text-red-600 hover:text-red-700 underline"
        onClick={handleStop}
      >
        Stop
      </button>
    </div>
  );
}