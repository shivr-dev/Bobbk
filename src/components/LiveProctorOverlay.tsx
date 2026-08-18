import React, { useState, useEffect, useRef } from 'react';
import { Shield, Eye, Mic, Lock, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { useI18n } from '../i18n';

interface LiveProctorOverlayProps {
  studentName: string;
  examCode: string;
}

export const LiveProctorOverlay: React.FC<LiveProctorOverlayProps> = ({
  studentName,
  examCode,
}) => {
  const { t, locale } = useI18n();
  const [collapsed, setCollapsed] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let active = true;

    async function startProctorFeed() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 240 }, height: { ideal: 180 }, facingMode: 'user' },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        setHasCamera(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        // Fallback gracefully without camera
        setHasCamera(false);
      }
    }

    startProctorFeed();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <div
      className={`fixed bottom-12 right-4 z-40 bg-[#0f172a]/95 text-white border border-slate-700 rounded-sm shadow-xl transition-all duration-300 select-none overflow-hidden ${
        collapsed ? 'w-48' : 'w-56'
      }`}
    >
      {/* Header / Status Bar */}
      <div
        onClick={() => setCollapsed(!collapsed)}
        className="px-2.5 py-1.5 bg-[#1e293b] flex items-center justify-between border-b border-slate-700 cursor-pointer hover:bg-slate-700/80 transition"
      >
        <div className="flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">
            {t.proctorActiveLabel}
          </span>
        </div>
        <button className="text-slate-400 hover:text-white p-0.5">
          {collapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {!collapsed && (
        <div className="p-2 space-y-2">
          {/* Live Camera View */}
          <div className="relative w-full h-28 bg-slate-950 rounded-xs overflow-hidden border border-slate-800 flex items-center justify-center">
            {hasCamera ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform -scale-x-100"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-2 text-center text-slate-500 space-y-1">
                <Shield className="w-6 h-6 text-sky-400" />
                <span className="text-[9px] font-mono text-slate-400">
                  {locale === 'zh' ? '数字监考体系运行中' : 'AI Proctor Active'}
                </span>
              </div>
            )}

            {/* Target reticle */}
            <div className="absolute inset-0 border border-emerald-400/30 rounded-xs pointer-events-none"></div>

            {/* Live Indicator */}
            <div className="absolute top-1 left-1 bg-black/60 backdrop-blur-xs px-1.5 py-0.5 rounded-xs text-[8px] font-mono text-emerald-400 font-bold flex items-center space-x-1">
              <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping"></span>
              <span>LIVE</span>
            </div>
          </div>

          {/* Real-time Status Badges */}
          <div className="grid grid-cols-2 gap-1 text-[9px] font-mono">
            <div className="bg-slate-900 px-1.5 py-1 rounded-xs border border-slate-800 flex items-center space-x-1 text-slate-300">
              <Eye className="w-2.5 h-2.5 text-sky-400 shrink-0" />
              <span className="truncate">{t.gazeNormal}</span>
            </div>
            <div className="bg-slate-900 px-1.5 py-1 rounded-xs border border-slate-800 flex items-center space-x-1 text-slate-300">
              <Mic className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
              <span className="truncate">{t.audioActive}</span>
            </div>
          </div>

          <div className="bg-slate-900/90 px-2 py-0.5 rounded-xs border border-slate-800 text-[8px] font-mono text-slate-400 flex items-center justify-between">
            <span>{studentName}</span>
            <span className="text-sky-400 font-bold">{examCode}</span>
          </div>
        </div>
      )}
    </div>
  );
};
