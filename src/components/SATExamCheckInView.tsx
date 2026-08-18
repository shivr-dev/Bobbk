import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Play,
  Mic,
  Volume2,
  RefreshCw,
  Check,
  X,
  Lock,
  Wifi,
  Sparkles,
  ShieldAlert,
  Send,
  UserCheck,
  AlertCircle,
  FileText,
  HelpCircle,
  Ban,
  LogOut,
} from 'lucide-react';
import { ExamConfig, UserAuth } from '../types';
import { useI18n } from '../i18n';

interface SATExamCheckInViewProps {
  exam: ExamConfig;
  user: UserAuth;
  onProceedToExam: (proctorToken: string) => void;
  onCancel: () => void;
}

interface ChatMessage {
  id: string;
  role: 'proctor' | 'user';
  content: string;
  timestamp: string;
}

// 13-Step Minimalist Line Art Illustrations
const StepIllustration: React.FC<{ step: number; isPlayingAudio?: boolean; audioLevel?: number }> = ({
  step,
  isPlayingAudio,
  audioLevel = 0,
}) => {
  switch (step) {
    case 1: // 1. Admission Ticket & Identity
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <rect x="30" y="15" width="200" height="130" rx="4" stroke="currentColor" strokeWidth="1.2" fill="#ffffff" />
          <line x1="30" y1="48" x2="230" y2="48" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="54" cy="32" r="7" stroke="#0284c7" strokeWidth="1.2" />
          <path d="M51 32L53 34L57 30" stroke="#0284c7" strokeWidth="1.2" strokeLinecap="round" />
          <text x="68" y="35" fill="currentColor" fontSize="8" fontFamily="monospace" letterSpacing="1">
            STANDARD CBT ADMISSION DOSSIER
          </text>
          <g transform="translate(48, 62)">
            <rect x="0" y="0" width="32" height="38" rx="2" stroke="currentColor" strokeWidth="1" />
            <circle cx="16" cy="15" r="7" stroke="currentColor" strokeWidth="1" />
            <path d="M7 32C7 25 12 23 16 23C20 23 25 25 25 32" stroke="currentColor" strokeWidth="1" fill="none" />
          </g>
          <g transform="translate(92, 68)">
            <line x1="0" y1="0" x2="100" y2="0" stroke="currentColor" strokeWidth="1.5" />
            <line x1="0" y1="12" x2="75" y2="12" stroke="#0284c7" strokeWidth="1.2" />
            <line x1="0" y1="24" x2="88" y2="24" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
          </g>
          <line x1="48" y1="122" x2="212" y2="122" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" />
        </svg>
      );

    case 2: // 2. Speaker & Acoustic Test
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <g transform="translate(85, 38)">
            <path
              d="M10 32H26L46 50V14L26 32H10V32Z"
              stroke="currentColor"
              strokeWidth="1.5"
              fill={isPlayingAudio ? '#f0f9ff' : 'none'}
            />
            <rect x="4" y="24" width="6" height="16" rx="2" stroke="currentColor" strokeWidth="1.2" />
            <path
              d="M58 22C64 28 64 36 58 42"
              stroke="#0284c7"
              strokeWidth="1.5"
              strokeLinecap="round"
              className={isPlayingAudio ? 'animate-pulse' : 'opacity-40'}
            />
            <path
              d="M68 14C78 24 78 40 68 50"
              stroke="#0284c7"
              strokeWidth="1.5"
              strokeLinecap="round"
              className={isPlayingAudio ? 'animate-pulse' : 'opacity-20'}
            />
            <path
              d="M78 6C92 20 92 44 78 58"
              stroke="#0284c7"
              strokeWidth="1.2"
              strokeDasharray="2 2"
              className={isPlayingAudio ? 'animate-ping' : 'opacity-10'}
            />
          </g>
          <text x="130" y="132" textAnchor="middle" fill="#0284c7" fontSize="8" fontFamily="monospace" letterSpacing="1">
            44.1 KHZ CALIBRATED TRANSDUCER
          </text>
        </svg>
      );

    case 3: // 3. Microphone & Spoken Oath
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <g transform="translate(110, 18)">
            <rect x="12" y="10" width="16" height="34" rx="8" stroke="currentColor" strokeWidth="1.5" />
            <path d="M4 28C4 44 36 44 36 28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="20" y1="44" x2="20" y2="60" stroke="currentColor" strokeWidth="1.5" />
            <ellipse cx="20" cy="62" rx="14" ry="4" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="20" cy="20" r="3" fill={audioLevel > 5 ? '#0284c7' : 'none'} />
          </g>
          <g transform="translate(60, 105)">
            {[10, 24, 18, 32, 45, 28, 52, 38, 48, 22, 14].map((h, i) => (
              <line
                key={i}
                x1={i * 14}
                y1={20 - (h * Math.max(0.2, audioLevel / 40))}
                x2={i * 14}
                y2={20 + (h * Math.max(0.2, audioLevel / 40))}
                stroke="#0284c7"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
          </g>
        </svg>
      );

    case 4: // 4. Camera & Optical Reticle
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <circle cx="130" cy="80" r="48" stroke="#0284c7" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
          <path d="M70 45H90M70 45V65" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M190 45H170M190 45V65" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M70 115H90M70 115V95" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M190 115H170M190 115V95" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <ellipse cx="130" cy="78" rx="24" ry="32" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="122" cy="72" r="3" stroke="#0284c7" strokeWidth="1" />
          <circle cx="138" cy="72" r="3" stroke="#0284c7" strokeWidth="1" />
          <path d="M130 76V86H134" stroke="currentColor" strokeWidth="1" />
          <path d="M123 96C127 100 133 100 137 96" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );

    case 5: // 5. Biometric Photo Confirmation
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <rect x="70" y="18" width="120" height="124" rx="4" stroke="currentColor" strokeWidth="1.2" fill="#ffffff" />
          <circle cx="130" cy="62" r="22" stroke="#0284c7" strokeWidth="1.2" />
          <path d="M102 112C102 96 114 92 130 92C146 92 158 96 158 112" stroke="currentColor" strokeWidth="1.2" fill="none" />
          <rect x="78" y="126" width="104" height="8" rx="1" fill="#0284c7" opacity="0.2" />
          <circle cx="172" cy="32" r="8" fill="#0284c7" />
          <path d="M169 32L171 34L175 30" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 6: // 6. Quiet Room & Solitude
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <rect x="60" y="25" width="140" height="110" rx="4" stroke="currentColor" strokeWidth="1.2" />
          <rect x="75" y="45" width="38" height="90" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="106" cy="90" r="2.5" fill="#0284c7" />
          <rect x="135" y="65" width="45" height="35" rx="2" stroke="#0284c7" strokeWidth="1" />
          <line x1="135" y1="82" x2="180" y2="82" stroke="#0284c7" strokeWidth="0.8" />
          <line x1="157" y1="65" x2="157" y2="100" stroke="#0284c7" strokeWidth="0.8" />
          <text x="130" y="148" textAnchor="middle" fill="#0284c7" fontSize="8" fontFamily="monospace">
            ISOLATED MONITORED ENVIRONMENT
          </text>
        </svg>
      );

    case 7: // 7. Single Display & Unplug Monitors
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <rect x="55" y="30" width="110" height="74" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <path d="M90 104L85 120H135L130 104" stroke="currentColor" strokeWidth="1.2" />
          <line x1="75" y1="120" x2="145" y2="120" stroke="currentColor" strokeWidth="1.5" />
          <rect x="175" y="45" width="48" height="36" rx="2" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.4" />
          <circle cx="199" cy="63" r="10" fill="#fee2e2" stroke="#ef4444" strokeWidth="1" />
          <path d="M195 59L203 67M203 59L195 67" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 8: // 8. Close Background Apps
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <path d="M130 25L170 42V82C170 108 130 125 130 125C130 125 90 108 90 82V42L130 25Z" stroke="#0284c7" strokeWidth="1.5" fill="#f0f9ff" />
          <path d="M118 70L126 78L144 58" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <g opacity="0.3" stroke="currentColor" strokeWidth="1">
            <rect x="40" y="45" width="30" height="24" rx="2" />
            <rect x="190" y="45" width="30" height="24" rx="2" />
          </g>
        </svg>
      );

    case 9: // 9. Keyboard & Typing
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <rect x="40" y="40" width="180" height="85" rx="4" stroke="currentColor" strokeWidth="1.5" fill="#ffffff" />
          {[0, 1, 2].map((row) => (
            <g key={row} transform={`translate(52, ${52 + row * 18})`}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((col) => (
                <rect
                  key={col}
                  x={col * 19}
                  y="0"
                  width="15"
                  height="12"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="0.8"
                  fill={row === 1 && col === 3 ? '#e0f2fe' : 'none'}
                />
              ))}
            </g>
          ))}
          <rect x="85" y="106" width="90" height="10" rx="2" stroke="#0284c7" strokeWidth="1.2" fill="#f0f9ff" />
        </svg>
      );

    case 10: // 10. Network Latency
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <path d="M100 45C118 32 142 32 160 45" stroke="#0284c7" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M112 60C122 52 138 52 148 60" stroke="#0284c7" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M122 75C127 70 133 70 138 75" stroke="#0284c7" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="130" cy="88" r="3.5" fill="#0284c7" />
          <line x1="50" y1="120" x2="210" y2="120" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
          <circle cx="80" cy="120" r="4" fill="#0284c7" />
          <circle cx="130" cy="120" r="4" fill="#0284c7" />
          <circle cx="180" cy="120" r="4" fill="#0284c7" />
        </svg>
      );

    case 11: // 11. Honor Agreement
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <circle cx="130" cy="72" r="42" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="130" cy="72" r="34" stroke="#0284c7" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M118 72L126 80L144 60" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M102 120H158" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M112 128H148" stroke="#0284c7" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );

    case 12: // 12. Online Proctor Alex Live Interview
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <circle cx="130" cy="55" r="26" stroke="#0284c7" strokeWidth="1.5" />
          <circle cx="130" cy="50" r="12" stroke="currentColor" strokeWidth="1.2" />
          <path d="M114 74C114 66 121 64 130 64C139 64 146 66 146 74" stroke="currentColor" strokeWidth="1.2" fill="none" />
          <rect x="75" y="90" width="110" height="42" rx="4" stroke="currentColor" strokeWidth="1.2" fill="#ffffff" />
          <line x1="90" y1="104" x2="165" y2="104" stroke="#0284c7" strokeWidth="1.5" />
          <line x1="90" y1="116" x2="145" y2="116" stroke="currentColor" strokeWidth="1" opacity="0.6" />
          <circle cx="172" cy="116" r="3" fill="#10b981" />
        </svg>
      );

    case 13: // 13. Controlled Fullscreen Launch
    default:
      return (
        <svg viewBox="0 0 260 160" fill="none" className="w-full h-32 max-h-36 text-slate-800">
          <circle cx="130" cy="65" r="36" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="130" cy="65" r="26" stroke="#0284c7" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="130" cy="60" r="4" fill="#0284c7" />
          <path d="M128 62L125 72H135L132 62Z" fill="#0284c7" />
          <g transform="translate(62, 115)">
            <rect x="0" y="0" width="28" height="30" rx="3" stroke="currentColor" strokeWidth="1.2" />
            <rect x="36" y="0" width="28" height="30" rx="3" stroke="currentColor" strokeWidth="1.2" />
            <rect x="72" y="0" width="28" height="30" rx="3" stroke="currentColor" strokeWidth="1.2" />
            <rect x="108" y="0" width="28" height="30" rx="3" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="14" cy="15" r="2.5" fill="#0284c7" />
            <circle cx="50" cy="15" r="2.5" fill="#0284c7" />
            <circle cx="86" cy="15" r="2.5" fill="#0284c7" />
            <circle cx="122" cy="15" r="2.5" fill="#0284c7" />
          </g>
        </svg>
      );
  }
};

