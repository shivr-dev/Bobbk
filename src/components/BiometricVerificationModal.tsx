import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  Mic,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Scan,
  Activity,
  Lock,
  ArrowRight,
  RefreshCw,
  Eye,
  Volume2,
  Radio,
  Sparkles,
} from 'lucide-react';
import { ExamConfig, UserAuth } from '../types';
import { useI18n } from '../i18n';

interface BiometricVerificationModalProps {
  isOpen: boolean;
  exam: ExamConfig;
  user: UserAuth;
  onVerificationComplete: (proctorToken: string) => void;
  onCancel: () => void;
}

export const BiometricVerificationModal: React.FC<BiometricVerificationModalProps> = ({
  isOpen,
  exam,
  user,
  onVerificationComplete,
  onCancel,
}) => {
  const { t, locale } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [micActive, setMicActive] = useState(false);
  const [faceCentered, setFaceCentered] = useState(false);
  const [pledgeSpoken, setPledgeSpoken] = useState(false);
  const [scanningProgress, setScanningProgress] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedToken, setVerifiedToken] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize Media Stream (Camera + Microphone)
  useEffect(() => {
    if (!isOpen) return;

    let localStream: MediaStream | null = null;

    async function initHardware() {
      try {
        setCameraError(null);
        localStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
          audio: true,
        });

        setStream(localStream);
        setCameraActive(true);
        setMicActive(true);

        if (videoRef.current) {
          videoRef.current.srcObject = localStream;
          videoRef.current.play().catch(() => {});
        }

        // Web Audio API volume analysis
        try {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            const audioCtx = new AudioContextClass();
            audioContextRef.current = audioCtx;
            const source = audioCtx.createMediaStreamSource(localStream);
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const checkAudio = () => {
              analyser.getByteFrequencyData(dataArray);
              let sum = 0;
              for (let i = 0; i < bufferLength; i++) {
                sum += dataArray[i];
              }
              const average = sum / bufferLength;
              const normalized = Math.min(100, Math.round((average / 128) * 100));
              setMicVolume(normalized);

              if (normalized > 12) {
                setPledgeSpoken(true);
              }

              animationFrameRef.current = requestAnimationFrame(checkAudio);
            };

            checkAudio();
          }
        } catch (audioErr) {
          console.warn('Audio analyzer initialization fallback:', audioErr);
        }

        // Auto simulation for facial centering
        setTimeout(() => {
          setFaceCentered(true);
        }, 1200);
      } catch (err: any) {
        console.warn('Camera/Mic permission warning:', err);
        setCameraError(
          locale === 'zh'
            ? '未能获取摄像头/麦克风权限（可能未授权或无摄像头设备）。您可点击无障碍通道继续。'
            : 'Camera or Microphone access unavailable. You may proceed using the hardware waiver.'
        );
        // Default to simulated ready state so user is never blocked
        setFaceCentered(true);
        setPledgeSpoken(true);
      }
    }

    initHardware();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isOpen, locale]);

  // Automated Biometric Verification Scan Sequence
  useEffect(() => {
    if (!isOpen || verifiedToken) return;

    const timer = setInterval(() => {
      setScanningProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          const generated =
            'BOOBK-SEC-' +
            Math.random().toString(36).substring(2, 6).toUpperCase() +
            '-' +
            Math.random().toString(36).substring(2, 6).toUpperCase();
          setVerifiedToken(generated);
          return 100;
        }
        return prev + 25;
      });
    }, 450);

    return () => clearInterval(timer);
  }, [isOpen, verifiedToken]);

  if (!isOpen) return null;

  const handleFinish = () => {
    const finalToken = verifiedToken || 'BOOBK-SEC-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    onVerificationComplete(finalToken);
  };

  const handleWaiverProceed = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    onVerificationComplete('BOOBK-WAIVER-' + Math.random().toString(36).substring(2, 8).toUpperCase());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200 select-none">
      <div className="bg-[#0f172a] text-slate-100 border-2 border-slate-700 rounded-sm max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Solemn Official Security Header */}
        <div className="px-6 py-4 bg-[#1b2738] border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xs bg-[#0077c8] flex items-center justify-center text-white font-black">
              <ShieldCheck className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-bold tracking-tight text-white uppercase">
                  {t.biometricVerificationTitle}
                </h2>
                <span className="px-2 py-0.5 rounded-xs bg-emerald-950 border border-emerald-500 text-[10px] font-mono text-emerald-400 font-semibold uppercase flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>ENCRYPTED PROCTORING</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {t.biometricSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="text-slate-400 hover:text-white text-xs px-2.5 py-1 rounded-xs border border-slate-700 bg-slate-800 transition cursor-pointer"
          >
            {t.cancel}
          </button>
        </div>

        {/* Verification Diagnostic Grid */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {cameraError && (
            <div className="p-3 bg-amber-950/60 border border-amber-600 rounded-xs text-amber-200 text-xs flex items-start justify-between gap-3">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{cameraError}</span>
              </div>
              <button
                onClick={handleWaiverProceed}
                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-xs font-semibold shrink-0 cursor-pointer"
              >
                {t.skipBiometricBtn}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Step 1: Live Facial Alignment & Reticle */}
            <div className="bg-slate-900 border border-slate-800 rounded-xs p-4 space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-200">
                  <Camera className="w-4 h-4 text-sky-400" />
                  <span>{t.cameraCheckTitle}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  {cameraActive ? '640x480 • 30FPS' : 'DEVICE STANDBY'}
                </span>
              </div>

              {/* Video Target Viewport */}
              <div className="relative w-full h-52 bg-slate-950 rounded-xs overflow-hidden border border-slate-700 flex items-center justify-center">
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover mirror transform -scale-x-100"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-2 text-slate-500 text-center p-4">
                    <Scan className="w-10 h-10 text-slate-600 animate-pulse" />
                    <span className="text-[11px]">{t.faceScanning}</span>
                  </div>
                )}

                {/* Biometric Oval Overlay */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div
                    className={`w-36 h-48 rounded-[50%] border-2 transition-all duration-500 ${
                      faceCentered
                        ? 'border-emerald-400/90 shadow-[0_0_15px_rgba(52,211,153,0.3)]'
                        : 'border-sky-400/70 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                    }`}
                  >
                    {/* Crosshairs */}
                    <div className="w-full h-full relative flex items-center justify-center opacity-40">
                      <div className="w-4 h-[1px] bg-emerald-400 absolute"></div>
                      <div className="h-4 w-[1px] bg-emerald-400 absolute"></div>
                    </div>
                  </div>
                </div>

                {/* Status Bar Overlay */}
                <div className="absolute bottom-2 inset-x-2 bg-slate-900/80 backdrop-blur-xs border border-slate-700/80 px-2.5 py-1 rounded-xs flex items-center justify-between text-[10px] font-mono">
                  <span className="text-emerald-400 font-bold flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{t.faceDetected}</span>
                  </span>
                  <span className="text-slate-400">FPS: 30</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                {t.cameraCheckDesc}
              </p>
            </div>

            {/* Step 2: Microphone Acoustic Calibration & Spoken Oath */}
            <div className="bg-slate-900 border border-slate-800 rounded-xs p-4 space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-200">
                  <Mic className="w-4 h-4 text-emerald-400" />
                  <span>{t.micCheckTitle}</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 font-semibold">
                  {micActive ? 'SENSOR ACTIVE' : 'CALIBRATING'}
                </span>
              </div>

              {/* Solemn Pledge Box */}
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xs space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400 flex items-center space-x-1">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{locale === 'zh' ? '请朗读以下考场诚信宣誓誓词：' : 'Recite Integrity Oath Aloud:'}</span>
                </div>
                <p className="text-xs font-medium text-slate-200 italic leading-relaxed bg-slate-900/60 p-2.5 border-l-2 border-sky-500 rounded-xs">
                  "{t.pledgeText}"
                </p>
              </div>

              {/* Real-time Voice Frequency Meter */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>{locale === 'zh' ? '麦克风拾音电平' : 'Acoustic Level'}:</span>
                  <span className={micVolume > 15 ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                    {micVolume}% {micVolume > 15 ? '(Optimal)' : '(Quiet)'}
                  </span>
                </div>
                <div className="w-full bg-slate-950 h-3 rounded-xs overflow-hidden p-0.5 border border-slate-800 flex items-center">
                  <div
                    className="h-full rounded-xs transition-all duration-75 bg-gradient-to-r from-emerald-500 via-sky-400 to-emerald-300"
                    style={{ width: `${Math.max(8, micVolume)}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-2 bg-emerald-950/40 border border-emerald-800/80 rounded-xs flex items-center space-x-2 text-[11px] text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{t.acousticVerified}</span>
              </div>
            </div>
          </div>

          {/* Security Verification Progress & Clearance Token */}
          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                {t.secTokenLabel}
              </div>
              <div className="text-sm font-mono font-black text-sky-300 tracking-wider flex items-center space-x-2">
                <Lock className="w-3.5 h-3.5 text-sky-400" />
                <span>{verifiedToken || 'GENERATING-ENCRYPTED-HASH...'}</span>
              </div>
            </div>

            {/* Scanning Progress Bar */}
            <div className="w-full sm:w-48 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>{locale === 'zh' ? '硬件校验进度' : 'Diagnostic Progress'}</span>
                <span className="text-emerald-400 font-bold">{scanningProgress}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-xs overflow-hidden border border-slate-800">
                <div
                  className="bg-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${scanningProgress}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-6 py-4 bg-[#1b2738] border-t border-slate-700 flex items-center justify-between">
          <button
            type="button"
            onClick={handleWaiverProceed}
            className="text-[11px] text-slate-400 hover:text-slate-200 transition underline cursor-pointer"
          >
            {t.skipBiometricBtn}
          </button>

          <button
            type="button"
            onClick={handleFinish}
            disabled={scanningProgress < 50}
            className={`px-6 py-2.5 text-xs font-bold rounded-xs flex items-center space-x-2 transition cursor-pointer shadow-md ${
              scanningProgress >= 50
                ? 'bg-[#0077c8] hover:bg-[#005fa3] text-white shadow-sky-900/30'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-60'
            }`}
          >
            <span>{t.biometricCompleteBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
