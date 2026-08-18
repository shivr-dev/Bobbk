import React, { useState } from 'react';
import { X, BookOpen, FileText, Layers } from 'lucide-react';
import { MathRenderer } from './MathRenderer';

interface FormulaModalProps {
  isOpen: boolean;
  onClose: () => void;
  referenceContent?: string;
}

export const SATFormulaModal: React.FC<FormulaModalProps> = ({
  isOpen,
  onClose,
  referenceContent,
}) => {
  const [activeTab, setActiveTab] = useState<'standard' | 'custom'>(
    referenceContent && referenceContent.trim().length > 0 ? 'custom' : 'standard'
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white text-gray-900 rounded-xs shadow-2xl border border-slate-300 max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#1b2738] text-white">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-sm sm:text-base tracking-wide">
              Official PTW Reference & Formula Sheet
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-300 hover:text-white p-1 rounded-xs hover:bg-gray-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher if custom reference exists */}
        {referenceContent && referenceContent.trim().length > 0 && (
          <div className="flex border-b border-slate-200 bg-slate-100 px-4 pt-2 text-xs font-semibold text-slate-700">
            <button
              onClick={() => setActiveTab('custom')}
              className={`flex items-center space-x-1.5 px-4 py-2 border-b-2 transition cursor-pointer ${
                activeTab === 'custom'
                  ? 'border-[#0077c8] text-[#0077c8] bg-white rounded-t-xs font-bold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Session Custom Reference Sheet</span>
            </button>
            <button
              onClick={() => setActiveTab('standard')}
              className={`flex items-center space-x-1.5 px-4 py-2 border-b-2 transition cursor-pointer ${
                activeTab === 'standard'
                  ? 'border-[#0077c8] text-[#0077c8] bg-white rounded-t-xs font-bold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Standard PTW Math Formulas</span>
            </button>
          </div>
        )}

        {/* Content Area */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-gray-800 flex-1">
          {activeTab === 'custom' && referenceContent ? (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xs p-3 text-xs text-amber-900 flex items-start space-x-2">
                <span className="font-bold">Exam Proctor Note:</span>
                <span>The following reference material was customized specifically for this examination session by the administrator.</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xs p-4 text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed text-slate-800 select-text">
                <MathRenderer content={referenceContent} />
              </div>
            </div>
          ) : (
            <>
              <div className="bg-blue-50 border border-blue-200 rounded-xs p-3 text-xs text-blue-900 leading-relaxed">
                <strong>Reference Info:</strong> The number of degrees of arc in a circle is <MathRenderer content="$360^\circ$" />. The number of radians of arc in a circle is <MathRenderer content="$2\pi$" />. The sum of the measures in degrees of the angles of a triangle is <MathRenderer content="$180^\circ$" />.
              </div>

              {/* 2D Geometric Formulas */}
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-gray-500 mb-3 border-b pb-1">
                  2D Area & Perimeter Formulas
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-base text-gray-900 mb-1">
                      <MathRenderer content="$A = \pi r^2$" />
                    </div>
                    <div className="font-serif text-sm text-gray-700 mb-1">
                      <MathRenderer content="$C = 2\pi r$" />
                    </div>
                    <div className="text-xs text-gray-500">Circle</div>
                  </div>
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-base text-gray-900 mb-1">
                      <MathRenderer content="$A = lw$" />
                    </div>
                    <div className="font-serif text-sm text-gray-700 mb-1">
                      <MathRenderer content="$P = 2l + 2w$" />
                    </div>
                    <div className="text-xs text-gray-500">Rectangle</div>
                  </div>
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-base text-gray-900 mb-1">
                      <MathRenderer content="$A = \frac{1}{2}bh$" />
                    </div>
                    <div className="font-serif text-sm text-gray-700 mb-1">b = base, h = height</div>
                    <div className="text-xs text-gray-500">Triangle</div>
                  </div>
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-base text-gray-900 mb-1">
                      <MathRenderer content="$c^2 = a^2 + b^2$" />
                    </div>
                    <div className="font-serif text-sm text-gray-700 mb-1">Right triangle</div>
                    <div className="text-xs text-gray-500">Pythagorean</div>
                  </div>
                </div>
              </div>

              {/* Special Right Triangles & Quadratic */}
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-gray-500 mb-3 border-b pb-1">
                  Special Right Triangles & Quadratic Formula
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-sm text-gray-900 mb-1">
                      <MathRenderer content="$30^\circ - 60^\circ - 90^\circ$" />
                    </div>
                    <div className="text-xs text-gray-600">
                      Sides ratio: <MathRenderer content="$x : x\sqrt{3} : 2x$" />
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-sm text-gray-900 mb-1">
                      <MathRenderer content="$45^\circ - 45^\circ - 90^\circ$" />
                    </div>
                    <div className="text-xs text-gray-600">
                      Sides ratio: <MathRenderer content="$s : s : s\sqrt{2}$" />
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-sm text-gray-900 mb-1">Quadratic Formula</div>
                    <div className="text-xs text-gray-700">
                      <MathRenderer content="$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$" />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3D Volume Formulas */}
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-gray-500 mb-3 border-b pb-1">
                  3D Volume Formulas
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-base text-gray-900 mb-1">
                      <MathRenderer content="$V = lwh$" />
                    </div>
                    <div className="text-xs text-gray-500">Rectangular Solid</div>
                  </div>
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-base text-gray-900 mb-1">
                      <MathRenderer content="$V = \pi r^2h$" />
                    </div>
                    <div className="text-xs text-gray-500">Right Cylinder</div>
                  </div>
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-base text-gray-900 mb-1">
                      <MathRenderer content="$V = \frac{4}{3}\pi r^3$" />
                    </div>
                    <div className="text-xs text-gray-500">Sphere</div>
                  </div>
                  <div className="border border-gray-200 rounded-xs p-3 text-center bg-gray-50/50">
                    <div className="font-serif font-bold text-base text-gray-900 mb-1">
                      <MathRenderer content="$V = \frac{1}{3}\pi r^2h$" />
                    </div>
                    <div className="text-xs text-gray-500">Right Cone</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
