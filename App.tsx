
import React, { useState, useEffect, useMemo, useCallback } from 'react';

// TYPES AND ENUMS
enum LevelId {
  BUILD = 'Build a Fraction',
  EQUIVALENT = 'Equivalent Builders',
  COMPARE = 'Fraction Comparison',
  OPERATIONS = 'Fraction Operations',
  LAB = 'Fraction Lab',
  MIXED = 'Mix It Up!',
}

interface Fraction {
  num: number;
  den: number;
}

// --- BACKGROUND COMPONENT ---
const FloatingFractions: React.FC = () => {
  const fractions = useMemo(() => {
    const items = [];
    const denominators = [2, 3, 4, 5, 6, 8, 10];
    const colors = ['text-blue-300', 'text-green-300', 'text-yellow-400', 'text-pink-300', 'text-purple-300'];
    for (let i = 0; i < 30; i++) {
      const den = denominators[Math.floor(Math.random() * denominators.length)];
      const num = Math.floor(Math.random() * (den - 1)) + 1;
      items.push({
        id: i,
        text: `${num}/${den}`,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        fontSize: `${Math.random() * 1.5 + 1}rem`, // 1rem to 2.5rem
        color: colors[Math.floor(Math.random() * colors.length)],
        animationDuration: `${Math.random() * 10 + 15}s`, // 15s to 25s
        animationDelay: `${Math.random() * -25}s`, // Start at different times, negative for immediate start in cycle
      });
    }
    return items;
  }, []);

  return (
    <div className="absolute top-0 left-0 w-full h-full -z-10 pointer-events-none" aria-hidden="true">
      {fractions.map(f => (
        <div
          key={f.id}
          className={`absolute font-black ${f.color}`}
          style={{
            top: f.top,
            left: f.left,
            fontSize: f.fontSize,
            animation: `floatUp ${f.animationDuration} linear ${f.animationDelay} infinite`,
          }}
        >
          {f.text}
        </div>
      ))}
      <style>{`
        @keyframes floatUp {
          0% {
            transform: translateY(0) rotate(-5deg);
            opacity: 0.4;
          }
          100% {
            transform: translateY(-150px) rotate(10deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};


// --- HELPER COMPONENTS (Defined outside main App to prevent re-renders) ---

// Celebration Component for positive reinforcement
const Celebration: React.FC = () => {
  const particles = Array.from({ length: 20 });
  const colors = ['bg-yellow-400', 'bg-green-400', 'bg-blue-400', 'bg-pink-400', 'bg-purple-400'];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((_, i) => {
        const duration = Math.random() * 2 + 1;
        const delay = Math.random() * 0.5;
        const size = Math.floor(Math.random() * 8) + 8;
        return (
          <div
            key={i}
            className={`absolute rounded-full ${colors[i % colors.length]}`}
            style={{
              width: `${size}px`,
              height: `${size}px`,
              left: `${Math.random() * 100}%`,
              top: '-20px',
              animation: `fall ${duration}s linear ${delay}s infinite`,
            }}
          />
        );
      })}
      <style>{`
        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};


// Fraction Visualizer (Pizza Only)
interface FractionShapeProps {
  fraction: Fraction;
  shadedParts: number;
  onPartClick?: (index: number) => void;
  label?: string;
  isInteractive?: boolean;
  shadedIndices?: number[];
  size?: number;
}

const FractionShape: React.FC<FractionShapeProps> = ({
  fraction,
  shadedParts,
  onPartClick,
  label,
  isInteractive = true,
  shadedIndices,
  size = 200,
}) => {
  const { den } = fraction;

  const getSlicePath = (index: number, total: number) => {
    const angle = 360 / total;
    const startAngle = index * angle - 90;
    const endAngle = (index + 1) * angle - 90;
    const largeArcFlag = angle > 180 ? 1 : 0;

    const toRadians = (a: number) => (a * Math.PI) / 180;
    const x1 = 50 + 48 * Math.cos(toRadians(startAngle));
    const y1 = 50 + 48 * Math.sin(toRadians(startAngle));
    const x2 = 50 + 48 * Math.cos(toRadians(endAngle));
    const y2 = 50 + 48 * Math.sin(toRadians(endAngle));

    return `M50,50 L${x1},${y1} A48,48 0 ${largeArcFlag},1 ${x2},${y2} Z`;
  };

  return (
    <div className="flex flex-col items-center p-4">
      <div className="flex flex-col items-center">
        <div className="relative" style={{ width: size, height: size }}>
          <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
            <circle cx="50" cy="50" r="50" className="fill-yellow-200" />
            {Array.from({ length: den }).map((_, i) => (
              <path
                key={i}
                d={getSlicePath(i, den)}
                className={`${
                  (shadedIndices ? shadedIndices.includes(i) : i < shadedParts) ? 'fill-red-500' : 'fill-yellow-300'
                } stroke-yellow-600 stroke-2 ${isInteractive ? 'cursor-pointer hover:opacity-80' : ''}`}
                onClick={() => onPartClick && onPartClick(i)}
              />
            ))}
          </svg>
        </div>
        {label && <div className="text-center mt-2 text-2xl font-bold text-gray-800">{label}</div>}
      </div>
    </div>
  );
};


// Custom Number/Symbol Input Pad
interface InputPadProps {
    onInput: (char: string) => void;
    onBackspace: () => void;
    onSubmit: () => void;
    allowedChars?: string[];
}

const InputPad: React.FC<InputPadProps> = ({ onInput, onBackspace, onSubmit, allowedChars = ['1','2','3','4','5','6','7','8','9','0','/'] }) => {
    const buttons = [...allowedChars];
    
    return (
        <div className="bg-white/50 p-4 rounded-xl shadow-lg w-full max-w-xs">
            <div className="grid grid-cols-3 gap-2">
                {buttons.map(char => (
                    <button key={char} onClick={() => onInput(char)} className="text-2xl font-bold bg-white text-slate-700 h-14 rounded-lg shadow-md hover:bg-slate-100 transition-transform transform active:scale-95">
                        {char}
                    </button>
                ))}
                <button onClick={onBackspace} className="text-2xl font-bold bg-yellow-400 text-white h-14 rounded-lg shadow-md hover:bg-yellow-500 transition-transform transform active:scale-95">
                &#x232B;
                </button>
                 <button onClick={onSubmit} className="col-span-2 text-2xl font-bold bg-green-500 text-white h-14 rounded-lg shadow-md hover:bg-green-600 transition-transform transform active:scale-95">
                    Check
                </button>
            </div>
        </div>
    );
};

// --- LEVEL COMPONENTS ---

const Level1Build: React.FC = () => {
    const fractionPool = useMemo(() => [
        { num: 1, den: 2 },
        { num: 1, den: 3 }, { num: 2, den: 3 },
        { num: 1, den: 4 }, { num: 2, den: 4 }, { num: 3, den: 4 },
        { num: 1, den: 5 }, { num: 2, den: 5 }, { num: 3, den: 5 }, { num: 4, den: 5 },
    ], []);

    const shuffle = useCallback((array: Fraction[]) => {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }, []);

    const [problems, setProblems] = useState(() => shuffle(fractionPool));
    const [problemIndex, setProblemIndex] = useState(0);
    const problem = problems[problemIndex];

    const [shaded, setShaded] = useState<number[]>([]);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<{ msg: string, type: 'info' | 'correct' | 'error' }>({ msg: '', type: 'info' });
    const [isCorrect, setIsCorrect] = useState(false);
    
    useEffect(() => {
        setFeedback({ msg: `Shade ${problem.num} parts of the pizza to show ${problem.num}/${problem.den}.`, type: 'info' });
    }, [problem]);
    
    const generateProblem = useCallback(() => {
        setShaded([]);
        setUserInput('');
        setIsCorrect(false);

        const nextIndex = problemIndex + 1;
        if (nextIndex >= problems.length) {
            setProblems(shuffle(fractionPool));
            setProblemIndex(0);
        } else {
            setProblemIndex(nextIndex);
        }
    }, [problemIndex, problems.length, shuffle, fractionPool]);


    const handlePartClick = (index: number) => {
        if(isCorrect) return;
        setShaded(prev => 
            prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
        );
    };

    const checkAnswer = () => {
        const [inputNum, inputDen] = userInput.split('/').map(Number);
        const correctShading = shaded.length === problem.num;
        const correctInput = inputNum === problem.num && inputDen === problem.den;

        if (correctShading && correctInput) {
            setFeedback({ msg: `🎉 You built ${problem.num}/${problem.den} correctly!`, type: 'correct' });
            setIsCorrect(true);
        } else if (!correctShading) {
            setFeedback({ msg: `Hmm, you shaded ${shaded.length} parts. You need to shade ${problem.num}. Try again!`, type: 'error' });
        } else {
             setFeedback({ msg: `Check your numbers! You typed ${userInput}. The fraction is ${problem.num}/${problem.den}.`, type: 'error' });
        }
    };
    
    return (
        <div className="w-full min-h-[600px] flex flex-col items-center justify-between gap-4 p-12 bg-white rounded-[3rem] shadow-2xl animate-in zoom-in duration-300">
            {isCorrect && <Celebration />}
            
            <div className="w-full text-center space-y-2">
                <h2 className="text-3xl font-black text-slate-800">Mission 1: Builder's Yard</h2>
                <p className="text-2xl text-slate-600">Build the fraction: <span className="font-bold text-sky-600">{problem.num}/{problem.den}</span></p>
            </div>

            <p className={`p-4 text-center rounded-xl text-xl font-bold w-full max-w-3xl shadow-sm ${feedback.type === 'correct' ? 'bg-green-100 text-green-700 border-2 border-green-200' : feedback.type === 'error' ? 'bg-red-100 text-red-700 border-2 border-red-200' : 'bg-sky-100 text-sky-700 border-2 border-sky-200'}`}>{feedback.msg}</p>
            
            <div className="flex flex-col xl:flex-row items-center justify-center gap-12 w-full flex-grow">
                <div className="flex-1 flex justify-center scale-110">
                    <FractionShape 
                        fraction={problem} 
                        shadedParts={shaded.length} 
                        shadedIndices={shaded}
                        onPartClick={(i) => !isCorrect && handlePartClick(i)}
                        size={300}
                    />
                </div>
                
                <div className="flex flex-col items-center gap-6">
                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-sky-400 to-blue-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-200"></div>
                        <div className="relative bg-white p-6 rounded-xl shadow-lg w-full min-w-[200px] h-24 flex items-center justify-center">
                            <span className={`text-5xl font-mono font-bold ${userInput ? 'text-slate-800' : 'text-slate-300'}`}>
                                {userInput || '? / ?'}
                            </span>
                        </div>
                    </div>
                    <InputPad
                        onInput={(char) => !isCorrect && setUserInput(prev => prev + char)}
                        onBackspace={() => !isCorrect && setUserInput(prev => prev.slice(0, -1))}
                        onSubmit={checkAnswer}
                    />
                </div>
            </div>
             {isCorrect && <button onClick={generateProblem} className="mt-8 px-12 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xl font-bold rounded-2xl shadow-xl hover:scale-105 hover:shadow-2xl transition transform">Next Mission ➜</button>}
        </div>
    );
};


const Level2Equivalent: React.FC = () => {
    const [problem, setProblem] = useState<{ f1: Fraction, f2Den: number }>({ f1: { num: 1, den: 2 }, f2Den: 4 });
    const [shadedParts, setShadedParts] = useState<number[]>([]);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<{ msg: string, type: 'info' | 'correct' | 'error' }>({ msg: 'Make an equivalent fraction.', type: 'info' });
    const [isCorrect, setIsCorrect] = useState(false);

    const generateProblem = useCallback(() => {
        const den1 = Math.floor(Math.random() * 3) + 2; // 2, 3, 4
        const num1 = Math.floor(Math.random() * (den1 - 1)) + 1;
        const multiplier = Math.floor(Math.random() * 2) + 2; // 2, 3
        const den2 = den1 * multiplier;
        
        setProblem({ f1: { num: num1, den: den1 }, f2Den: den2 });
        setShadedParts([]);
        setUserInput('');
        setIsCorrect(false);
        setFeedback({ msg: `Make an equivalent fraction to ${num1}/${den1} using ${den2}ths.`, type: 'info' });
    }, []);

    useEffect(() => {
        generateProblem();
    }, [generateProblem]);
        
    const handlePartClick = (index: number) => {
        if (isCorrect) return;
        setShadedParts(prev =>
            prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
        );
    };

    const checkAnswer = () => {
        const correctNum = problem.f1.num * (problem.f2Den / problem.f1.den);
        const [inputNum, inputDen] = userInput.split('/').map(Number);
        
        if (shadedParts.length === correctNum && inputNum === correctNum && inputDen === problem.f2Den) {
            setFeedback({ msg: `Excellent! ${problem.f1.num}/${problem.f1.den} is equal to ${correctNum}/${problem.f2Den}!`, type: 'correct' });
            setIsCorrect(true);
        } else {
            setFeedback({ msg: `Not quite. Try adjusting the shaded parts or your typed fraction.`, type: 'error' });
        }
    };

    return (
        <div className="w-full min-h-[600px] flex flex-col items-center gap-6 p-8 bg-white rounded-3xl shadow-xl">
            {isCorrect && <Celebration />}
            <h2 className="text-2xl font-black text-slate-800">Equivalent Builders</h2>
            
            <p className={`p-4 text-center rounded-lg text-xl font-bold w-full max-w-2xl ${feedback.type === 'correct' ? 'bg-green-200 text-green-800' : feedback.type === 'error' ? 'bg-red-200 text-red-800' : 'bg-blue-200 text-blue-800'}`}>{feedback.msg}</p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-8 w-full flex-grow">
                <div className="flex flex-col items-center">
                    <FractionShape fraction={problem.f1} shadedParts={problem.f1.num} isInteractive={false} label={`${problem.f1.num}/${problem.f1.den}`} />
                </div>
                
                <div className="text-6xl font-black text-slate-400">=</div>
                
                <div className="flex flex-col items-center">
                    <FractionShape 
                      fraction={{ num: shadedParts.length, den: problem.f2Den }} 
                      shadedParts={shadedParts.length} 
                      shadedIndices={shadedParts}
                      onPartClick={handlePartClick} 
                      label={`?/${problem.f2Den}`} />
                </div>
            </div>

             <div className="flex flex-col items-center gap-4 mt-4">
                <div className="bg-slate-50 p-4 rounded-lg shadow-inner w-full max-w-xs h-16 text-3xl text-center font-mono border-2 border-slate-200">{userInput || '? / ?'}</div>
                <InputPad
                    onInput={(char) => !isCorrect && setUserInput(prev => prev + char)}
                    onBackspace={() => !isCorrect && setUserInput(prev => prev.slice(0, -1))}
                    onSubmit={checkAnswer}
                />
            </div>
            {isCorrect && <button onClick={generateProblem} className="mt-4 px-8 py-3 bg-blue-500 text-white font-bold rounded-lg shadow-lg hover:bg-blue-600 transition">Next Question</button>}
        </div>
    );
};

const Level3Compare: React.FC = () => {
    const [fractions, setFractions] = useState<{f1: Fraction, f2: Fraction}>({ f1: {num: 2, den: 3}, f2: {num: 3, den: 4}});
    const [correctAnswer, setCorrectAnswer] = useState('>');
    const [feedback, setFeedback] = useState<{ msg: string, type: 'info' | 'correct' | 'error' }>({ msg: 'Compare the fractions. Which is bigger?', type: 'info' });
    const [isCorrect, setIsCorrect] = useState(false);

    const generateProblem = useCallback(() => {
        const den1 = Math.floor(Math.random() * 5) + 3;
        const num1 = Math.floor(Math.random() * (den1 - 1)) + 1;
        let den2, num2;
        do {
            den2 = Math.floor(Math.random() * 5) + 3;
            num2 = Math.floor(Math.random() * (den2 - 1)) + 1;
        } while (num1 / den1 === num2 / den2);

        setFractions({ f1: { num: num1, den: den1 }, f2: { num: num2, den: den2 } });
        
        const val1 = num1 / den1;
        const val2 = num2 / den2;
        setCorrectAnswer(val1 > val2 ? '>' : val1 < val2 ? '<' : '=');
        
        setIsCorrect(false);
        setFeedback({ msg: 'Compare the fractions using <, >, or =.', type: 'info' });
    }, []);

    useEffect(() => { generateProblem() }, [generateProblem]);

    const checkAnswer = (symbol: string) => {
        if (symbol === correctAnswer) {
            setFeedback({ msg: `That's right! ${fractions.f1.num}/${fractions.f1.den} ${correctAnswer} ${fractions.f2.num}/${fractions.f2.den}`, type: 'correct' });
            setIsCorrect(true);
        } else {
            setFeedback({ msg: 'Not quite, look at the pies again!', type: 'error' });
        }
    };
    
    return (
        <div className="w-full min-h-[500px] flex flex-col items-center gap-6 p-8 bg-white rounded-3xl shadow-xl">
             {isCorrect && <Celebration />}
             <h2 className="text-2xl font-black text-slate-800">Fraction Comparison</h2>

            <p className={`p-4 text-center rounded-lg text-xl font-bold w-full max-w-2xl ${feedback.type === 'correct' ? 'bg-green-200 text-green-800' : feedback.type === 'error' ? 'bg-red-200 text-red-800' : 'bg-blue-200 text-blue-800'}`}>{feedback.msg}</p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-12 w-full flex-grow">
                <FractionShape fraction={fractions.f1} shadedParts={fractions.f1.num} isInteractive={false} label={`${fractions.f1.num}/${fractions.f1.den}`} />
                
                <div className="flex flex-col gap-4">
                    {['<', '>', '='].map(op => (
                        <button key={op} onClick={() => !isCorrect && checkAnswer(op)} className="text-4xl font-black bg-slate-50 text-slate-700 w-20 h-20 rounded-2xl shadow-md border-2 border-slate-200 hover:bg-white hover:scale-105 transition">
                            {op}
                        </button>
                    ))}
                </div>

                <FractionShape fraction={fractions.f2} shadedParts={fractions.f2.num} isInteractive={false} label={`${fractions.f2.num}/${fractions.f2.den}`} />
            </div>
            {isCorrect && <button onClick={generateProblem} className="mt-4 px-8 py-3 bg-blue-500 text-white font-bold rounded-lg shadow-lg hover:bg-blue-600 transition">Next Question</button>}
        </div>
    );
};

const Level4Operations: React.FC = () => {
    const [problem, setProblem] = useState<{ n1: number, n2: number, den: number, op: '+' | '-' }>({ n1: 1, n2: 1, den: 4, op: '+' });
    const [shaded, setShaded] = useState<number[]>([]);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<{ msg: string, type: 'info' | 'correct' | 'error' }>({ msg: 'Solve the operation!', type: 'info' });
    const [isCorrect, setIsCorrect] = useState(false);

    const generateProblem = useCallback(() => {
        const den = Math.floor(Math.random() * 7) + 3; // 3 to 9
        const isAdd = Math.random() > 0.5;
        let n1, n2;
        
        if (isAdd) {
            // Sum <= den
            n1 = Math.floor(Math.random() * (den - 1)) + 1;
            n2 = Math.floor(Math.random() * (den - n1)) + 1;
        } else {
            // n1 >= n2
            n1 = Math.floor(Math.random() * (den - 1)) + 2; // at least 2 to allow subtraction
            n2 = Math.floor(Math.random() * n1) + 1;
        }

        setProblem({ n1, n2, den, op: isAdd ? '+' : '-' });
        setShaded([]);
        setUserInput('');
        setIsCorrect(false);
        setFeedback({ msg: `Perform the ${isAdd ? 'addition' : 'subtraction'} and shade the result!`, type: 'info' });
    }, []);

    useEffect(() => {
        generateProblem();
    }, [generateProblem]);

    const handlePartClick = (index: number) => {
        if(isCorrect) return;
        setShaded(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
    };

    const checkAnswer = () => {
        const expectedNum = problem.op === '+' ? problem.n1 + problem.n2 : problem.n1 - problem.n2;
        const [inNum, inDen] = userInput.split('/').map(Number);
        
        const isShadingCorrect = shaded.length === expectedNum;
        const isInputCorrect = inNum === expectedNum && inDen === problem.den;

        if (isShadingCorrect && isInputCorrect) {
            setFeedback({ msg: `Correct! ${problem.n1}/${problem.den} ${problem.op} ${problem.n2}/${problem.den} = ${expectedNum}/${problem.den}`, type: 'correct' });
            setIsCorrect(true);
        } else if (!isShadingCorrect) {
            setFeedback({ msg: `Check your shading. You shaded ${shaded.length}, but ${problem.n1} ${problem.op} ${problem.n2} is... ?`, type: 'error' });
        } else {
             setFeedback({ msg: `Your visual is correct, but check the written fraction!`, type: 'error' });
        }
    };

    return (
        <div className="w-full flex flex-col items-center gap-6">
            {isCorrect && <Celebration />}
            <p className={`p-4 text-center rounded-lg text-xl font-bold w-full max-w-2xl ${feedback.type === 'correct' ? 'bg-green-200 text-green-800' : feedback.type === 'error' ? 'bg-red-200 text-red-800' : 'bg-blue-200 text-blue-800'}`}>{feedback.msg}</p>
            
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 w-full">
                {/* Operand 1 */}
                <div className="scale-75 sm:scale-100">
                    <FractionShape fraction={{num: problem.n1, den: problem.den}} shadedParts={problem.n1} isInteractive={false} label={`${problem.n1}/${problem.den}`} />
                </div>
                
                {/* Operator */}
                <div className="text-4xl sm:text-6xl font-black text-slate-400">{problem.op}</div>
                
                {/* Operand 2 */}
                <div className="scale-75 sm:scale-100">
                    <FractionShape fraction={{num: problem.n2, den: problem.den}} shadedParts={problem.n2} isInteractive={false} label={`${problem.n2}/${problem.den}`} />
                </div>

                {/* Equals */}
                <div className="text-4xl sm:text-6xl font-black text-slate-400">=</div>

                {/* Result */}
                <div className="scale-75 sm:scale-100 flex flex-col items-center">
                    <div className="p-2 border-4 border-dashed border-sky-300 rounded-xl bg-sky-50 transition hover:bg-sky-100">
                        <FractionShape 
                            fraction={{num: shaded.length, den: problem.den}} 
                            shadedParts={shaded.length} 
                            shadedIndices={shaded}
                            onPartClick={handlePartClick}
                            label={`? / ${problem.den}`}
                        />
                    </div>
                    <span className="text-sm text-sky-600 font-bold mt-2">Your Answer</span>
                </div>
            </div>

            <div className="flex flex-col items-center gap-4">
                 <div className="bg-white p-4 rounded-lg shadow-inner w-full max-w-xs h-16 text-3xl text-center font-mono">{userInput || '? / ?'}</div>
                <InputPad
                    onInput={(char) => !isCorrect && setUserInput(prev => prev + char)}
                    onBackspace={() => !isCorrect && setUserInput(prev => prev.slice(0, -1))}
                    onSubmit={checkAnswer}
                />
            </div>
             {isCorrect && <button onClick={generateProblem} className="mt-4 px-8 py-3 bg-blue-500 text-white font-bold rounded-lg shadow-lg hover:bg-blue-600 transition">Next Question</button>}
        </div>
    );
};

const Level5Lab: React.FC = () => {
    const [mode, setMode] = useState<'build' | 'simulate'>('build');
    const [den, setDen] = useState(4);
    // Removed 'shape' state as only Circle is supported now

    // Build Mode State
    const [shadedIndices, setShadedIndices] = useState<number[]>([0]);

    // Simulate Mode State
    const [simNum1, setSimNum1] = useState(1);
    const [simNum2, setSimNum2] = useState(1);
    const [simOp, setSimOp] = useState<'+' | '-'>('+');

    useEffect(() => {
        // Clear out of bounds indices when denominator changes
        setShadedIndices(prev => prev.filter(i => i < den));
        // Reset simulation numbers to be valid
        if(simNum1 >= den) setSimNum1(den - 1);
        if(simNum2 >= den) setSimNum2(1);
    }, [den, simNum1, simNum2]);

    const handleBuildClick = (index: number) => {
        setShadedIndices(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
    };

    const handleSimNum1Change = (delta: number) => {
        const newVal = simNum1 + delta;
        if(newVal >= 0 && newVal <= den) setSimNum1(newVal);
    };

    const handleSimNum2Change = (delta: number) => {
        const newVal = simNum2 + delta;
        if(newVal >= 0 && newVal <= den) setSimNum2(newVal);
    };

    // Calculate simulation result
    const simResult = simOp === '+' ? simNum1 + simNum2 : simNum1 - simNum2;
    const isValidSim = simResult >= 0 && simResult <= den;

    return (
        <div className="w-full flex flex-col items-center gap-6 min-h-[600px] p-6 max-w-4xl">
            <div className="flex bg-white/50 p-1 rounded-lg">
                <button 
                    onClick={() => setMode('build')}
                    className={`px-6 py-2 rounded-md font-bold transition ${mode === 'build' ? 'bg-white shadow-sm text-sky-600' : 'text-slate-500 hover:bg-white/30'}`}
                >
                    🏗️ Build & Explore
                </button>
                <button 
                    onClick={() => setMode('simulate')}
                    className={`px-6 py-2 rounded-md font-bold transition ${mode === 'simulate' ? 'bg-white shadow-sm text-sky-600' : 'text-slate-500 hover:bg-white/30'}`}
                >
                    🧪 Operations Lab
                </button>
            </div>

            {/* Common Controls */}
            <div className="flex flex-wrap items-center justify-center gap-4 bg-blue-100/50 p-4 rounded-xl w-full max-w-sm">
                <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-bold text-slate-500 uppercase">Denominator</span>
                    <div className="flex items-center gap-2">
                         <button onClick={() => setDen(Math.max(2, den - 1))} className="w-8 h-8 flex items-center justify-center bg-white rounded-full shadow font-bold hover:bg-blue-50">-</button>
                         <span className="text-2xl font-black text-slate-700 w-8 text-center">{den}</span>
                         <button onClick={() => setDen(Math.min(12, den + 1))} className="w-8 h-8 flex items-center justify-center bg-white rounded-full shadow font-bold hover:bg-blue-50">+</button>
                    </div>
                </div>
                {/* Shape selection removed */}
            </div>

            {mode === 'build' ? (
                // BUILD MODE UI
                <div className="flex flex-col items-center animate-in fade-in duration-500 w-full flex-grow justify-center">
                    <div className="text-center mb-4">
                        <p className="text-slate-600">Click the parts to build your own fraction!</p>
                    </div>
                    <div className="bg-white p-12 rounded-[3rem] shadow-xl flex flex-col md:flex-row items-center justify-center gap-12 w-full max-w-3xl min-h-[400px]">
                        <FractionShape 
                            fraction={{num: shadedIndices.length, den}} 
                            shadedParts={shadedIndices.length} 
                            shadedIndices={shadedIndices}
                            onPartClick={handleBuildClick}
                            size={320}
                        />
                        <div className="text-8xl font-black text-slate-700 flex flex-col items-center leading-none">
                            <span>{shadedIndices.length}</span>
                            <span className="w-full h-2 bg-slate-700 my-2 rounded-full"></span>
                            <span>{den}</span>
                        </div>
                    </div>
                </div>
            ) : (
                // SIMULATE MODE UI
                <div className="flex flex-col items-center w-full animate-in fade-in duration-500 flex-grow justify-center">
                     <div className="text-center mb-6">
                        <p className="text-slate-600">Change the numbers and see the math happen.</p>
                    </div>
                    
                    <div className="flex flex-col md:flex-row items-center justify-center gap-4 w-full bg-white p-8 rounded-3xl shadow-lg">
                        {/* Input 1 */}
                        <div className="flex flex-col items-center gap-2">
                            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-full shadow-inner">
                                <button onClick={() => handleSimNum1Change(-1)} className="font-bold text-slate-400 hover:text-slate-600 text-xl">-</button>
                                <span className="font-bold w-16 text-center text-lg">{simNum1} / {den}</span>
                                <button onClick={() => handleSimNum1Change(1)} className="font-bold text-slate-400 hover:text-slate-600 text-xl">+</button>
                            </div>
                            <div className="scale-90">
                                <FractionShape fraction={{num: simNum1, den}} shadedParts={simNum1} isInteractive={false} size={150} />
                            </div>
                        </div>

                        {/* Operator */}
                        <div className="flex flex-col items-center gap-2 z-10">
                            <button 
                                onClick={() => setSimOp(prev => prev === '+' ? '-' : '+')}
                                className="w-12 h-12 rounded-full bg-yellow-400 hover:bg-yellow-300 shadow-lg flex items-center justify-center text-3xl font-black text-white transition-transform active:scale-95"
                            >
                                {simOp}
                            </button>
                        </div>

                        {/* Input 2 */}
                        <div className="flex flex-col items-center gap-2">
                            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-full shadow-inner">
                                <button onClick={() => handleSimNum2Change(-1)} className="font-bold text-slate-400 hover:text-slate-600 text-xl">-</button>
                                <span className="font-bold w-16 text-center text-lg">{simNum2} / {den}</span>
                                <button onClick={() => handleSimNum2Change(1)} className="font-bold text-slate-400 hover:text-slate-600 text-xl">+</button>
                            </div>
                            <div className="scale-90">
                                <FractionShape fraction={{num: simNum2, den}} shadedParts={simNum2} isInteractive={false} size={150} />
                            </div>
                        </div>

                        {/* Equals */}
                        <div className="text-4xl font-black text-slate-300">=</div>

                        {/* Result */}
                        <div className="flex flex-col items-center gap-2">
                            <div className={`text-2xl font-black ${isValidSim ? 'text-slate-700' : 'text-red-400'}`}>
                                {isValidSim ? `${simResult}/${den}` : '?'}
                            </div>
                            <div className="scale-90 relative">
                                <FractionShape fraction={{num: isValidSim ? simResult : 0, den}} shadedParts={isValidSim ? simResult : 0} isInteractive={false} size={150} />
                                {!isValidSim && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-white/90 rounded-full text-red-500 font-bold text-center p-4 text-sm border-2 border-red-100">
                                        Result out of range
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- MAIN APP COMPONENT ---

export default function App() {
  const [level, setLevel] = useState<LevelId>(LevelId.BUILD);

  const levelComponents: Record<LevelId, React.ReactNode> = {
    [LevelId.BUILD]: <Level1Build />,
    [LevelId.EQUIVALENT]: <Level2Equivalent />,
    [LevelId.COMPARE]: <Level3Compare />,
    [LevelId.OPERATIONS]: <Level4Operations />,
    [LevelId.LAB]: <Level5Lab />,
    [LevelId.MIXED]: <div className="text-slate-500">Coming Soon!</div>,
  };
  
  const levelIds = Object.values(LevelId);

  return (
    <div className="relative min-h-screen bg-sky-50 text-slate-800 flex flex-col items-center p-4 selection:bg-yellow-300 overflow-hidden">
      <FloatingFractions />
      <header className="w-full text-center my-4">
        <h1 className="text-4xl sm:text-5xl font-black text-sky-800 tracking-tight">
          Fraction World 🎨
        </h1>
        <p className="text-slate-600">Build, Compare, and Mix!</p>
      </header>
      
      <nav className="flex flex-wrap justify-center gap-2 my-4 p-2 bg-white/60 rounded-full shadow-md max-w-5xl">
        {levelIds.map(levelId => (
          <button 
            key={levelId} 
            onClick={() => setLevel(levelId)}
            className={`px-3 py-1.5 sm:px-5 sm:py-2 text-sm sm:text-base font-bold rounded-full transition-all duration-300 ${level === levelId ? 'bg-yellow-400 text-white shadow-inner' : 'bg-white/0 text-sky-700 hover:bg-yellow-200'}`}
          >
            {levelId}
          </button>
        ))}
      </nav>

      <main className="w-full max-w-6xl flex-grow bg-white/70 rounded-2xl shadow-xl flex items-center justify-center p-4 sm:p-8 my-4">
        {levelComponents[level]}
      </main>

      <footer className="text-center text-slate-500 text-sm p-4">
        Happy Learning!
      </footer>
    </div>
  );
}
