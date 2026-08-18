import React, { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Clock,
  BookOpen,
  CheckSquare,
  Sliders,
  FileText,
  Copy,
  Shield,
  KeyRound,
  RefreshCw,
  Sparkles,
  Lock,
  ArrowRight,
  Database,
  Check,
  ExternalLink,
  Code,
  Layers,
} from 'lucide-react';
import { ExamConfig, QuestionType } from '../../types';
import { SUPABASE_SQL_SCHEMA, getSupabaseClient } from '../../lib/supabase';

interface ExamManagerProps {
  exams: ExamConfig[];
  onRefresh: () => void;
}

const generateRandomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let res = '';
  for (let i = 0; i < 4; i++) {
    res += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return res;
};

export const ExamManager: React.FC<ExamManagerProps> = ({ exams, onRefresh }) => {
  const [editingExam, setEditingExam] = useState<Partial<ExamConfig> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<'idle' | 'checking' | 'connected' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const availableTypes: { id: QuestionType; label: string; group: string }[] = [
    // Objective Formats
    { id: 'single_choice', label: '单项选择题 (Single Choice - 4 Choices)', group: 'Objective' },
    { id: 'multiple_choice', label: '多项选择题 (Multiple Choice - 2+ Options)', group: 'Objective' },
    { id: 'multiple_select', label: '不定项多选题 (Multiple Select - All That Apply)', group: 'Objective' },
    { id: 'true_false', label: '正误判断题 (True / False / Yes / No)', group: 'Objective' },
    { id: 'fill_blank', label: '填空解答题 (Fill in the Blank / SPR)', group: 'Objective' },
    { id: 'math_grid', label: '数学网格填空题 (Math Grid-In Response)', group: 'Objective' },
    { id: 'calculation', label: '数值计算与代数题 (Numerical Calculation)', group: 'Objective' },
    { id: 'matching', label: '概念与选项匹配题 (Matching Pairs)', group: 'Objective' },
    { id: 'ordering', label: '逻辑排序与重排题 (Sequence Ordering)', group: 'Objective' },
    { id: 'code_analysis', label: '算法与代码分析题 (Code Logic Analysis)', group: 'Objective' },
    // Reading & Writing Formats
    { id: 'reading_vocab', label: '词汇与语境推断 (Vocabulary in Context)', group: 'Reading & Writing' },
    { id: 'reading_transitions', label: '逻辑连词与段落过渡 (Logical Transitions)', group: 'Reading & Writing' },
    { id: 'reading_rhetoric', label: '修辞综合与写作目的 (Rhetorical Synthesis)', group: 'Reading & Writing' },
    { id: 'reading_command_evidence', label: '图表与数据证据支撑 (Command of Evidence)', group: 'Reading & Writing' },
    { id: 'reading_inference', label: '主旨大意与深度推断 (Inference & Text Structure)', group: 'Reading & Writing' },
    // Essay & Free Response
    { id: 'essay', label: '综合学术写作题 (Analytical Essay Writing)', group: 'Writing' },
  ];

  const handleTestSupabase = async () => {
    setSupabaseStatus('checking');
    setStatusMessage('正在验证 Supabase 云数据库连接与表结构...');
    try {
      const client = getSupabaseClient();
      const { data, error } = await client.from('exam_configs').select('count', { count: 'exact', head: true });
      if (error) {
        setSupabaseStatus('error');
        setStatusMessage(`Supabase 连接响应异常: ${error.message} (请在 Supabase SQL Editor 中执行建表脚本)`);
      } else {
        setSupabaseStatus('connected');
        setStatusMessage('Supabase 云数据库对接正常！所有考题、考生数据与会话已双向实时同步。');
      }
    } catch (err: any) {
      setSupabaseStatus('error');
      setStatusMessage(`连接失败: ${err.message}`);
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleCreateNew = () => {
    const nextNum = exams.length + 1;
    const randomCode = generateRandomCode();
    setEditingExam({
      code: `S${nextNum}`,
      title: `Digital Boobk Standard Exam Suite (S${nextNum})`,
      description: 'Standardized assessment suite configured with administrative blueprint, AI freedom level, and academic integrity regulations.',
      proctorRoomCode: randomCode,
      aiFreedomLevel: 4,
      linearNavigation: false,
      durationMinutes: 45,
      totalQuestions: 8,
      includeEssay: true,
      initialDifficulty: 2,
      allowedTypes: [
        'single_choice',
        'multiple_choice',
        'multiple_select',
        'fill_blank',
        'calculation',
        'reading_vocab',
        'reading_rhetoric',
        'essay',
      ],
      basePrompt: 'Generate authentic examination questions strictly following administrator instructions and requested output format.',
      honorAgreementText: `### 考生学术诚信承诺与考场须知 (Academic Integrity Agreement)

1. **独立作答原则**：我郑重承诺本次考试全程由本人独立作答，绝不使用未经许可的外部参考资料、计算器、通讯设备或人工智能辅助工具。
2. **实时环境核验**：我已知晓考试系统内置全屏监考与作弊检测机制，切屏、离焦、多重人脸或违规操作均将被实时记入监考日志，并可能导致考试成绩直接作废。
3. **试题保密条款**：我承诺恪守学术道德，绝不以截图、拍照、口述等任何形式向外界泄露或传播本次考试试题内容。`,
      stylePreset: 'official_ptw',
      styleCustomConstraint: '',
      essayPromptInstruction: 'Generate a standard analytical essay prompt with a short passage (150-200 words).',
      essayGradingRubric: 'Score on Reading (1-8), Analysis (1-8), Writing (1-8).',
      aiModel: '@cf/qwen/qwen3-30b-a3b-fp8',
      status: 'published',
    });
    setIsNew(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExam) return;
    setSaving(true);

    try {
      const method = isNew ? 'POST' : 'PUT';
      const endpoint = isNew ? '/api/exams' : `/api/exams/${editingExam.id}`;

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingExam),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save exam');
      }

      setEditingExam(null);
      onRefresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除该套题吗？此操作不可撤销。')) return;

    try {
      const res = await fetch(`/api/exams/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      onRefresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Supabase Integration & Actions */}
      <div className="bg-white border border-slate-200 rounded-xs p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              考试套题与参数管理 (Exam Suites & CBT Parameters)
            </h2>
            <span className="bg-sky-50 text-[#0077c8] text-xs font-semibold px-2 py-0.5 rounded-xs border border-sky-200">
              {exams.length} 套套题
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            自由定制考试题型配比、开考随机口令、AI 自由度（1-5级）、单向顺序导航、时长及诚信承诺规约。
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSqlModal(true)}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xs border border-slate-300 flex items-center space-x-1.5 transition cursor-pointer"
          >
            <Database className="w-4 h-4 text-emerald-600" />
            <span>Supabase 云数据库配置</span>
          </button>

          <button
            onClick={handleCreateNew}
            className="px-3.5 py-2 bg-[#0077c8] hover:bg-[#005fa3] text-white text-xs font-bold rounded-xs flex items-center space-x-1.5 shadow-xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>新建套题</span>
          </button>
        </div>
      </div>

      {/* Supabase Schema / Connection Dialog Modal */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xs max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl animate-in fade-in duration-150">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Database className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-base">
                  Supabase 云数据库完全接入与架构脚本
                </h3>
              </div>
              <button
                onClick={() => setShowSqlModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs text-slate-700">
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xs space-y-1">
                <div className="font-bold text-emerald-900 flex items-center space-x-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>已启用全双工 Supabase 云数据库同步</span>
                </div>
                <p className="text-emerald-800 text-[11px] leading-relaxed">
                  系统采用 Supabase 云端表持久化 + 本地文件高容灾备份。无论是本地运行还是在 GitHub Pages 静态部署，均可实时读写云端考试数据。
                </p>
              </div>

              {/* Connection Diagnostics */}
              <div className="border border-slate-200 rounded-xs p-3 space-y-2 bg-slate-50">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">云数据库实时联通状态：</span>
                  <button
                    onClick={handleTestSupabase}
                    disabled={supabaseStatus === 'checking'}
                    className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded-xs font-semibold text-slate-800 flex items-center space-x-1 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${supabaseStatus === 'checking' ? 'animate-spin' : ''}`} />
                    <span>检测连接</span>
                  </button>
                </div>
                {statusMessage && (
                  <div className={`p-2 rounded-xs text-[11px] font-mono ${supabaseStatus === 'connected' ? 'bg-emerald-100 text-emerald-900' : supabaseStatus === 'error' ? 'bg-red-100 text-red-900' : 'bg-slate-200 text-slate-800'}`}>
                    {statusMessage}
                  </div>
                )}
              </div>

              {/* SQL Schema Box */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Supabase SQL 建表脚本 (Schema DDL)：</span>
                  <button
                    onClick={handleCopySql}
                    className="px-2.5 py-1 bg-[#0077c8] hover:bg-[#005fa3] text-white rounded-xs font-bold flex items-center space-x-1 cursor-pointer"
                  >
                    {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSql ? '已复制到剪贴板！' : '一键复制 SQL 脚本'}</span>
                  </button>
                </div>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded-xs font-mono text-[11px] max-h-52 overflow-y-auto leading-relaxed">
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={() => setShowSqlModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xs cursor-pointer"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exam Suites List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {exams.map((exam) => (
          <div
            key={exam.id}
            className="bg-white border border-slate-200 rounded-xs p-5 hover:shadow-md transition space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#0077c8] bg-sky-50 px-2 py-0.5 rounded-xs border border-sky-200">
                    {exam.code}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm mt-1.5 line-clamp-1">{exam.title}</h3>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase tracking-wider ${
                    exam.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {exam.status === 'published' ? '已发布' : '草稿'}
                </span>
              </div>

              <p className="text-xs text-slate-500 mt-2 line-clamp-2">{exam.description}</p>

              {/* Info Badges */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] bg-slate-50 p-2.5 rounded-xs border border-slate-100">
                <div className="flex items-center space-x-1.5 text-slate-600">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  <span className="font-semibold">口令: </span>
                  <span className="font-mono font-bold text-amber-700">{exam.proctorRoomCode || 'Aw2z'}</span>
                </div>

                <div className="flex items-center space-x-1.5 text-slate-600">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{exam.durationMinutes > 0 ? `${exam.durationMinutes} 分钟` : '不限时'}</span>
                </div>

                <div className="flex items-center space-x-1.5 text-slate-600">
                  <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                  <span>{exam.totalQuestions} 题 / {exam.allowedTypes?.length || 0} 题型</span>
                </div>

                <div className="flex items-center space-x-1.5 text-slate-600">
                  <Sparkles className="w-3.5 h-3.5 text-[#0077c8]" />
                  <span>AI自由度: L{exam.aiFreedomLevel || 3}</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => {
                  setEditingExam(exam);
                  setIsNew(false);
                }}
                className="px-3 py-1.5 text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-xs text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>编辑</span>
              </button>
              <button
                onClick={() => handleDelete(exam.id)}
                className="px-3 py-1.5 text-red-600 hover:bg-red-50 border border-red-200 rounded-xs text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>删除</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Form Modal */}
      {editingExam && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xs max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in fade-in duration-150">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {isNew ? '新建考卷套题 (Create Exam Suite)' : `编辑套题: ${editingExam.title}`}
              </h3>
              <button
                onClick={() => setEditingExam(null)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-800">
              {/* Row 1: Code, Title, Status */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-3">
                  <label className="block font-bold text-slate-700 mb-1">套题代码 (Code)</label>
                  <input
                    type="text"
                    required
                    value={editingExam.code || ''}
                    onChange={(e) => setEditingExam({ ...editingExam, code: e.target.value })}
                    className="w-full border border-slate-300 rounded-xs p-2 uppercase font-mono font-bold bg-white"
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block font-bold text-slate-700 mb-1">套题名称 (Title)</label>
                  <input
                    type="text"
                    required
                    value={editingExam.title || ''}
                    onChange={(e) => setEditingExam({ ...editingExam, title: e.target.value })}
                    className="w-full border border-slate-300 rounded-xs p-2 font-semibold bg-white"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-bold text-slate-700 mb-1">发布状态 (Status)</label>
                  <select
                    value={editingExam.status || 'published'}
                    onChange={(e) => setEditingExam({ ...editingExam, status: e.target.value as any })}
                    className="w-full border border-slate-300 rounded-xs p-2 font-semibold bg-white"
                  >
                    <option value="published">已发布 (Published)</option>
                    <option value="draft">草稿 (Draft)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Random Proctor Code & AI Freedom Level & Linear Navigation */}
              <div className="p-4 bg-sky-50/60 border border-sky-200 rounded-xs space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Proctor Code */}
                  <div>
                    <label className="block font-bold text-sky-950 mb-1 flex items-center space-x-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#0077c8]" />
                      <span>开考随机口令 (Proctor Code)</span>
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="text"
                        required
                        value={editingExam.proctorRoomCode || 'Aw2z'}
                        onChange={(e) => setEditingExam({ ...editingExam, proctorRoomCode: e.target.value })}
                        className="w-full border border-sky-300 rounded-xs p-2 font-mono font-black text-sm uppercase bg-white text-[#0077c8]"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingExam({ ...editingExam, proctorRoomCode: generateRandomCode() })}
                        className="p-2 bg-white border border-sky-300 hover:bg-sky-100 rounded-xs text-sky-700 transition cursor-pointer"
                        title="随机重新生成口令"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* AI Freedom Level */}
                  <div>
                    <label className="block font-bold text-sky-950 mb-1 flex items-center space-x-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#0077c8]" />
                      <span>AI 自由度 (AI Freedom: L{editingExam.aiFreedomLevel || 8})</span>
                    </label>
                    <select
                      value={editingExam.aiFreedomLevel || 8}
                      onChange={(e) =>
                        setEditingExam({
                          ...editingExam,
                          aiFreedomLevel: parseInt(e.target.value) as any,
                        })
                      }
                      className="w-full border border-sky-300 rounded-xs p-2 font-semibold bg-white text-slate-800"
                    >
                      <option value="1">L1 - 严格蓝图模版 (Strict Blueprint & Fixed Format)</option>
                      <option value="2">L2 - 稳健自适应 (Balanced CBT Difficulty Adaptation)</option>
                      <option value="3">L3 - 启发式题干演化 (Heuristic Scenario Evolution)</option>
                      <option value="4">L4 - 跨学科复合题目 (Interdisciplinary Text & Charts)</option>
                      <option value="5">L5 - 深度指令遵从 (High Custom Prompt Obedience)</option>
                      <option value="6">L6 - 智能板块微调 (Dynamic Sub-Section Weighting)</option>
                      <option value="7">L7 - 多阶段写作重构 (Multi-Stage Writing & Prompts)</option>
                      <option value="8">L8 - 动态时间与注意事项 (Adaptive Duration & Notices)</option>
                      <option value="9">L9 - 评分系统自主重构 (Autonomous Scoring Scale Matrix)</option>
                      <option value="10">L10 - 全自主生成式考试生态 (Full Generative Ecosystem)</option>
                    </select>
                  </div>

                  {/* Navigation Mode */}
                  <div>
                    <label className="block font-bold text-sky-950 mb-1 flex items-center space-x-1">
                      <ArrowRight className="w-3.5 h-3.5 text-[#0077c8]" />
                      <span>作答导航模式</span>
                    </label>
                    <select
                      value={editingExam.linearNavigation ? 'linear' : 'free'}
                      onChange={(e) => setEditingExam({ ...editingExam, linearNavigation: e.target.value === 'linear' })}
                      className="w-full border border-sky-300 rounded-xs p-2 font-semibold bg-white text-slate-800"
                    >
                      <option value="free">自由往返检查 (Free Back & Forth)</option>
                      <option value="linear">单向顺序作答 (Linear Forward Only)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Row 3: Scoring System & Duration & Question Count */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">评分体系标准</label>
                  <select
                    value={editingExam.scoringSystem || 'sat_1600'}
                    onChange={(e) => setEditingExam({ ...editingExam, scoringSystem: e.target.value as any })}
                    className="w-full border border-slate-300 rounded-xs p-2 bg-white font-semibold"
                  >
                    <option value="sat_1600">SAT 标准 1600 分制 (400-1600)</option>
                    <option value="det_160">Duolingo DET 160 分制 (10-160)</option>
                    <option value="ielts_9">雅思 IELTS 9.0 阶梯制 (1.0-9.0)</option>
                    <option value="toefl_120">托福 TOEFL 120 分制 (0-120)</option>
                    <option value="percentage_100">学术百分制 (0-100%)</option>
                    <option value="custom_rubric">AI 自主综合量规 (AI Rubric)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">考试时长 (0为不限时)</label>
                  <input
                    type="number"
                    min="0"
                    max="300"
                    required
                    value={editingExam.durationMinutes ?? 45}
                    onChange={(e) => setEditingExam({ ...editingExam, durationMinutes: parseInt(e.target.value) || 0 })}
                    className="w-full border border-slate-300 rounded-xs p-2 bg-white font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">客观题总题数</label>
                  <input
                    type="number"
                    min="2"
                    max="60"
                    required
                    value={editingExam.totalQuestions || 8}
                    onChange={(e) => setEditingExam({ ...editingExam, totalQuestions: parseInt(e.target.value) || 8 })}
                    className="w-full border border-slate-300 rounded-xs p-2 bg-white font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">写作板块设置</label>
                  <select
                    value={editingExam.includeEssay ? (editingExam.essayCount === 2 ? 'double' : 'yes') : 'no'}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'no') {
                        setEditingExam({ ...editingExam, includeEssay: false, essayCount: 0 });
                      } else if (val === 'double') {
                        setEditingExam({ ...editingExam, includeEssay: true, essayCount: 2 });
                      } else {
                        setEditingExam({ ...editingExam, includeEssay: true, essayCount: 1 });
                      }
                    }}
                    className="w-full border border-slate-300 rounded-xs p-2 bg-white font-semibold"
                  >
                    <option value="yes">单次综合写作 (1篇分析短文)</option>
                    <option value="double">多阶段递进写作 (2篇论述/驳论)</option>
                    <option value="no">仅客观题 (No Essay)</option>
                  </select>
                </div>
              </div>

              {/* Expanded Allowed Question Types Selector */}
              <div>
                <label className="block font-bold text-slate-700 mb-2">允许包含的题型 (Allowed Question Formats)</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xs border border-slate-200 max-h-48 overflow-y-auto">
                  {availableTypes.map((t) => {
                    const isChecked = (editingExam.allowedTypes || []).includes(t.id);
                    return (
                      <label
                        key={t.id}
                        className={`flex items-center space-x-2 p-1.5 rounded-xs border transition cursor-pointer ${
                          isChecked ? 'bg-sky-50 border-sky-300 text-sky-950 font-bold' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const cur = editingExam.allowedTypes || [];
                            if (e.target.checked) {
                              setEditingExam({ ...editingExam, allowedTypes: [...cur, t.id] });
                            } else {
                              setEditingExam({ ...editingExam, allowedTypes: cur.filter((x) => x !== t.id) });
                            }
                          }}
                          className="w-3.5 h-3.5 text-[#0077c8] rounded border-slate-300 cursor-pointer"
                        />
                        <span className="text-[11px] truncate">{t.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Base AI System Prompt */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  管理员出题主提示词 (Base AI Prompt)
                </label>
                <textarea
                  rows={3}
                  value={editingExam.basePrompt || ''}
                  onChange={(e) => setEditingExam({ ...editingExam, basePrompt: e.target.value })}
                  placeholder="输入给 AI 的出题指令。在 AI 自由度设为 4 或 5 时，AI 将完全按照您的指令与格式生成试题。"
                  className="w-full border border-slate-300 rounded-xs p-2 font-mono text-xs bg-white"
                />
              </div>

              {/* Academic Integrity Markdown Regulations */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  考前学术诚信协议与考场纪律条例 (支持 Markdown 格式)
                </label>
                <textarea
                  rows={4}
                  value={editingExam.honorAgreementText || ''}
                  onChange={(e) => setEditingExam({ ...editingExam, honorAgreementText: e.target.value })}
                  placeholder="支持 # 标题、* 列表、**加粗** 等 Markdown 格式。"
                  className="w-full border border-slate-300 rounded-xs p-2 font-mono text-xs bg-white"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-200 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setEditingExam(null)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-xs transition cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#0077c8] hover:bg-[#005fa3] text-white font-bold rounded-xs flex items-center space-x-1.5 transition cursor-pointer shadow-xs"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? '正在保存...' : '保存考卷配置'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
