import React, { useState } from 'react';
import { X, Trash2, Save, FileText } from 'lucide-react';

interface NotepadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentNotes: string;
  onSaveNotes: (notes: string) => void;
  questionIndex: number;
}

export const SATNotepadModal: React.FC<NotepadModalProps> = ({
  isOpen,
  onClose,
  currentNotes,
  onSaveNotes,
  questionIndex,
}) => {
  const [text, setText] = useState(currentNotes);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-16 right-6 z-40 w-80 sm:w-96 shadow-2xl rounded-xs border border-slate-300 bg-white overflow-hidden animate-in slide-in-from-bottom-5 duration-150">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#1b2738] text-white select-none">
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold tracking-wide">
            Scratchpad • Question #{questionIndex}
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white p-1 rounded-xs hover:bg-gray-800 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Editor */}
      <div className="p-3 bg-amber-50/40">
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onSaveNotes(e.target.value);
          }}
          placeholder="Draft thoughts, formulas, or notes for this question..."
          rows={7}
          className="w-full text-xs font-mono text-gray-800 bg-transparent border-0 focus:ring-0 resize-none p-1 placeholder-gray-400 focus:outline-hidden"
        />
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 py-2 bg-gray-100 border-t border-gray-200 text-xs">
        <button
          onClick={() => {
            setText('');
            onSaveNotes('');
          }}
          className="text-gray-600 hover:text-red-700 font-medium flex items-center space-x-1 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Notes</span>
        </button>

        <span className="text-[11px] text-gray-500">Auto-saved to session</span>
      </div>
    </div>
  );
};