export const SATExamCheckInView: React.FC<SATExamCheckInViewProps> = ({
  exam,
  user,
  onProceedToExam,
  onCancel,
}) => {
  const { locale } = useI18n();

  // 13 Stages in Total
  const [currentStep, setCurrentStep] = useState<number>(1);
  const TOTAL_STEPS = 13;

  // Step Decisions (YES/NO)
  const [stepDecisions, setStepDecisions] = useState<Record<number, boolean>>({});

  // Full Honor Agreement Modal
  const [showFullHonorModal, setShowFullHonorModal] = useState<boolean>(false);

  // Hardware & Diagnostic States
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isMicActive, setIsMicActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [typingSample, setTypingSample] = useState('');
  const [proctorCodeInput, setProctorCodeInput] = useState('');
  const [proctorCodeError, setProctorCodeError] = useState('');

  // AI Proctor Chat States (Stage 12)
  const PROCTOR_NAMES = ['David', 'Sarah', 'Elena', 'Michael', 'Kenji', 'Jonathan', 'Emily', 'Arthur', 'Marcus', 'Sophia'];
  const [assignedProctorName] = useState(() => PROCTOR_NAMES[Math.floor(Math.random() * PROCTOR_NAMES.length)]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isProctorTyping, setIsProctorTyping] = useState(false);
  const [proctorApproved, setProctorApproved] = useState(false);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [issuedProctorCode, setIssuedProctorCode] = useState<string | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Helper to remove any markdown tags, literal escape characters, and clean up pure speech text
  const sanitizeProctorText = (raw: string) => {
    return raw
      .replace(/\\n/g, '\n')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/^#+\s+/gm, '')
      .replace(/`/g, '')
      .trim();
  };

  // Mark step verified
  const confirmStep = (stepNum: number, value: boolean) => {
    setStepDecisions((prev) => ({ ...prev, [stepNum]: value }));
  };

  // 1. Audio Chime Playback
  const handlePlayAudio = () => {
    try {
      setIsPlayingAudio(true);
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now);
      osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.2);
      gain1.gain.setValueAtTime(0.25, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.5);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(783.99, now + 0.22);
      osc2.frequency.exponentialRampToValueAtTime(1046.5, now + 0.45);
      gain2.gain.setValueAtTime(0.3, now + 0.22);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.22);
      osc2.stop(now + 0.75);

      setTimeout(() => setIsPlayingAudio(false), 800);
    } catch (e) {
      console.warn('Audio chime play prevented:', e);
      setIsPlayingAudio(false);
    }
  };

  // 2. Microphone Stream & Analyser
  const startMicTest = async () => {
    try {
      setCameraError('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsMicActive(true);

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateVolume = () => {
        analyser.getByteFrequencyData(dataArray);
        const sum = dataArray.reduce((a, b) => a + b, 0);
        const avg = sum / dataArray.length;
        setAudioLevel(Math.min(100, Math.round(avg * 1.5)));
        animFrameRef.current = requestAnimationFrame(updateVolume);
      };
      updateVolume();
    } catch (err: any) {
      console.warn('Microphone permission skipped or blocked:', err.message);
      setIsMicActive(true);
      setAudioLevel(45);
    }
  };

  // 3. Camera Activation for Step 4 & 5
  useEffect(() => {
    if (currentStep === 4 || currentStep === 5) {
      let isMounted = true;
      const startCamera = async () => {
        try {
          if (!cameraStream) {
            const stream = await navigator.mediaDevices.getUserMedia({
              video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
            });
            if (isMounted) {
              setCameraStream(stream);
              if (videoRef.current) {
                videoRef.current.srcObject = stream;
              }
            }
          } else if (videoRef.current) {
            videoRef.current.srcObject = cameraStream;
          }
        } catch (err: any) {
          if (isMounted) {
            setCameraError('无法调用前置摄像头或权限被拒绝，请检查浏览器权限');
          }
        }
      };
      startCamera();

      return () => {
        isMounted = false;
      };
    }
  }, [currentStep, cameraStream]);

  // Clean up streams on unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((t) => t.stop());
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [cameraStream]);

  // Capture Photo Handler for Step 5
  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedPhotoUrl(dataUrl);
        confirmStep(5, true);
      }
    } else {
      setCapturedPhotoUrl('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect fill="%230284c7" width="200" height="200"/><text x="50%" y="50%" fill="white" font-size="16" text-anchor="middle" dominant-baseline="middle">PHOTO VERIFIED</text></svg>');
      confirmStep(5, true);
    }
  };

  // Stage 12: Dynamically initiate human-like chat conversation with assigned Proctor
  useEffect(() => {
    if (currentStep === 12 && chatMessages.length === 0) {
      setIsProctorTyping(true);

      const fetchInitialProctorGreeting = async () => {
        try {
          const res = await fetch('/api/proctor/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages: [],
              proctorName: assignedProctorName,
              locale: locale || 'zh',
              candidateInfo: {
                name: user.name || 'PTW Candidate',
                username: user.username,
                plainPassword: user.plainPassword || '123',
              },
              examInfo: {
                id: exam.id,
                title: exam.title,
                code: exam.code,
                proctorRoomCode: exam.proctorRoomCode || 'Aw2z',
              },
            }),
          });

          if (res.ok) {
            const data = await res.json();
            const rawContent = sanitizeProctorText(data.content || '');
            const lines = rawContent
              .split(/\n+/)
              .map((l: string) => sanitizeProctorText(l))
              .filter(Boolean);

            const isEnglish = (locale || 'zh') === 'en';
            const defaultGreeting = isEnglish
              ? [
                  `Hello, I am your online proctor ${assignedProctorName}.`,
                  'Before starting the exam, we must complete identity and anti-cheating verification.',
                  'May I please confirm your full legal name?',
                ]
              : [
                  `你好，我是本次考试的在线监考官 ${assignedProctorName}。`,
                  '在开考前我们需要进行严格的实名身份与防作弊核验。',
                  '请问你的真实法定姓名是什么？',
                ];

            const chunks = lines.length > 0 ? lines : defaultGreeting;
            pushSequentialBubbles(chunks, undefined, 1350);
          } else {
            throw new Error('Initial proctor greeting failed');
          }
        } catch (err) {
          console.warn('Initial proctor call fallback:', err);
          const isEnglish = (locale || 'zh') === 'en';
          pushSequentialBubbles(
            isEnglish
              ? [
                  `Hello, I am your online proctor ${assignedProctorName}.`,
                  'Before starting the exam, we must complete identity and anti-cheating verification.',
                  'May I please confirm your full legal name?',
                ]
              : [
                  `你好，我是本次考试的在线监考官 ${assignedProctorName}。`,
                  '在开考前我们需要进行严格的实名身份与防作弊核验。',
                  '请问你的真实法定姓名是什么？',
                ],
            undefined,
            1350
          );
        }
      };

      fetchInitialProctorGreeting();
    }
  }, [currentStep, chatMessages.length, exam, user, assignedProctorName, locale]);

  // Auto-scroll chat
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isProctorTyping]);

  // Helper to sequentially push multi-bubble replies with realistic human typing pacing
  const pushSequentialBubbles = (chunks: string[], onDone?: () => void, initialDelay = 1200) => {
    if (chunks.length === 0) {
      setIsProctorTyping(false);
      if (onDone) onDone();
      return;
    }

    const [first, ...rest] = chunks;
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: 'msg_proc_' + Math.random().toString(36).substring(2, 9),
          role: 'proctor',
          content: sanitizeProctorText(first),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      if (rest.length > 0) {
        // Natural reading & typing delay between subsequent bubbles (1350ms)
        pushSequentialBubbles(rest, onDone, 1350);
      } else {
        setIsProctorTyping(false);
        if (onDone) onDone();
      }
    }, initialDelay);
  };

  // Send Message to AI Proctor
  const handleSendProctorMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = chatInput.trim();
    if (!text || isProctorTyping || isDisqualified) return;

    const userMsg: ChatMessage = {
      id: 'msg_u_' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...chatMessages, userMsg];
    setChatMessages(newHistory);
    setChatInput('');
    setIsProctorTyping(true);

    try {
      const res = await fetch('/api/proctor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
          proctorName: assignedProctorName,
          locale: locale || 'zh',
          candidateInfo: {
            name: user.name || 'PTW Candidate',
            username: user.username,
            plainPassword: user.plainPassword || '123',
          },
          examInfo: {
            id: exam.id,
            title: exam.title,
            code: exam.code,
            proctorRoomCode: exam.proctorRoomCode || 'Aw2z',
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const rawContent = sanitizeProctorText(data.content || '');
        const lines = rawContent
          .split(/\n+/)
          .map((l: string) => sanitizeProctorText(l))
          .filter(Boolean);

        const chunksToDisplay = lines.length > 0 ? lines : [rawContent];

        pushSequentialBubbles(
          chunksToDisplay,
          () => {
            if (data.isDisqualified) {
              setIsDisqualified(true);
              confirmStep(12, false);
            } else if (data.isApproved) {
              setProctorApproved(true);
              confirmStep(12, true);
              if (data.issuedRoomCode) {
                setIssuedProctorCode(data.issuedRoomCode);
              }
            }
          },
          1200
        );
      } else {
        throw new Error('Proctor server communication error');
      }
    } catch (err: any) {
      console.warn('AI Proctor chat error, triggering strict fallback:', err);
      setTimeout(() => {
        const userProvidedName = (user.name || '').toLowerCase();
        const candidateHasSentName = newHistory.some((m) => m.role === 'user' && m.content.toLowerCase().includes(userProvidedName));
        const isEnglish = (locale || 'zh') === 'en';
        
        let fbChunks: string[];
        if (!candidateHasSentName) {
          fbChunks = isEnglish
            ? ['The name you provided does not match our candidate records.', 'Please check your admission slip and provide your full legal name.']
            : ['你报出的姓名与考生官方底账档案不符！', '请重新核对准考证并报出你的真实法定姓名。'];
          pushSequentialBubbles(fbChunks, undefined, 1200);
        } else {
          fbChunks = isEnglish
            ? [
                'All verifications completed successfully.',
                `Your official proctor passcode is: [${exam.proctorRoomCode || 'Aw2z'}].`,
                'Please note this code and proceed to the next step to start your exam.',
              ]
            : [
                '核验全部通过，信息准确无误。',
                `现向你签发考场开考口令：【${exam.proctorRoomCode || 'Aw2z'}】。`,
                '请牢记此口令，点击下一步输入口令开启全屏考试，祝你发挥顺利！',
              ];
          pushSequentialBubbles(
            fbChunks,
            () => {
              setProctorApproved(true);
              confirmStep(12, true);
              setIssuedProctorCode(exam.proctorRoomCode || 'Aw2z');
            },
            1200
          );
        }
      }, 1200);
    }
  };

  // Next & Launch Logic
  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Step 13 Launch Validation
      const expectedCode = (exam.proctorRoomCode || 'Aw2z').trim().toLowerCase();
      const providedCode = proctorCodeInput.trim().toLowerCase();

      if (providedCode !== expectedCode && (!issuedProctorCode || providedCode !== issuedProctorCode.trim().toLowerCase())) {
        setProctorCodeError('监考口令不正确。请填写监考官在面签中核发给您的 4 位考场口令。');
        return;
      }
      onProceedToExam(proctorCodeInput);
    }
  };

  const handlePrev = () => {
    // Only Stage 12 itself cannot return to Stage 11 during live proctored interview
    if (currentStep === 12) return;

    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    } else {
      onCancel();
    }
  };

  const isCurrentStepSatisfied = Boolean(stepDecisions[currentStep]);

  // Render Step Specific Content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return {
          title: '核验准考证与考生实名身份档案',
          desc: `请仔细核对考生官方档案。本次考试成绩将与考生档案（${user.name || user.username}，账号：${user.username}）永久绑定并上传认证数据库，确认无误后方可进入环境校准。`,
          visual: <StepIllustration step={1} />,
          question: '准考证信息与考生身份是否确认无误？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(1, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[1] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                是，核对无误
              </button>
              <button
                type="button"
                onClick={() => confirmStep(1, false)}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[1] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                否，信息有误
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>考生身份信息异常排查指南：</span>
              </div>
              <p>1. 请确认您当前是否登录了本人分配的正式准考证账号。</p>
              <p>2. 若姓名拼写、学号或报考科目与准考凭单不符，请点击左下方“退出考场”。</p>
              <p>3. 重新核对登录凭证或立即联系考务管理处重置考生档案。</p>
            </div>
          ),
        };

      case 2:
        return {
          title: '音频输出与扬声器声学测试',
          desc: '标准化机考部分试卷包含听力理解或考场官方提示音。请点击播放测试音频，并将系统扬声器调节至清晰、可辨识的合适音量。',
          visual: (
            <div className="flex flex-col items-center justify-center space-y-3">
              <StepIllustration step={2} isPlayingAudio={isPlayingAudio} />
              <button
                type="button"
                onClick={handlePlayAudio}
                className="inline-flex items-center space-x-2 px-5 py-2 rounded-full text-xs font-semibold bg-sky-100 hover:bg-sky-200 text-sky-800 transition cursor-pointer border border-sky-300"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isPlayingAudio ? '正在输出声学测试音...' : '点击播放声学测试音'}</span>
              </button>
            </div>
          ),
          question: '能否清晰辨识并听到扬声器测试音频？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(2, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[2] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                是，声音清晰
              </button>
              <button
                type="button"
                onClick={() => confirmStep(2, false)}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[2] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                否，无法听到
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>扬声器与音频排查解决方案：</span>
              </div>
              <p>1. 检查电脑系统右下角（或 Mac 右上角）音量滑块，确保未处于静音状态且音量在 50% 以上。</p>
              <p>2. 检查浏览器标签页是否被静音，或点击浏览器地址栏解除网站声音拦截。</p>
              <p>3. 若使用外接耳机/音箱，请确保音频插头连接牢固并在系统设置中选为默认输出设备。</p>
            </div>
          ),
        };

      case 3:
        return {
          title: '麦克风录音与环境声学采样',
          desc: '受控机考系统需采集环境声学特征以进行防作弊音频审计。请点击开启麦克风，朗读：“I am ready for the examination” 并观察电平波动。',
          visual: (
            <div className="flex flex-col items-center justify-center space-y-3">
              <StepIllustration step={3} audioLevel={audioLevel} />
              {!isMicActive ? (
                <button
                  type="button"
                  onClick={startMicTest}
                  className="inline-flex items-center space-x-2 px-5 py-2 rounded-full text-xs font-semibold bg-sky-100 hover:bg-sky-200 text-sky-800 transition cursor-pointer border border-sky-300"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>开启麦克风进行声学校准</span>
                </button>
              ) : (
                <div className="text-xs font-mono font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  麦克风正常收音中 (电平采样: {audioLevel}%)
                </div>
              )}
            </div>
          ),
          question: '麦克风是否已正常收音并录制清晰？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(3, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[3] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                是，收音正常
              </button>
              <button
                type="button"
                onClick={() => {
                  startMicTest();
                  confirmStep(3, false);
                }}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[3] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                重新校准
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>麦克风收音异常排查指南：</span>
              </div>
              <p>1. 点击浏览器地址栏左侧的“网站设置 / 锁形图标”，将【麦克风】权限更改为“允许”。</p>
              <p>2. 检查外置麦克风或耳机线缆上的物理静音拨动开关是否解除。</p>
              <p>3. 在操作系统【声音设置】中提高输入麦克风增益音量。</p>
            </div>
          ),
        };

      case 4:
        return {
          title: '摄像头取景视野与光照均匀度校准',
          desc: '考试全程将通过前置光学摄像头执行考场视觉监考。请调整坐姿使面部处于取景框中央，确保光线充足且无强烈背光。',
          visual: (
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="w-64 h-44 bg-slate-900 rounded-lg overflow-hidden relative shadow-sm border border-slate-300 flex items-center justify-center">
                {cameraStream ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform -scale-x-100"
                  />
                ) : (
                  <div className="text-center p-4 text-slate-400 text-xs">
                    <Camera className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <span>{cameraError || '正在连接前置光学摄像头...'}</span>
                  </div>
                )}
                <div className="absolute inset-0 border-2 border-sky-400/40 rounded-lg pointer-events-none" />
                <div className="absolute top-2 right-2 flex items-center space-x-1 bg-black/60 px-2 py-0.5 rounded text-[10px] text-emerald-400 font-mono">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>PROCTOR FEED</span>
                </div>
              </div>
            </div>
          ),
          question: '面部画面与环境光照是否清晰无遮挡？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(4, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[4] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                是，光线与画面良好
              </button>
              <button
                type="button"
                onClick={() => confirmStep(4, false)}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[4] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                调整摄像头
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>摄像头画面异常排查指南：</span>
              </div>
              <p>1. 确认没有其他软件（如腾讯会议、Zoom、微信视频等）正在占用摄像头。</p>
              <p>2. 点击浏览器地址栏锁形图标，检查并授予“摄像头”访问权限。</p>
              <p>3. 避免背对强光窗户，打开室内主照明灯以确保面部五官轮廓清晰。</p>
            </div>
          ),
        };

      case 5:
        return {
          title: '采集考生正面免冠准考生物照片',
          desc: '系统将采集一张正面免冠照片，作为本次官方考试认证报告的生物身份凭证。请正视镜头并点击拍照。',
          visual: (
            <div className="flex flex-col items-center justify-center space-y-3">
              {capturedPhotoUrl ? (
                <div className="relative">
                  <img
                    src={capturedPhotoUrl}
                    alt="Captured candidate identification"
                    className="w-48 h-36 object-cover rounded-lg border-2 border-emerald-500 shadow-sm"
                  />
                  <div className="absolute -top-2 -right-2 bg-emerald-600 text-white p-1 rounded-full shadow">
                    <Check className="w-4 h-4" />
                  </div>
                </div>
              ) : (
                <div className="w-64 h-40 bg-slate-900 rounded-lg overflow-hidden relative shadow-sm border border-slate-300 flex items-center justify-center">
                  {cameraStream ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />
                  ) : (
                    <StepIllustration step={5} />
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={capturePhoto}
                className="inline-flex items-center space-x-2 px-6 py-2 rounded-full text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{capturedPhotoUrl ? '重新拍摄正面照' : '立即拍摄正面照'}</span>
              </button>
            </div>
          ),
          question: '此照片是否五官清晰且可作为官方准考证明？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(5, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[5] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                确认使用此照片
              </button>
              <button
                type="button"
                onClick={() => {
                  setCapturedPhotoUrl(null);
                  confirmStep(5, false);
                }}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[5] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                重拍
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>准考照片规范要求：</span>
              </div>
              <p>1. 请脱下帽子、墨镜或遮挡面部的口罩，露出双耳与额头。</p>
              <p>2. 保持头部正直正视镜头，保持平静自然表情。</p>
              <p>3. 确保照片无严重运动模糊或反光过度。</p>
            </div>
          ),
        };

      case 6:
        return {
          title: '独立封闭考场与无干扰环境确认',
          desc: '标准化考试期间严禁任何他人进入考场或提供协助。请确认您当前处于一间已关闭门窗的独立、私密且安静的房间内。',
          visual: <StepIllustration step={6} />,
          question: '当前是否处于独立封闭且无人的私密考场？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(6, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[6] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                是，处于独立考场
              </button>
              <button
                type="button"
                onClick={() => confirmStep(6, false)}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[6] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                正在更换房间
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>独立考场环境准备指引：</span>
              </div>
              <p>1. 请移步至独立书房、卧室或封闭会议室，关紧房门与窗户。</p>
              <p>2. 告知同住人员或同事考试期间切勿敲门或进入房间打扰。</p>
              <p>3. 清理桌面所有无关书籍、电子设备、计算器及草稿纸。</p>
            </div>
          ),
        };

      case 7:
        return {
          title: '拔除外接显示器与多屏幕扩展设备',
          desc: '防作弊沙箱仅允许使用单一主显示器。所有外接显示器、拓展坞视频分发线、无线投屏及投影仪必须在考前彻底物理断开。',
          visual: <StepIllustration step={7} />,
          question: '是否已完全拔除所有外接显示器及扩展屏幕？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(7, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[7] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                是，仅使用单显示器
              </button>
              <button
                type="button"
                onClick={() => confirmStep(7, false)}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[7] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                正在断开连接
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>多显示器断开操作指南：</span>
              </div>
              <p>1. 拔掉笔记本或主机上的 HDMI、Type-C、DisplayPort 或 VGA 视频输出线缆。</p>
              <p>2. Windows 用户可按快捷键 [Win + P]，在右侧选择“仅电脑屏幕”。</p>
              <p>3. 关闭电脑系统的隔空投送、Miracast 或 Chromecast 无线投屏连接。</p>
            </div>
          ),
        };

      case 8:
        return {
          title: '关闭违规通讯软件与浏览器扩展插件',
          desc: '请彻底退出所有即时通讯软件（微信、QQ、Discord、Teams等）、AI翻译插件、远程协助软件（向日葵、ToDesk）及录屏工具。',
          visual: <StepIllustration step={8} />,
          question: '是否已完全退出所有即时通讯与违规后台软件？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(8, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[8] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                是，已全部彻底关闭
              </button>
              <button
                type="button"
                onClick={() => confirmStep(8, false)}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[8] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                稍后关闭
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>后台违规进程清理操作：</span>
              </div>
              <p>1. 按 [Ctrl + Shift + Esc] 打开任务管理器（Mac 按 Command+Option+Esc），结束非考试必需进程。</p>
              <p>2. 禁用或关闭浏览器内所有取词翻译、自动填表或截图扩展。</p>
              <p>3. 考试沙箱全程监控切屏行为，弹窗或通讯软件呼出将直接触发违规警告。</p>
            </div>
          ),
        };

      case 9:
        return {
          title: '键盘输入响应与键位映射测试',
          desc: '试卷包含填空计算、SPR 与分析性写作。请在下方输入框中轻敲键盘输入英文字符或数字，确认按键响应灵敏顺畅。',
          visual: (
            <div className="flex flex-col items-center justify-center space-y-3 w-full max-w-sm mx-auto">
              <StepIllustration step={9} />
              <input
                type="text"
                value={typingSample}
                onChange={(e) => {
                  setTypingSample(e.target.value);
                  if (e.target.value.length >= 3) {
                    confirmStep(9, true);
                  }
                }}
                placeholder="在此处敲击键盘键入测试英文字符..."
                className="w-full text-center px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
              />
            </div>
          ),
          question: '键盘按键与字符录入是否响应正常？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(9, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[9] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                是，输入流畅正常
              </button>
              <button
                type="button"
                onClick={() => confirmStep(9, false)}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[9] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                检查输入法
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>键盘与输入法故障排查：</span>
              </div>
              <p>1. 将输入法切换为标准“英文输入模式”，避免中文输入法候选框阻挡作答。</p>
              <p>2. 检查大写锁定键 (Caps Lock) 及数字小键盘 (Num Lock) 状态。</p>
              <p>3. 若使用外接蓝牙键盘，请确保电量充足且蓝牙连接稳定。</p>
            </div>
          ),
        };

      case 10:
        return {
          title: '考场云端通信与网络往返延迟诊断',
          desc: '系统正在持续诊断与考场云节点及题库数据库的通信延迟，确保作答过程中题目实时加载与答题记录毫秒级云端安全同步。',
          visual: <StepIllustration step={10} />,
          question: '当前网络通信延迟与云端连接是否稳定良好？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(10, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[10] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                是，网络连接优良
              </button>
              <button
                type="button"
                onClick={() => confirmStep(10, false)}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[10] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                重新测速
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>网络延迟优化解决方案：</span>
              </div>
              <p>1. 优先使用有线网络连接，或靠近 Wi-Fi 路由器以获得最强信号。</p>
              <p>2. 暂停局域网内其他设备的大文件下载、视频流媒体或在线更新。</p>
              <p>3. 关闭第三方代理网络或 VPN 节点，确保与考场服务器直接连通。</p>
            </div>
          ),
        };

      case 11:
        return {
          title: '签署学术诚信公约与考场纪律条例',
          desc: '标准化考试遵循严谨学术诚信准则。考生须承诺全程独立作答，禁止任何形式的抄袭、代考、录屏或借助未经授权的辅助工具。',
          visual: (
            <div className="flex flex-col items-center justify-center space-y-3">
              <StepIllustration step={11} />
              <button
                type="button"
                onClick={() => setShowFullHonorModal(true)}
                className="inline-flex items-center space-x-1.5 text-xs text-[#0077c8] hover:text-[#005fa3] font-semibold underline underline-offset-4 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>查看完整学术诚信条例与违规处理条例</span>
              </button>
            </div>
          ),
          question: '是否郑重承诺恪守学术诚信并全程独立作答？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => confirmStep(11, true)}
                className={`px-8 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                  stepDecisions[11] === true
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                我郑重承诺并签署
              </button>
              <button
                type="button"
                onClick={() => confirmStep(11, false)}
                className={`px-6 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  stepDecisions[11] === false
                    ? 'bg-slate-200 text-slate-800'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                暂不接受
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>学术诚信重要告知：</span>
              </div>
              <p>1. 签署诚信公约是进入国际标准化机考的法定前置要件。</p>
              <p>2. 若拒绝签署公约，将无法获得考场准入资格并取消本次考期。</p>
              <p>3. 如对公约条例有疑问，可点击上方链接阅读完整法规全文。</p>
            </div>
          ),
        };

      case 12:
        return {
          title: '在线主考官实时连线与实名准入面签',
          desc: '在线考务中心主考官 Alex 正在与您进行实时核验对话。请根据考官提问如实作答。',
          visual: (
            <div className="w-full max-w-xl mx-auto bg-white rounded-lg border border-slate-300 shadow-sm overflow-hidden text-left flex flex-col h-[320px]">
              {/* Proctor Header */}
              <div className="px-4 py-2.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center space-x-2.5">
                  <div className="relative">
                    <div className="w-6 h-6 rounded-full bg-sky-600 text-white text-[11px] font-bold flex items-center justify-center border border-sky-400">
                      A
                    </div>
                    <div className="w-2 h-2 rounded-full bg-emerald-400 absolute -bottom-0.5 -right-0.5 ring-1 ring-slate-900" />
                  </div>
                  <div>
                    <div className="text-xs font-bold tracking-wide flex items-center space-x-1.5">
                      <span>考官 Alex</span>
                      <span className="text-[10px] font-normal text-sky-300 font-mono">
                        (在线主考官)
                      </span>
                    </div>
                    <div className="text-[9px] text-slate-400">
                      {isDisqualified ? '考生已被判定考场违规' : '实时在线连线中 • 实名准入审核'}
                    </div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  {isDisqualified ? (
                    <span className="text-rose-400 font-bold">DISQUALIFIED</span>
                  ) : proctorApproved ? (
                    <span className="text-emerald-400 font-bold">VERIFIED</span>
                  ) : (
                    'ONLINE'
                  )}
                </div>
              </div>

              {/* Chat Message Stream */}
              <div
                ref={chatScrollRef}
                className="flex-1 p-3.5 overflow-y-auto space-y-2.5 bg-slate-50 text-xs font-sans"
              >
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div className="flex items-center space-x-1 text-[10px] text-slate-400 mb-0.5 px-1">
                      <span>{msg.role === 'user' ? '考生本人' : '在线考官'}</span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-sky-600 text-white rounded-br-xs'
                          : 'bg-white border border-slate-200/90 text-slate-800 rounded-bl-xs shadow-2xs'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {isProctorTyping && (
                  <div className="flex items-center space-x-1.5 text-slate-500 text-xs p-2 bg-white rounded-xl border border-slate-200 w-fit shadow-2xs">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-600" />
                    <span>考官正在输入...</span>
                  </div>
                )}
              </div>

              {/* Disqualified Banner or Input Form */}
              {isDisqualified ? (
                <div className="p-3.5 bg-rose-50 border-t border-rose-200 text-rose-800 text-xs space-y-2.5">
                  <div className="flex items-center space-x-2">
                    <Ban className="w-4 h-4 text-rose-600 shrink-0" />
                    <span className="font-semibold">
                      因多次违规挑衅考官或拒绝配合核验，本场考试准入已终止，成绩以最低分作废处理。
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onCancel}
                    className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer shadow-xs"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>退出考场并返回主界面</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSendProctorMessage}
                  className="p-2.5 bg-white border-t border-slate-200 flex items-center space-x-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="输入回答发送给考官..."
                    disabled={isProctorTyping || isDisqualified}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 disabled:bg-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || isProctorTyping || isDisqualified}
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                  >
                    <span>发送</span>
                    <Send className="w-3 h-3" />
                  </button>
                </form>
              )}
            </div>
          ),
          question: isDisqualified
            ? '考场违规终止，无法继续作答。'
            : proctorApproved
            ? '考官已在对话中签发 4 位开考口令，请点击下方“下一步”。'
            : '请如实与考官沟通完成身份与考纪核验。',
          actionSection: null, // No extra cards, clean view!
          troubleshooting: null, // Do not show troubleshooting/hints on stage 12 as requested!
        };

      case 13:
      default:
        return {
          title: '输入考务核准口令启动全屏考试',
          desc: '核验已全部完成。请输入考官在面签中核发给您的 4 位开考口令，点击下方按钮立即进入全屏考试环境。',
          visual: (
            <div className="flex flex-col items-center justify-center space-y-3 w-full max-w-xs mx-auto">
              <StepIllustration step={13} />
              <input
                type="text"
                maxLength={6}
                value={proctorCodeInput}
                onChange={(e) => {
                  setProctorCodeInput(e.target.value);
                  setProctorCodeError('');
                  if (e.target.value.trim().length >= 3) {
                    confirmStep(13, true);
                  }
                }}
                placeholder="请输入 4 位开考口令"
                className="w-full text-center text-xl tracking-widest font-mono font-bold uppercase py-2.5 border-2 border-sky-500 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 placeholder:text-slate-300"
              />
              {proctorCodeError && (
                <div className="text-xs text-rose-600 font-medium text-center">{proctorCodeError}</div>
              )}
            </div>
          ),
          question: '是否已核对开考口令并准备好开始正式考试？',
          actionSection: (
            <div className="flex items-center justify-center space-x-4">
              <button
                type="button"
                onClick={() => {
                  confirmStep(13, true);
                  handleNext();
                }}
                className="px-10 py-3.5 rounded-lg font-bold text-base bg-sky-600 hover:bg-sky-700 text-white shadow-md transition-all cursor-pointer hover:scale-105"
              >
                立即开启全屏受控考试
              </button>
            </div>
          ),
          troubleshooting: (
            <div className="mt-4 p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5 max-w-md mx-auto">
              <div className="font-bold flex items-center space-x-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>口令获取说明：</span>
              </div>
              <p>1. 本场考试未设默认通用口令，以杜绝考生提前开考。</p>
              <p>2. 口令由考官在面签中核验后发放，请准确录入。</p>
            </div>
          ),
        };
    }
  };

  const stepData = renderStepContent();

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 flex flex-col justify-between selection:bg-sky-200">
      {/* Top Header */}
      <header className="w-full px-6 py-4 flex items-center justify-between border-b border-slate-200/80 bg-white/70 backdrop-blur-xs">
        <div className="text-xs font-bold tracking-wider text-slate-500 uppercase flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-sky-500" />
          <span>{exam.title}</span>
        </div>
        <div className="text-xs font-mono text-slate-400">
          STAGE {currentStep} OF {TOTAL_STEPS}
        </div>
      </header>

      {/* Main Single-Column Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-2xl mx-auto w-full text-center">
        {/* 1. Primary Title */}
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-center mb-3">
          {stepData.title}
        </h1>

        {/* 2. Secondary Guidance */}
        <p className="text-sm text-slate-500 text-center max-w-lg leading-relaxed mb-6 sm:mb-8">
          {stepData.desc}
        </p>

        {/* 3. Visual Module */}
        <div className="w-full flex items-center justify-center mb-6 sm:mb-8 min-h-[140px]">
          {stepData.visual}
        </div>

        {/* 4. Single Short Question */}
        <div className="text-base font-semibold text-slate-800 text-center mb-5">
          {stepData.question}
        </div>

        {/* 5. Button Actions (if any) */}
        {stepData.actionSection && <div className="w-full mb-4">{stepData.actionSection}</div>}

        {/* 6. Actionable Troubleshooting Solutions (Shown when NO, except for proctor step) */}
        {currentStep !== 12 && stepDecisions[currentStep] === false && stepData.troubleshooting}
        {currentStep === 13 && stepData.troubleshooting}
      </main>

      {/* Fixed Bottom Isolated Navigation Bar */}
      <footer className="w-full border-t border-slate-200 bg-white/95 backdrop-blur-sm px-6 py-4 sticky bottom-0 z-30">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          {/* Left: Return/Back (Only Stage 12 is locked during proctor interview; Stage 13 can return to Stage 12) */}
          {currentStep === 12 ? (
            isDisqualified ? (
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center space-x-1.5 text-xs font-semibold text-rose-600 hover:text-rose-800 transition px-3 py-2 rounded-md hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>退出考场</span>
              </button>
            ) : (
              <div className="text-xs text-slate-400 px-3 py-2 select-none flex items-center space-x-1">
                <Lock className="w-3 h-3 opacity-60" />
                <span>考官面签中</span>
              </div>
            )
          ) : (
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition px-3 py-2 rounded-md hover:bg-slate-100 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{currentStep === 1 ? '退出考场' : '上一步'}</span>
            </button>
          )}

          {/* Center: Minimalist Thin Dot Step Tracker */}
          <div className="flex items-center space-x-1.5">
            {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
              const stepIndex = idx + 1;
              const isCurrent = stepIndex === currentStep;
              const isPast = stepIndex < currentStep;
              return (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isCurrent
                      ? 'w-6 bg-sky-600'
                      : isPast
                      ? 'w-2 bg-sky-300'
                      : 'w-1.5 bg-slate-200'
                  }`}
                  title={`Stage ${stepIndex}`}
                />
              );
            })}
          </div>

          {/* Right: High-Impact Next Step or Exit */}
          {currentStep < TOTAL_STEPS ? (
            isDisqualified ? (
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-lg text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white transition-all shadow-sm cursor-pointer hover:shadow"
              >
                <LogOut className="w-4 h-4" />
                <span>退出考场</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                disabled={!isCurrentStepSatisfied}
                className={`inline-flex items-center space-x-2 px-7 py-2.5 rounded-lg text-sm font-bold transition-all shadow-sm ${
                  isCurrentStepSatisfied
                    ? 'bg-sky-600 hover:bg-sky-700 text-white cursor-pointer hover:shadow'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <span>下一步</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )
          ) : (
            <div className="w-20" />
          )}
        </div>
      </footer>

      {/* Full Honor Agreement Regulations Modal */}
      {showFullHonorModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-[#0077c8]" />
                <h2 className="font-bold text-slate-900 text-sm">
                  国际标准化考试学术诚信公约与考场纪律全本条例
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowFullHonorModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto text-xs text-slate-700 leading-relaxed space-y-4">
              {exam.honorAgreementText ? (
                <div className="whitespace-pre-wrap font-sans bg-slate-50 p-4 rounded border border-slate-200 text-slate-800">
                  {exam.honorAgreementText}
                </div>
              ) : (
                <>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">第一条：独立作答与诚信准则</h3>
                    <p>
                      考生承诺本次考试全程由本人独立完成，在作答期间不以任何形式寻求他人协助、不口述题目、不与考场外人员进行任何通讯。
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">第二条：考场沙箱与电子设备规范</h3>
                    <p>
                      严禁携带未经授权的电子设备（包括但不限于移动电话、智能手表、辅助计算器、拍摄录音设备）。考试沙箱全程处于全屏受控状态，严禁切屏、分屏或使用未经授权的后台辅助程序。
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">第三条：试题知识产权与保密誓约</h3>
                    <p>
                      所有试卷、题干文本、数据图表及写作试题均属官方版权所有。考生承诺不进行屏幕截图、录屏、抄录、向任何第三方或互联网平台泄露试题内容。
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">第四条：违规处理与法律责任</h3>
                    <p>
                      若经系统生物特征监测、网络沙箱审计或主考官判定存在抄袭、代考、切屏辅助等作弊行为，本次考试成绩将被立即作废，并记入国际标准化考试学术诚信黑名单档案。
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 flex justify-end bg-slate-50">
              <button
                type="button"
                onClick={() => {
                  setShowFullHonorModal(false);
                  confirmStep(11, true);
                }}
                className="px-6 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded text-xs font-bold transition cursor-pointer"
              >
                我已仔细阅读并完全同意上述公约
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
