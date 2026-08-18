import React, { useState } from 'react';
import { X, Delete } from 'lucide-react';

interface CalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SATCalculatorModal: React.FC<CalculatorModalProps> = ({ isOpen, onClose }) => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [mode, setMode] = useState<'standard' | 'scientific'>('scientific');

  if (!isOpen) return null;

  const handleNumber = (n: string) => {
    if (display === '0' || display === 'Error') {
      setDisplay(n);
    } else {
      setDisplay(display + n);
    }
  };

  const handleOperator = (op: string) => {
    setExpression(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const handleScientific = (func: string) => {
    try {
      const val = parseFloat(display);
      let res = 0;
      if (func === 'sin') res = Math.sin((val * Math.PI) / 180);
      else if (func === 'cos') res = Math.cos((val * Math.PI) / 180);
      else if (func === 'tan') res = Math.tan((val * Math.PI) / 180);
      else if (func === 'sqrt') res = Math.sqrt(val);
      else if (func === 'sq') res = Math.pow(val, 2);
      else if (func === 'log') res = Math.log10(val);
      else if (func === 'ln') res = Math.log(val);
      else if (func === 'inv') res = 1 / val;
      else if (func === 'neg') res = -val;
      else if (func === 'pi') res = Math.PI;
      else if (func === 'e') res = Math.E;

      setDisplay(String(Number(res.toFixed(8))));
    } catch {
      setDisplay('Error');
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setExpression('');
  };

  const handleDelete = () => {
    if (display.length <= 1 || display === 'Error') {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const handleEquals = () => {
    try {
      const full = expression + display;
      const safe = full.replace(/×/g, '*').replace(/÷/g, '/');
      // eslint-disable-next-line no-eval
      const evaluated = Function(`'use strict'; return (${safe})`)();
      setDisplay(String(Number(evaluated.toFixed(8))));
      setExpression('');
    } catch {
      setDisplay('Error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4">
      <div className="bg-[#1e293b] text-white rounded-xs shadow-2xl border border-slate-700 w-80 sm:w-96 pointer-events-auto overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#0f172a] border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold tracking-wide uppercase text-blue-400">PTW Calculator</span>
            <div className="flex bg-slate-800 rounded-xs p-0.5 text-xs">
              <button
                onClick={() => setMode('standard')}
                className={`px-2 py-0.5 rounded-xs transition cursor-pointer ${mode === 'standard' ? 'bg-[#0077c8] text-white font-medium' : 'text-gray-400'}`}
              >
                Basic
              </button>
              <button
                onClick={() => setMode('scientific')}
                className={`px-2 py-0.5 rounded-xs transition cursor-pointer ${mode === 'scientific' ? 'bg-[#0077c8] text-white font-medium' : 'text-gray-400'}`}
              >
                Scientific
              </button>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-xs hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Display Screen */}
        <div className="p-4 bg-[#090d16] text-right">
          <div className="text-xs font-mono text-gray-400 h-5 tracking-wide overflow-hidden">{expression}</div>
          <div className="text-2xl font-mono font-semibold text-white tracking-wider truncate">{display}</div>
        </div>

        {/* Buttons Grid */}
        <div className="p-3 bg-[#1e293b] space-y-2">
          {mode === 'scientific' && (
            <div className="grid grid-cols-5 gap-1.5 text-xs font-mono pb-1 border-b border-slate-800">
              <button onClick={() => handleScientific('sin')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-sky-300 cursor-pointer">sin</button>
              <button onClick={() => handleScientific('cos')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-sky-300 cursor-pointer">cos</button>
              <button onClick={() => handleScientific('tan')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-sky-300 cursor-pointer">tan</button>
              <button onClick={() => handleScientific('log')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-sky-300 cursor-pointer">log</button>
              <button onClick={() => handleScientific('ln')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-sky-300 cursor-pointer">ln</button>
              <button onClick={() => handleScientific('sqrt')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-sky-300 cursor-pointer">√x</button>
              <button onClick={() => handleScientific('sq')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-sky-300 cursor-pointer">x²</button>
              <button onClick={() => handleScientific('inv')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-sky-300 cursor-pointer">1/x</button>
              <button onClick={() => handleScientific('pi')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-amber-300 cursor-pointer">π</button>
              <button onClick={() => handleScientific('e')} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xs text-amber-300 cursor-pointer">e</button>
            </div>
          )}

          {/* Keypad */}
          <div className="grid grid-cols-4 gap-1.5 text-sm font-medium">
            <button onClick={handleClear} className="p-3 bg-red-900/60 hover:bg-red-800 text-red-200 rounded-xs font-semibold cursor-pointer">C</button>
            <button onClick={() => handleScientific('neg')} className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xs text-gray-200 cursor-pointer">±</button>
            <button onClick={handleDelete} className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xs text-gray-200 flex items-center justify-center cursor-pointer">
              <Delete className="w-4 h-4" />
            </button>
            <button onClick={() => handleOperator('÷')} className="p-3 bg-[#0077c8]/80 hover:bg-[#0077c8] rounded-xs text-white font-bold cursor-pointer">÷</button>

            <button onClick={() => handleNumber('7')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">7</button>
            <button onClick={() => handleNumber('8')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">8</button>
            <button onClick={() => handleNumber('9')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">9</button>
            <button onClick={() => handleOperator('×')} className="p-3 bg-[#0077c8]/80 hover:bg-[#0077c8] rounded-xs text-white font-bold cursor-pointer">×</button>

            <button onClick={() => handleNumber('4')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">4</button>
            <button onClick={() => handleNumber('5')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">5</button>
            <button onClick={() => handleNumber('6')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">6</button>
            <button onClick={() => handleOperator('-')} className="p-3 bg-[#0077c8]/80 hover:bg-[#0077c8] rounded-xs text-white font-bold cursor-pointer">-</button>

            <button onClick={() => handleNumber('1')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">1</button>
            <button onClick={() => handleNumber('2')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">2</button>
            <button onClick={() => handleNumber('3')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">3</button>
            <button onClick={() => handleOperator('+')} className="p-3 bg-[#0077c8]/80 hover:bg-[#0077c8] rounded-xs text-white font-bold cursor-pointer">+</button>

            <button onClick={() => handleNumber('0')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono col-span-2 cursor-pointer">0</button>
            <button onClick={() => handleNumber('.')} className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-xs text-white font-mono cursor-pointer">.</button>
            <button onClick={handleEquals} className="p-3 bg-emerald-600 hover:bg-emerald-500 rounded-xs text-white font-bold cursor-pointer">=</button>
          </div>
        </div>
      </div>
    </div>
  );
};
