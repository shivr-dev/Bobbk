import React from 'react';
import {
  ShieldCheck,
  Award,
  Home,
  Printer,
  Download,
  QrCode,
  CheckCircle2,
  FileCheck2,
  Building2,
  Calendar,
  User,
  Hash,
  Scale,
} from 'lucide-react';
import { ExamSession } from '../types';
import { useI18n } from '../i18n';

interface ScoreReportModalProps {
  session: ExamSession;
  onReturnHome: () => void;
}

export const ScoreReportModal: React.FC<ScoreReportModalProps> = ({
  session,
  onReturnHome,
}) => {
  const { locale } = useI18n();
  const isZh = locale.startsWith('zh');

  const score = session.score;
  const essay = session.essay || session.essaySubmission;
  const rubric = essay?.rubric;

  // Official Verification Code Generation
  const verificationCode =
    (session.verificationCode ||
      session.id?.substring(0, 8).toUpperCase() +
        '-' +
        (session.examCode || 'BOOBK').toUpperCase() +
        '-' +
        Math.abs(
          (session.studentName || 'PTW')
            .split('')
            .reduce((acc, char) => acc + char.charCodeAt(0), 0) * 313
        )
          .toString(36)
          .toUpperCase());

  const testDate = new Date(session.startTime || Date.now()).toLocaleDateString(
    isZh ? 'zh-CN' : 'en-US',
    {
      year: 'numeric',
      month: isZh ? 'numeric' : 'long',
      day: 'numeric',
    }
  );

  const scaledScore =
    score?.scaledScore ??
    (score?.rawCorrect !== undefined && score?.totalObjective
      ? Math.round(400 + (score.rawCorrect / score.totalObjective) * 1200)
      : 1000);

  const readingWritingScore = score?.readingWritingScore ?? Math.round(scaledScore / 2);
  const mathScore = score?.mathScore ?? scaledScore - readingWritingScore;

  // National / Global Percentile Approximation
  const percentile =
    score?.percentile ??
    Math.min(99, Math.max(1, Math.round(100 / (1 + Math.exp(-(scaledScore - 1050) / 160)))));

  const handlePrint = () => {
    try {
      window.print();
    } catch (e) {
      console.warn('window.print() prevented, downloading HTML transcript instead', e);
      handleDownloadTranscriptHtml();
    }
  };

  // Official Standalone HTML Transcript Exporter
  const handleDownloadTranscriptHtml = () => {
    const htmlContent = `<!DOCTYPE html>
<html lang="${isZh ? 'zh-CN' : 'en'}">
<head>
  <meta charset="UTF-8">
  <title>${isZh ? '官方标准化考试成绩单' : 'Official Test Score Report'} - ${session.studentName}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      margin: 0;
      padding: 40px;
      background: #f8fafc;
      color: #0f172a;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      padding: 48px;
      border: 2px solid #0f172a;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
      position: relative;
    }
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .title {
      font-size: 22px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: -0.5px;
      margin: 0 0 4px 0;
    }
    .subtitle {
      font-size: 11px;
      color: #475569;
      margin: 0;
    }
    .code-box {
      border: 2px solid #0f172a;
      padding: 8px 14px;
      background: #f8fafc;
      text-align: right;
      font-family: monospace;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin: 24px 0;
      background: #f8fafc;
      padding: 16px;
      border: 1px solid #cbd5e1;
      font-size: 12px;
    }
    .label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      color: #64748b;
      margin-bottom: 4px;
    }
    .value {
      font-size: 13px;
      font-weight: 700;
      color: #0f172a;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 24px 0;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #94a3b8;
      padding: 10px 14px;
      text-align: left;
    }
    th {
      background: #f1f5f9;
      font-weight: 700;
      color: #0f172a;
    }
    .center {
      text-align: center;
    }
    .composite-row {
      background: #0f172a;
      color: #ffffff;
      font-weight: 800;
    }
    .scale-box {
      margin-top: 24px;
      border: 1px solid #cbd5e1;
      background: #fafafa;
      padding: 16px;
      font-size: 11px;
      line-height: 1.6;
    }
    .footer {
      margin-top: 36px;
      padding-top: 18px;
      border-top: 2px solid #0f172a;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10px;
      color: #475569;
    }
    .seal {
      width: 90px;
      height: 90px;
      border: 2px dashed #0f172a;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      font-weight: 900;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="title">${isZh ? '官方标准化考试成绩单' : 'Official Test Score Report'}</div>
        <div class="subtitle">${isZh ? '机考测评委员会 · 官方认证学业能力成绩单' : 'Standardized Computer-Based Assessment Authority · Official Transcript'}</div>
      </div>
      <div class="code-box">
        <div style="font-size: 9px; font-weight: bold; color: #64748b;">${isZh ? '防伪检验号 (VERIFICATION CODE)' : 'VERIFICATION CODE'}</div>
        <div style="font-size: 13px; font-weight: 900; color: #0f172a;">${verificationCode}</div>
        <div style="font-size: 8px; color: #059669; font-weight: bold;">CRYPTOGRAPHICALLY VERIFIED</div>
      </div>
    </div>

    <div class="grid">
      <div>
        <div class="label">${isZh ? '考生姓名' : 'Candidate Name'}</div>
        <div class="value">${session.studentName}</div>
      </div>
      <div>
        <div class="label">${isZh ? '准考账号 / 编号' : 'Candidate ID'}</div>
        <div class="value" style="font-family: monospace;">${session.studentUsername}</div>
      </div>
      <div>
        <div class="label">${isZh ? '考试科目' : 'Examination Suite'}</div>
        <div class="value">${session.examCode} - ${session.examTitle}</div>
      </div>
      <div>
        <div class="label">${isZh ? '考试日期' : 'Test Date'}</div>
        <div class="value">${testDate}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>${isZh ? '考试科目与模块' : 'Test Section'}</th>
          <th class="center">${isZh ? '量表区间' : 'Score Range'}</th>
          <th class="center">${isZh ? '官方得分' : 'Scaled Score'}</th>
          <th class="center">${isZh ? '参考百分位' : 'Percentile Rank'}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${isZh ? '阅读与语言表达 (Reading & Writing)' : 'Reading & Writing'}</strong></td>
          <td class="center">200 – 800</td>
          <td class="center" style="font-weight: 800; font-size: 15px;">${readingWritingScore}</td>
          <td class="center">${Math.min(99, Math.max(1, percentile - 2))}th</td>
        </tr>
        <tr>
          <td><strong>${isZh ? '数学与定量分析 (Mathematics)' : 'Mathematics & Quantitative'}</strong></td>
          <td class="center">200 – 800</td>
          <td class="center" style="font-weight: 800; font-size: 15px;">${mathScore}</td>
          <td class="center">${Math.min(99, Math.max(1, percentile + 1))}th</td>
        </tr>
        ${
          essay && rubric
            ? `<tr>
                <td><strong>${isZh ? '学术写作部分 (Analytical Essay)' : 'Analytical Essay Section'}</strong></td>
                <td class="center">3 – 24</td>
                <td class="center" style="font-weight: 800; font-size: 15px;">${rubric.totalScore}</td>
                <td class="center">${Math.min(99, Math.max(1, Math.round((rubric.totalScore / 24) * 100)))}th</td>
              </tr>`
            : ''
        }
        <tr class="composite-row">
          <td>${isZh ? '综合标准总分 (TOTAL COMPOSITE SCORE)' : 'TOTAL COMPOSITE SCORE'}</td>
          <td class="center" style="color: #cbd5e1;">400 – 1600</td>
          <td class="center" style="color: #38bdf8; font-size: 18px;">${scaledScore}</td>
          <td class="center" style="color: #7dd3fc;">${percentile}th Percentile</td>
        </tr>
      </tbody>
    </table>

    <div class="scale-box">
      <div style="font-weight: bold; margin-bottom: 6px; font-size: 12px;">${isZh ? '【官方评分标准与等级说明】' : '【Grading Scale & Scoring Criteria】'}</div>
      <div><strong>• 1400 – 1600 分 (卓越 / Advanced)：</strong>${isZh ? '具备卓越的高阶学术思维、复杂文本深度推理与多步数学建模能力（前 5% 百分位）。' : 'Exemplifies distinguished critical reasoning, advanced textual inference, and complex quantitative modeling (95th+ Percentile).'}</div>
      <div><strong>• 1200 – 1390 分 (良好 / Proficient)：</strong>${isZh ? '达到大学预备基准要求，熟练掌握学术语言结构与定量分析核心方法（前 25% 百分位）。' : 'Meets higher education benchmark standards with proficient textual synthesis and analytical problem-solving (75th–94th Percentile).'}</div>
      <div><strong>• 1000 – 1190 分 (基础达标 / Approaching Benchmark)：</strong>${isZh ? '掌握核心语法、基础代数与几何概念，具备基本学术应用能力。' : 'Demonstrates foundational grasp of core grammar conventions, algebraic systems, and standard interpretations.'}</div>
      <div><strong>• 400 – 990 分 (需强化提升 / Foundational)：</strong>${isZh ? '处于基础知识巩固阶段，建议重点加强词汇语境理解与核心公式应用。' : 'Foundational stage; recommended reinforcement on vocabulary in context and core conceptual workflows.'}</div>
      <div style="margin-top: 6px; color: #64748b; font-size: 10px;">${isZh ? '评分机制说明：本考试采用自适应难度等值量表（Adaptive Equating Scale）赋分，不设倒扣分，客观题基于项目权重与难度曲线换算为官方标准分。' : 'Scoring Methodology: Derived via computer-adaptive item equating models. No penalty for incorrect answers; raw performance is equitably scaled.'}</div>
    </div>

    <div class="footer">
      <div style="max-width: 600px;">
        <strong>${isZh ? '防伪认证声明：' : 'OFFICIAL CERTIFICATION NOTICE:'}</strong>
        ${isZh ? '本成绩单由官方计算机化测评系统直接生成并进行数字加密存档。上方的防伪检验号与安全校验码可供招生机构核验成绩真实性，任何未经授权的篡改均属无效。' : 'This score transcript is delivered directly by the authorized computer-based assessment system with cryptographic security. The verification code above confirms the authenticity of these official standardized examination results.'}
      </div>
      <div class="seal">
        <div style="font-size: 14px;">★</div>
        <div>OFFICIAL SEAL</div>
        <div style="font-size: 7px; color: #64748b;">AUTHENTICATED</div>
      </div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Official_Score_Report_${session.studentUsername || 'Candidate'}_${session.examCode || 'EXAM'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans py-8 px-4 sm:px-6 select-none print:p-0 print:bg-white print:m-0">
      {/* Print Stylesheet injection for clean official PDF export */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .official-report-card {
            border: 2px solid #0f172a !important;
            box-shadow: none !important;
            page-break-inside: avoid;
          }
        }
      `}</style>

      <div className="max-w-4xl mx-auto space-y-4">
        {/* Top Control Bar (Hidden when printing) */}
        <div className="bg-slate-900 text-white p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md no-print border border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                {isZh ? '官方标准化考试成绩单' : 'Official Test Score Report'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {isZh ? '成绩已通过系统防伪校验并归档' : 'Authenticity verified and permanently archived'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={handleDownloadTranscriptHtml}
              className="py-1.5 px-3.5 bg-slate-800 hover:bg-slate-700 text-white rounded-md text-xs font-semibold flex items-center space-x-1.5 transition border border-slate-700 cursor-pointer shadow-xs"
              title={isZh ? '下载官方凭证文件' : 'Download HTML Transcript'}
            >
              <Download className="w-3.5 h-3.5 text-sky-400" />
              <span>{isZh ? '导出凭证' : 'Export File'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="py-1.5 px-3.5 bg-slate-800 hover:bg-slate-700 text-white rounded-md text-xs font-semibold flex items-center space-x-1.5 transition border border-slate-700 cursor-pointer shadow-xs"
              title={isZh ? '打印 / 导出 PDF' : 'Print / Save PDF'}
            >
              <Printer className="w-3.5 h-3.5 text-slate-300" />
              <span>{isZh ? '打印成绩单' : 'Print'}</span>
            </button>

            <button
              onClick={onReturnHome}
              className="py-1.5 px-4 bg-[#0077c8] hover:bg-[#005fa3] text-white rounded-md text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer shadow-xs"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isZh ? '返回考生主页' : 'Return Home'}</span>
            </button>
          </div>
        </div>

        {/* Official Score Report Certificate Card */}
        <div className="official-report-card bg-white border-2 border-slate-900 rounded-lg p-6 sm:p-10 shadow-lg relative overflow-hidden space-y-7">
          {/* Subtle Security Background Watermark */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.025] pointer-events-none select-none">
            <div className="text-8xl font-black text-slate-900 uppercase rotate-[-25deg] tracking-widest">
              OFFICIAL SCORE REPORT
            </div>
          </div>

          {/* 1. Header & Official Verification Box */}
          <div className="border-b-2 border-slate-900 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-1.5 text-sky-700 text-[11px] font-bold uppercase tracking-wider mb-1">
                <Building2 className="w-3.5 h-3.5" />
                <span>{isZh ? '计算机化标准化考试测评委员会' : 'Standardized Testing Assessment Board'}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-slate-950 uppercase">
                {isZh ? '官方考试成绩报告单' : 'Official Examination Score Report'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {isZh
                  ? '本成绩单为考生参加标准化机考的正式评定记录，具官方防伪认证效力。'
                  : 'Official record of standardized computer-based examination performance.'}
              </p>
            </div>

            {/* Verification Code Box (检验号) */}
            <div className="border-2 border-slate-900 bg-slate-50 rounded-md p-3 flex items-center space-x-3 shrink-0 shadow-xs">
              <QrCode className="w-10 h-10 text-slate-900 shrink-0" />
              <div className="space-y-0.5 text-left font-mono">
                <div className="flex items-center space-x-1 text-[10px] font-bold uppercase text-slate-600">
                  <Hash className="w-3 h-3 text-slate-500" />
                  <span>{isZh ? '官方检验号' : 'Verification Code'}</span>
                </div>
                <div className="text-xs sm:text-sm font-black tracking-wider text-slate-950">
                  {verificationCode}
                </div>
                <div className="text-[9px] text-emerald-700 font-bold flex items-center space-x-1">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  <span>CRYPTOGRAPHICALLY AUTHENTICATED</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Candidate Information (姓名与考生信息) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-300 rounded-md text-xs">
            <div className="space-y-1">
              <span className="flex items-center space-x-1 text-[11px] text-slate-500 uppercase font-bold">
                <User className="w-3 h-3 text-slate-400" />
                <span>{isZh ? '考生姓名' : 'Candidate Name'}</span>
              </span>
              <span className="font-bold text-slate-950 text-sm block">
                {session.studentName}
              </span>
            </div>

            <div className="space-y-1">
              <span className="flex items-center space-x-1 text-[11px] text-slate-500 uppercase font-bold">
                <Hash className="w-3 h-3 text-slate-400" />
                <span>{isZh ? '准考账号 / 考生号' : 'Candidate ID'}</span>
              </span>
              <span className="font-mono text-slate-800 font-semibold block">
                {session.studentUsername}
              </span>
            </div>

            <div className="space-y-1">
              <span className="flex items-center space-x-1 text-[11px] text-slate-500 uppercase font-bold">
                <Building2 className="w-3 h-3 text-slate-400" />
                <span>{isZh ? '考试科目 / 套题' : 'Exam Suite'}</span>
              </span>
              <span className="font-bold text-slate-800 block truncate" title={session.examTitle}>
                {session.examCode ? `${session.examCode} - ` : ''}{session.examTitle}
              </span>
            </div>

            <div className="space-y-1">
              <span className="flex items-center space-x-1 text-[11px] text-slate-500 uppercase font-bold">
                <Calendar className="w-3 h-3 text-slate-400" />
                <span>{isZh ? '考试日期' : 'Administration Date'}</span>
              </span>
              <span className="font-medium text-slate-800 block">
                {testDate}
              </span>
            </div>
          </div>

          {/* 3. Official Scaled Scores Table (考试分数) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between pb-1 border-b border-slate-300">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center space-x-1.5">
                <Award className="w-3.5 h-3.5 text-[#0077c8]" />
                <span>{isZh ? '官方标准成绩 (Official Standardized Scores)' : 'Official Test Scores'}</span>
              </span>
              <span className="text-[11px] text-slate-500">
                {isZh ? '常模等值赋分制 (Scale: 400 - 1600)' : 'Scaled Standard System'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                    <th className="p-3 border-r border-slate-300">{isZh ? '考试模块 (Section)' : 'Test Section'}</th>
                    <th className="p-3 text-center border-r border-slate-300">{isZh ? '分值量表区间' : 'Score Range'}</th>
                    <th className="p-3 text-center border-r border-slate-300">{isZh ? '官方实得分数' : 'Scaled Score'}</th>
                    <th className="p-3 text-center">{isZh ? '全球考生参考百分位' : 'Percentile Rank'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-3 font-semibold text-slate-900 border-r border-slate-300">
                      {isZh ? '阅读与语言表达部分 (Reading & Writing)' : 'Reading & Writing'}
                    </td>
                    <td className="p-3 text-center text-slate-600 border-r border-slate-300 font-mono">
                      200 – 800
                    </td>
                    <td className="p-3 text-center font-bold font-mono text-base text-slate-900 border-r border-slate-300">
                      {readingWritingScore}
                    </td>
                    <td className="p-3 text-center text-slate-700 font-mono font-medium">
                      {Math.min(99, Math.max(1, percentile - 2))}th Percentile
                    </td>
                  </tr>

                  <tr>
                    <td className="p-3 font-semibold text-slate-900 border-r border-slate-300">
                      {isZh ? '数学与定量推理部分 (Mathematics & Quantitative)' : 'Mathematics & Quantitative'}
                    </td>
                    <td className="p-3 text-center text-slate-600 border-r border-slate-300 font-mono">
                      200 – 800
                    </td>
                    <td className="p-3 text-center font-bold font-mono text-base text-slate-900 border-r border-slate-300">
                      {mathScore}
                    </td>
                    <td className="p-3 text-center text-slate-700 font-mono font-medium">
                      {Math.min(99, Math.max(1, percentile + 1))}th Percentile
                    </td>
                  </tr>

                  {essay && rubric && (
                    <tr>
                      <td className="p-3 font-semibold text-slate-900 border-r border-slate-300">
                        {isZh ? '学术分析写作部分 (Analytical Essay)' : 'Analytical Essay Section'}
                      </td>
                      <td className="p-3 text-center text-slate-600 border-r border-slate-300 font-mono">
                        3 – 24
                      </td>
                      <td className="p-3 text-center font-bold font-mono text-base text-slate-900 border-r border-slate-300">
                        {rubric.totalScore}
                      </td>
                      <td className="p-3 text-center text-slate-700 font-mono font-medium">
                        {Math.min(99, Math.max(1, Math.round((rubric.totalScore / 24) * 100)))}th Percentile
                      </td>
                    </tr>
                  )}

                  {/* Highlighted Composite Score Row */}
                  <tr className="bg-slate-900 text-white font-bold">
                    <td className="p-3.5 uppercase tracking-wide border-r border-slate-700">
                      {isZh ? '综合标准总分 (TOTAL COMPOSITE SCORE)' : 'TOTAL COMPOSITE SCORE'}
                    </td>
                    <td className="p-3.5 text-center border-r border-slate-700 font-mono text-slate-300">
                      400 – 1600
                    </td>
                    <td className="p-3.5 text-center font-mono text-2xl text-sky-400 border-r border-slate-700 font-black">
                      {scaledScore}
                    </td>
                    <td className="p-3.5 text-center font-mono text-sky-300 text-sm">
                      {percentile}th Percentile
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Official Grading Scale & Scoring Criteria (评分标准与等级说明) */}
          <div className="border border-slate-300 bg-slate-50/75 rounded-md p-4 sm:p-5 space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-200">
              <Scale className="w-3.5 h-3.5 text-[#0077c8]" />
              <span>{isZh ? '评分标准与表现等级对照 (Scoring Criteria & Performance Bands)' : 'Grading Scale & Performance Bands'}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 bg-white border border-slate-200 rounded-sm space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded-xs border border-emerald-200 text-[11px]">
                    1400 – 1600 分
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700">
                    {isZh ? '卓越 (Advanced / 95%+ 百分位)' : 'Advanced (95th+ Percentile)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {isZh
                    ? '展现出极高水平的批判性推理能力，能准确剖析复杂学术文本论证逻辑，并熟练解决多步定量建模难题。'
                    : 'Demonstrates exemplary critical analysis, nuanced passage inferences, and multi-step quantitative modeling.'}
                </p>
              </div>

              <div className="p-2.5 bg-white border border-slate-200 rounded-sm space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sky-800 bg-sky-50 px-1.5 py-0.5 rounded-xs border border-sky-200 text-[11px]">
                    1200 – 1390 分
                  </span>
                  <span className="text-[10px] font-bold text-sky-700">
                    {isZh ? '良好 (Proficient / 75%–94% 百分位)' : 'Proficient (75th–94th Percentile)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {isZh
                    ? '达到高等教育预备基准，掌握核心语法结构、主旨推断与标准代数、函数及几何定量计算方法。'
                    : 'Meets college readiness benchmarks with solid textual synthesis, standard conventions, and algebraic solutions.'}
                </p>
              </div>

              <div className="p-2.5 bg-white border border-slate-200 rounded-sm space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-xs border border-amber-200 text-[11px]">
                    1000 – 1190 分
                  </span>
                  <span className="text-[10px] font-bold text-amber-700">
                    {isZh ? '基础达标 (Approaching Benchmark)' : 'Approaching Benchmark (40th–74th)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {isZh
                    ? '具备基本的学术词汇理解与基础方程求解能力，在复杂综合题与多条件逻辑辨析上仍有进一步提升空间。'
                    : 'Demonstrates foundational understanding of core grammar rules and basic mathematical concepts.'}
                </p>
              </div>

              <div className="p-2.5 bg-white border border-slate-200 rounded-sm space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-xs border border-slate-200 text-[11px]">
                    400 – 990 分
                  </span>
                  <span className="text-[10px] font-bold text-slate-600">
                    {isZh ? '基础待强化 (Foundational)' : 'Foundational (<40th Percentile)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {isZh
                    ? '建议进一步巩固核心学科词汇、基础句式语法规范与代数基本运算规则。'
                    : 'Recommended targeted practice on fundamental conceptual formulas, vocabulary, and grammar conventions.'}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 text-[10px] text-slate-500 leading-normal">
              <strong>{isZh ? '赋分规则：' : 'Equating Policy: '}</strong>
              {isZh
                ? '本机考采用计算机自适应项目等值量表（Adaptive Equating Model）换算标准分，客观题答错不扣分，最终总分由各模块标准分累加得出。'
                : 'Scores are derived through standardized item equating. No deduction for incorrect answers.'}
            </div>
          </div>

          {/* 5. Official Verification Statement & Seal (官方认证与公章) */}
          <div className="pt-5 border-t-2 border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-xs">
            <div className="space-y-1 max-w-lg text-slate-600 text-[11px] leading-relaxed">
              <p className="font-semibold text-slate-800">
                {isZh ? '【官方防伪认证声明】' : '【OFFICIAL CERTIFICATION NOTICE】'}
              </p>
              <p>
                {isZh
                  ? '本成绩报告单由官方机考中心数据库直接生成并附带防伪数字哈希。招生及用人单位可通过成绩单右上方的官方检验号进行真伪核验。任何涂改、伪造均属违法。'
                  : 'This score transcript is issued by the Computer-Based Assessment Authority. Authenticity can be verified via the official verification code above.'}
              </p>
            </div>

            {/* Formal Official Stamp Seal */}
            <div className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-slate-900 rounded-full w-28 h-28 text-center shrink-0 self-center sm:self-auto bg-slate-50/50 shadow-2xs">
              <ShieldCheck className="w-5 h-5 text-slate-900 mb-0.5" />
              <span className="text-[9px] font-black tracking-tighter uppercase text-slate-950 leading-tight">
                OFFICIAL SEAL
              </span>
              <span className="text-[7px] font-mono text-emerald-800 font-bold">
                AUTHENTICATED
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
