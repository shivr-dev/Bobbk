import React, { createContext, useContext, useState } from 'react';

export type Locale =
  | 'en'
  | 'zh'
  | 'zh_TW'
  | 'es'
  | 'fr'
  | 'de'
  | 'ja'
  | 'ko'
  | 'pt'
  | 'ru'
  | 'ar'
  | 'it'
  | 'vi'
  | 'id'
  | 'th'
  | 'tr';

export interface LanguageOption {
  code: Locale;
  label: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'zh', label: 'Simplified Chinese', nativeName: '简体中文', flag: '🇨🇳' },
  { code: 'zh_TW', label: 'Traditional Chinese', nativeName: '繁體中文', flag: '🇹🇼' },
  { code: 'en', label: 'English (US)', nativeName: 'English', flag: '🇺🇸' },
  { code: 'es', label: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'ja', label: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko', label: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'pt', label: 'Portuguese', nativeName: 'Português', flag: '🇧🇷' },
  { code: 'ru', label: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'ar', label: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'it', label: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'vi', label: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'id', label: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'th', label: 'Thai', nativeName: 'ภาษาไทย', flag: '🇹🇭' },
  { code: 'tr', label: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
];

export interface Translations {
  // Common
  langName: string;
  platformName: string;
  settings: string;
  languageSelect: string;
  languageSelectDesc: string;
  loading: string;
  loadingItems: string;
  close: string;
  cancel: string;
  confirm: string;
  back: string;
  next: string;
  save: string;
  delete: string;
  networkError: string;
  networkErrorDesc: string;

  // Header & Controls
  directions: string;
  hideTimer: string;
  showTimer: string;
  timerHidden: string;
  annotate: string;
  calculator: string;
  notes: string;
  markForReview: string;
  saveAndExit: string;
  sectionDirectionsTitle: string;
  sectionDirectionsText: string;

  // Question Navigation
  question: string;
  of: string;
  questionNavigator: string;
  current: string;
  answered: string;
  unanswered: string;
  flagged: string;
  submitExam: string;
  confirmSubmitTitle: string;
  confirmSubmitDesc: string;

  // Question Formats & Types
  readingWritingSection: string;
  mathSection: string;
  essaySection: string;
  singleChoice: string;
  multiChoice: string;
  gridInChoice: string;
  fillBlankChoice: string;
  calculationChoice: string;
  matchingChoice: string;
  trueFalseChoice: string;
  orderingChoice: string;
  hotspotChoice: string;
  clozeChoice: string;
  openShortAnswerChoice: string;
  eliminateOption: string;
  clearHighlights: string;
  enterMathAnswer: string;
  enterAnswerPlaceholder: string;
  gridInHelp: string;
  clear: string;
  backspace: string;
  trueOption: string;
  falseOption: string;
  moveUp: string;
  moveDown: string;
  matchPrompt: string;

  // Essay Section
  essayPromptTitle: string;
  readingPassageTitle: string;
  wordCountLabel: string;
  essayPlaceholder: string;
  submitEssayBtn: string;
  submittingEssay: string;

  // Score Report & PDF Export
  scoreReportTitle: string;
  officialScoreReport: string;
  totalScaledScore: string;
  scoreRange: string;
  readingWritingScore: string;
  mathSectionScore: string;
  rawCorrectLabel: string;
  accuracyLabel: string;
  sectionScoreRange: string;
  essayRubricTitle: string;
  essayReadingScore: string;
  essayAnalysisScore: string;
  essayWritingScore: string;
  compositeEssayScore: string;
  demonstratedStrengths: string;
  areasForGrowth: string;
  aiSuggestions: string;
  detailedFeedback: string;
  submittedEssay: string;
  detailedQuestionReview: string;
  correctAnswerText: string;
  yourAnswerText: string;
  statusCorrect: string;
  statusIncorrect: string;
  statusUnanswered: string;
  stepByStepExplanation: string;
  returnToDashboard: string;
  exportPdfBtn: string;
  downloadTranscriptBtn: string;
  printTranscriptBtn: string;
  exportJsonCertificate: string;
  exportingPdf: string;
  pdfVerificationNotice: string;
  officialTranscript: string;
  verificationCodeLabel: string;
  verificationInstructions: string;
  admissionsNotice: string;

  // Honor Code & Academic Integrity Agreement
  honorCodeTitle: string;
  honorCodeSubtitle: string;
  honorCodeRules: string[];
  candidateSignatureLabel: string;
  candidateNameConfirm: string;
  honorCodeCheckbox: string;
  agreeAndProceedBtn: string;

  // Pre-Exam Security & Biometric Diagnostic
  biometricVerificationTitle: string;
  biometricSubtitle: string;
  cameraCheckTitle: string;
  cameraCheckDesc: string;
  faceDetected: string;
  faceScanning: string;
  micCheckTitle: string;
  micCheckDesc: string;
  pledgeText: string;
  acousticVerified: string;
  secTokenLabel: string;
  biometricCompleteBtn: string;
  skipBiometricBtn: string;
  proctorActiveLabel: string;
  gazeNormal: string;
  audioActive: string;
  sandboxSecure: string;

  // Anti Cheat Lockout
  securityAlertTitle: string;
  proctorVerificationRequired: string;
  violationDetected: string;
  proctorGuidanceText: string;
  enterAuthCode: string;
  verifyAndResumeBtn: string;
  invalidCodeError: string;

  // Candidate Home Portal
  candidatePortal: string;
  welcomeCandidate: string;
  availableExams: string;
  historyRecords: string;
  startExamBtn: string;
  viewReportBtn: string;
  resumeExamBtn: string;
  questionsCount: string;
  durationMinutes: string;
  logoutBtn: string;
  adminPortalBtn: string;
  preparingSession: string;

  // Question Types Dictionary
  questionTypes: Record<string, string>;
}

// 1. Simplified Chinese
const zh: Translations = {
  langName: '简体中文',
  platformName: 'Boobk',
  settings: '系统设置',
  languageSelect: '选择界面语言',
  languageSelectDesc: '选择您希望在考务界面与成绩报告中呈现的语言。',
  loading: '正在加载...',
  loadingItems: '正在加载试题与考场环境，请稍候...',
  close: '关闭',
  cancel: '取消',
  confirm: '确认',
  back: '上一题',
  next: '下一题',
  save: '保存',
  delete: '删除',
  networkError: '网络连接异常',
  networkErrorDesc: '无法连接到考试数据服务器，请检查您的网络连接。',

  directions: '考试说明',
  hideTimer: '隐藏',
  showTimer: '显示',
  timerHidden: '计时已隐藏',
  annotate: '高亮标记',
  calculator: '科学计算器',
  notes: '草稿备忘',
  markForReview: '标记待复查',
  saveAndExit: '保存并退出',
  sectionDirectionsTitle: '本部分考试说明',
  sectionDirectionsText:
    '请仔细阅读题目与对应文本，从选项中选出唯一或最佳答案。在数学与计算部分中，允许随时使用系统内置科学计算器。',

  question: '第 {n} 题',
  of: '/',
  questionNavigator: '题目导航',
  current: '当前题',
  answered: '已作答',
  unanswered: '未作答',
  flagged: '已标记',
  submitExam: '提交试卷',
  confirmSubmitTitle: '确认提交考试？',
  confirmSubmitDesc: '提交后系统将立即完成评卷并生成包含防伪加密校验码的官方正式成绩单。',

  readingWritingSection: '阅读与语言规范部分',
  mathSection: '数学与逻辑计算部分',
  essaySection: '分析与写作论述部分',
  singleChoice: '单项选择题',
  multiChoice: '多项选择题',
  gridInChoice: '填空解答题',
  fillBlankChoice: '填空题',
  calculationChoice: '数值计算题',
  matchingChoice: '连线匹配题',
  trueFalseChoice: '判断题 (True / False)',
  orderingChoice: '逻辑排序题',
  hotspotChoice: '证据定位与文本高亮题',
  clozeChoice: '完形填空题',
  openShortAnswerChoice: '简答论述题',
  eliminateOption: '排除选项',
  clearHighlights: '清除高亮',
  enterMathAnswer: '输入数值答案 (如 42, 3/4, 0.75)...',
  enterAnswerPlaceholder: '请在此输入您的答案...',
  gridInHelp: '支持输入整数、真/假分数（例如 7/8）或小数。无需输入单位。',
  clear: '清空',
  backspace: '退格',
  trueOption: '正确 / True',
  falseOption: '错误 / False',
  moveUp: '上移',
  moveDown: '下移',
  matchPrompt: '请将左侧项目与右侧对应项进行正确匹配：',

  essayPromptTitle: '写作任务要求',
  readingPassageTitle: '论证阅读材料',
  wordCountLabel: '当前字数',
  essayPlaceholder: '请在此输入您的论述作文...',
  submitEssayBtn: '提交作文并生成评估报告',
  submittingEssay: '正在完成多维度专业评估，请稍候...',

  scoreReportTitle: '官方成绩诊断报告单',
  officialScoreReport: '官方成绩与考点能力诊断报告',
  totalScaledScore: '总换算分 (Composite Scaled Score)',
  scoreRange: '官方总分量表: 400 – 1600',
  readingWritingScore: '阅读与语言部分',
  mathSectionScore: '数学与计算部分',
  rawCorrectLabel: '客观题正确数',
  accuracyLabel: '正确率',
  sectionScoreRange: '单项量表: 200 – 800',
  essayRubricTitle: '写作三维度官方评分 (3 – 24 分)',
  essayReadingScore: '阅读理解得分 (Reading)',
  essayAnalysisScore: '论证分析得分 (Analysis)',
  essayWritingScore: '语言表达得分 (Writing)',
  compositeEssayScore: '写作综合总分 (Composite)',
  demonstratedStrengths: '论述亮点与能力优势',
  areasForGrowth: '待提升与优化维度',
  aiSuggestions: '能力诊断与提升建议',
  detailedFeedback: '详细讲评',
  submittedEssay: '考生作答原文回顾',
  detailedQuestionReview: '逐题深度解析与知识点讲评',
  correctAnswerText: '官方正确答案',
  yourAnswerText: '您的作答',
  statusCorrect: '正确',
  statusIncorrect: '错误',
  statusUnanswered: '未作答',
  stepByStepExplanation: '考点解析与解题思路',
  returnToDashboard: '返回考生主页',
  exportPdfBtn: '导出正式成绩单 (PDF / 打印)',
  downloadTranscriptBtn: '下载大学申请官方成绩单 (.html / PDF)',
  printTranscriptBtn: '打印成绩单 / 保存为 PDF',
  exportJsonCertificate: '下载防伪数字认证密文 (.json)',
  exportingPdf: '正在生成官方成绩单...',
  pdfVerificationNotice: '本成绩单包含加密校验码与安全特征，可直接用于大学申请与官方背景核验。',
  officialTranscript: '官方学术水平测试成绩单 (OFFICIAL TEST TRANSCRIPT)',
  verificationCodeLabel: '防伪核验码 (Verification Code)',
  verificationInstructions: '本文件为 Boobk 官方学术测试成绩单，扫描二维码或凭防伪码可核对成绩真实性。',
  admissionsNotice: 'FOR UNIVERSITY ADMISSIONS & ACADEMIC CREDENTIAL VERIFICATION',

  honorCodeTitle: '学术诚信与考场安全承诺书',
  honorCodeSubtitle: '在开始正式考试前，请认真阅读并签署以下考场学术诚信与保密协议。',
  honorCodeRules: [
    '我承诺本次考试由本人独立完成，绝不借助任何未经许可的资料、辅导工具、AI 代考或外部通讯软件。',
    '我知悉考试全程处于防作弊安全监控体系保护之下，包括焦点切换、切屏、截屏及异常行为实时日志。',
    '我承诺对本场考试的全部试题及材料严格保密，不以任何形式复制、泄露或向第三方传播。',
    '我知悉任何违规作弊行为将直接导致本场成绩即刻作废，并通报给相关学术与招生机构。',
  ],
  candidateSignatureLabel: '考生法定全名确认 (电子签名)',
  candidateNameConfirm: '考生姓名',
  honorCodeCheckbox: '我已完整阅读并承诺恪守上述学术诚信协议与考场安全规则',
  agreeAndProceedBtn: '签署协议并进入考前设备与身份核验',

  biometricVerificationTitle: '考前安全环境与设备核验',
  biometricSubtitle: '为确保考场纪律与考试正式性，请完成考生人脸对准、麦克风声学校验及数字宣誓。',
  cameraCheckTitle: '考生人脸生物特征实时检测',
  cameraCheckDesc: '请正视摄像头，确保面部完整位于取景框正中，光线充足且无遮挡。',
  faceDetected: '人脸已对准 • 生物特征核验通过 (100%)',
  faceScanning: '正在进行考场环境与人脸特征扫描...',
  micCheckTitle: '麦克风环境声学校准与誓词朗读',
  micCheckDesc: '请大声清晰朗读以下考场诚信誓词以完成声学校准：',
  pledgeText: '我承诺遵守考场纪律，独立完成本次考试，自觉维护考试公平公正。',
  acousticVerified: '声学采样达标 • 环境噪音: 正常 (合格)',
  secTokenLabel: '考务安全授权令牌',
  biometricCompleteBtn: '核验通过，立即进入正式考试',
  skipBiometricBtn: '申请考场设备无障碍通道进入',
  proctorActiveLabel: 'AI 智能监考运行中',
  gazeNormal: '视线追踪: 正常',
  audioActive: '环境声学: 正常',
  sandboxSecure: '防作弊沙箱: 已锁定',

  securityAlertTitle: '考试已被系统锁定：检测到考场安全违规',
  proctorVerificationRequired: '需要监考人员/管理员人工核验',
  violationDetected: '触发锁定原因',
  proctorGuidanceText: '考试已暂停。请向现场监考老师或管理员出示准考凭证以获取正式解锁授权码。',
  enterAuthCode: '输入监考人员授权解锁码 (Proctor Clearance Code):',
  verifyAndResumeBtn: '验证并恢复考试',
  invalidCodeError: '授权码无效或已失效，请联系考务管理员。',

  candidatePortal: '考生服务中心',
  welcomeCandidate: '欢迎考生',
  availableExams: '可参加的标准考试',
  historyRecords: '历次考试成绩与报告',
  startExamBtn: '开始考试',
  viewReportBtn: '查看官方成绩单',
  resumeExamBtn: '继续作答',
  questionsCount: '题量: {n} 题',
  durationMinutes: '考试限时: {n} 分钟',
  logoutBtn: '退出登录',
  adminPortalBtn: '考务管理后台',
  preparingSession: '正在准备考场环境与自适应题库...',

  questionTypes: {
    single_choice: '单项选择题',
    multiple_choice: '多项选择题',
    multiple_select: '多项不定项选择题',
    true_false: '判断题',
    fill_blank: '填空解答题',
    calculation: '数值计算题',
    ordering: '逻辑排序题',
    matching: '连线匹配题',
    hotspot: '证据高亮定位题',
    cloze: '完形填空题',
    open_short_answer: '简答论述题',
    essay: '分析性写作题',
  },
};

// 2. Traditional Chinese
const zh_TW: Translations = {
  ...zh,
  langName: '繁體中文',
  platformName: 'Boobk',
  settings: '系統設定',
  languageSelect: '選擇介面語言',
  languageSelectDesc: '選擇您希望在考務介面與成績報告中呈現的語言。',
  loading: '正在載入...',
  loadingItems: '正在載入試題與考場環境，請稍候...',
  close: '關閉',
  cancel: '取消',
  confirm: '確認',
  back: '上一題',
  next: '下一題',
  save: '儲存',
  delete: '刪除',
  networkError: '網路連線異常',
  networkErrorDesc: '無法連接到考試資料伺服器，請檢查您的網路連線。',
  directions: '考試說明',
  hideTimer: '隱藏',
  showTimer: '顯示',
  timerHidden: '計時已隱藏',
  annotate: '螢光標記',
  calculator: '科學計算機',
  notes: '草稿筆記',
  markForReview: '標記待複查',
  saveAndExit: '儲存並離開',
  sectionDirectionsTitle: '本部分考試說明',
  sectionDirectionsText:
    '請仔細閱讀題目與對應文本，從選項中選出唯一或最佳答案。在數學與計算部分中，允許隨時使用系統內建科學計算機。',
  question: '第 {n} 題',
  questionNavigator: '題目導航',
  current: '當前題',
  answered: '已作答',
  unanswered: '未作答',
  flagged: '已標記',
  submitExam: '提交試卷',
  confirmSubmitTitle: '確認提交考試？',
  confirmSubmitDesc: '提交後系統將立即完成閱卷並生成包含防偽加密驗證碼的官方正式成績單。',
  readingWritingSection: '閱讀與語言規範部分',
  mathSection: '數學與邏輯計算部分',
  essaySection: '分析與寫作論述部分',
  singleChoice: '單項選擇題',
  multiChoice: '多項選擇題',
  gridInChoice: '填空解答題',
  fillBlankChoice: '填空題',
  calculationChoice: '數值計算題',
  matchingChoice: '連線配對題',
  trueFalseChoice: '是非判斷題',
  orderingChoice: '邏輯排序題',
  hotspotChoice: '證據定位題',
  clozeChoice: '克漏字完形填空',
  openShortAnswerChoice: '簡答論述題',
  eliminateOption: '排除選項',
  clearHighlights: '清除螢光標記',
  enterMathAnswer: '輸入數值答案 (如 42, 3/4, 0.75)...',
  enterAnswerPlaceholder: '請在此輸入您的答案...',
  gridInHelp: '支援輸入整數、分數或小數。無需輸入單位。',
  clear: '清除',
  backspace: '退格',
  trueOption: '正確 / True',
  falseOption: '錯誤 / False',
  moveUp: '上移',
  moveDown: '下移',
  matchPrompt: '請將左側項目與右側對應項進行正確配對：',
  essayPromptTitle: '寫作任務要求',
  readingPassageTitle: '論證閱讀材料',
  wordCountLabel: '當前字數',
  essayPlaceholder: '請在此輸入您的論述作文...',
  submitEssayBtn: '提交作文並生成評估報告',
  submittingEssay: '正在完成多維度專業評估，請稍候...',
  scoreReportTitle: '官方成績診斷報告單',
  officialScoreReport: '官方成績與考點能力診斷報告',
  totalScaledScore: '總換算分 (Composite Scaled Score)',
  scoreRange: '官方總分量表: 400 – 1600',
  readingWritingScore: '閱讀與語言部分',
  mathSectionScore: '數學與計算部分',
  rawCorrectLabel: '客觀題正確數',
  accuracyLabel: '正確率',
  sectionScoreRange: '單項量表: 200 – 800',
  essayRubricTitle: '寫作三維度官方評分 (3 – 24 分)',
  essayReadingScore: '閱讀理解得分 (Reading)',
  essayAnalysisScore: '論證分析得分 (Analysis)',
  essayWritingScore: '語言表達得分 (Writing)',
  compositeEssayScore: '寫作綜合總分 (Composite)',
  demonstratedStrengths: '論述亮點與能力優勢',
  areasForGrowth: '待提升與優化維度',
  aiSuggestions: '能力診斷與提升建議',
  detailedFeedback: '詳細講評',
  submittedEssay: '考生作答原文回顧',
  detailedQuestionReview: '逐題深度解析與知識點講評',
  correctAnswerText: '官方正確答案',
  yourAnswerText: '您的作答',
  statusCorrect: '正確',
  statusIncorrect: '錯誤',
  statusUnanswered: '未作答',
  stepByStepExplanation: '考點解析與解題思路',
  returnToDashboard: '返回考生主頁',
  exportPdfBtn: '匯出正式成績單 (PDF / 列印)',
  downloadTranscriptBtn: '下載大學申請官方成績單 (.html / PDF)',
  printTranscriptBtn: '列印成績單 / 另存為 PDF',
  exportJsonCertificate: '下載防偽數位認證密文 (.json)',
  exportingPdf: '正在生成官方成績單...',
  pdfVerificationNotice: '本成績單包含加密驗證碼與安全特徵，可直接用於大學申請與官方背景查核。',
  officialTranscript: '官方學術水準測試成績單 (OFFICIAL TEST TRANSCRIPT)',
  verificationCodeLabel: '防偽驗證碼 (Verification Code)',
  verificationInstructions: '本文件為 Boobk 官方學術測試成績單，掃描二維碼或憑防偽碼可核對成績真實性。',
  admissionsNotice: 'FOR UNIVERSITY ADMISSIONS & ACADEMIC CREDENTIAL VERIFICATION',
  honorCodeTitle: '學術誠信與考場安全承諾書',
  honorCodeSubtitle: '在開始正式考試前，請認真閱讀並簽署以下考場學術誠信與保密協議。',
  honorCodeRules: [
    '我承諾本次考試由本人獨立完成，絕不借助任何未經許可的資料、輔導工具、AI 代考或外部通訊軟體。',
    '我知悉考試全程處於防作弊安全監控體系保護之下，包括焦點切換、切屏、截圖及異常行為即時記錄。',
    '我承諾對本場考試的全部試題及材料嚴格保密，不以任何形式複製、洩露或向第三方傳播。',
    '我知悉任何違規作弊行為將直接導致本場成績即刻作廢，並通報給相關學術與招生機構。',
  ],
  candidateSignatureLabel: '考生法定全名確認 (電子簽名)',
  candidateNameConfirm: '考生姓名',
  honorCodeCheckbox: '我已完整閱讀並承諾恪守上述學術誠信協議與考場安全規則',
  agreeAndProceedBtn: '簽署協議並進入考前設備與身分核驗',
  biometricVerificationTitle: '考前安全環境與設備核驗',
  biometricSubtitle: '為確保考場紀律與考試正式性，請完成考生人臉對準、麥克風聲學校驗及數位宣誓。',
  cameraCheckTitle: '考生人臉生物特徵即時檢測',
  cameraCheckDesc: '請正視攝影機，確保面部完整位於取景框正中，光線充足且無遮擋。',
  faceDetected: '人臉已對準 • 生物特徵核驗通過 (100%)',
  faceScanning: '正在進行考場環境與人臉特徵掃描...',
  micCheckTitle: '麥克風環境聲學校準與誓詞朗讀',
  micCheckDesc: '請大聲清晰朗讀以下考場誠信誓詞以完成聲學校準：',
  pledgeText: '我承諾遵守考場紀律，獨立完成本次考試，自覺維護考試公平公正。',
  acousticVerified: '聲學採樣達標 • 環境噪音: 正常 (合格)',
  secTokenLabel: '考務安全授權憑據',
  biometricCompleteBtn: '核驗通過，立即進入正式考試',
  skipBiometricBtn: '申請考場設備無障礙通道進入',
  proctorActiveLabel: 'AI 智慧監考運行中',
  gazeNormal: '視線追蹤: 正常',
  audioActive: '環境聲學: 正常',
  sandboxSecure: '防作弊沙箱: 已鎖定',
  securityAlertTitle: '考試已被系統鎖定：檢測到考場安全違規',
  proctorVerificationRequired: '需要監考人員/管理員人工核驗',
  violationDetected: '觸發鎖定原因',
  proctorGuidanceText: '考試已暫停。請向現場監考老師或管理員出示准考憑證以獲取正式解鎖授權碼。',
  enterAuthCode: '輸入監考人員授權解鎖碼 (Proctor Clearance Code):',
  verifyAndResumeBtn: '驗證並恢復考試',
  invalidCodeError: '授權碼無效或已失效，請聯絡考務管理員。',
  candidatePortal: '考生服務中心',
  welcomeCandidate: '歡迎考生',
  availableExams: '可參加的標準考試',
  historyRecords: '歷次考試成績與報告',
  startExamBtn: '開始考試',
  viewReportBtn: '查看官方成績單',
  resumeExamBtn: '繼續作答',
  questionsCount: '題量: {n} 題',
  durationMinutes: '考試限時: {n} 分鐘',
  logoutBtn: '登出系統',
  adminPortalBtn: '考務管理後台',
  preparingSession: '正在準備考場環境與自適應題庫...',
  questionTypes: {
    single_choice: '單項選擇題',
    multiple_choice: '多項選擇題',
    multiple_select: '多項不定項選擇題',
    true_false: '是非判斷題',
    fill_blank: '填空解答題',
    calculation: '數值計算題',
    ordering: '邏輯排序題',
    matching: '連線配對題',
    hotspot: '證據定位題',
    cloze: '克漏字完形填空',
    open_short_answer: '簡答論述題',
    essay: '分析性寫作題',
  },
};

// 3. English (US)
const en: Translations = {
  langName: 'English (US)',
  platformName: 'Boobk',
  settings: 'System Settings',
  languageSelect: 'Select Interface Language',
  languageSelectDesc: 'Choose the display language for examination forms and official transcripts.',
  loading: 'Loading...',
  loadingItems: 'Loading test items and secure proctoring environment...',
  close: 'Close',
  cancel: 'Cancel',
  confirm: 'Confirm',
  back: 'Back',
  next: 'Next',
  save: 'Save',
  delete: 'Delete',
  networkError: 'Network Connection Error',
  networkErrorDesc: 'Unable to reach testing servers. Please verify your internet connection.',

  directions: 'Directions',
  hideTimer: 'Hide',
  showTimer: 'Show',
  timerHidden: 'Timer Hidden',
  annotate: 'Annotate',
  calculator: 'Calculator',
  notes: 'Notes',
  markForReview: 'Mark for Review',
  saveAndExit: 'Save & Exit',
  sectionDirectionsTitle: 'Section Directions',
  sectionDirectionsText:
    'Read each passage and question carefully, then choose the best answer from the choices provided. For quantitative questions, you may use the integrated scientific calculator at any time.',

  question: 'Question {n}',
  of: 'of',
  questionNavigator: 'Question Navigator',
  current: 'Current',
  answered: 'Answered',
  unanswered: 'Unanswered',
  flagged: 'Flagged',
  submitExam: 'Submit Exam',
  confirmSubmitTitle: 'Submit Your Examination?',
  confirmSubmitDesc: 'Once submitted, your responses will be scored immediately and an official verified transcript will be issued.',

  readingWritingSection: 'Reading & Language Section',
  mathSection: 'Mathematics & Quantitative Section',
  essaySection: 'Analytical Writing Section',
  singleChoice: 'Single Choice',
  multiChoice: 'Multiple Choice',
  gridInChoice: 'Student-Produced Response (SPR)',
  fillBlankChoice: 'Fill in the Blank',
  calculationChoice: 'Calculation Problem',
  matchingChoice: 'Matching & Pairing',
  trueFalseChoice: 'True / False',
  orderingChoice: 'Logical Sequence / Ordering',
  hotspotChoice: 'Text Evidence Selection',
  clozeChoice: 'Cloze Reading Comprehension',
  openShortAnswerChoice: 'Open Short Response',
  eliminateOption: 'Eliminate Option',
  clearHighlights: 'Clear Highlights',
  enterMathAnswer: 'Enter exact value (e.g. 42, 3/4, 0.75)...',
  enterAnswerPlaceholder: 'Enter your response here...',
  gridInHelp: 'Enter integers, fractions (e.g. 7/8), or decimals. Do not include units.',
  clear: 'Clear',
  backspace: 'Backspace',
  trueOption: 'True',
  falseOption: 'False',
  moveUp: 'Move Up',
  moveDown: 'Move Down',
  matchPrompt: 'Match each item on the left with its corresponding match on the right:',

  essayPromptTitle: 'Writing Task & Prompt',
  readingPassageTitle: 'Source Passage',
  wordCountLabel: 'Word Count',
  essayPlaceholder: 'Compose your analytical essay response here...',
  submitEssayBtn: 'Submit Essay for Evaluation',
  submittingEssay: 'Evaluating essay dimensions, please wait...',

  scoreReportTitle: 'Official Score & Diagnostic Report',
  officialScoreReport: 'Official Standardized Assessment Transcript',
  totalScaledScore: 'Composite Scaled Score',
  scoreRange: 'Standard Scale: 400 – 1600',
  readingWritingScore: 'Reading & Language Score',
  mathSectionScore: 'Mathematics Score',
  rawCorrectLabel: 'Objective Correct',
  accuracyLabel: 'Accuracy',
  sectionScoreRange: 'Section Scale: 200 – 800',
  essayRubricTitle: 'Official Writing Evaluation (3 – 24 Scale)',
  essayReadingScore: 'Reading Comprehension',
  essayAnalysisScore: 'Analysis & Reasoning',
  essayWritingScore: 'Written Expression',
  compositeEssayScore: 'Composite Writing Score',
  demonstratedStrengths: 'Demonstrated Strengths',
  areasForGrowth: 'Areas for Growth',
  aiSuggestions: 'Diagnostic Recommendations',
  detailedFeedback: 'Detailed Evaluative Summary',
  submittedEssay: 'Candidate Essay Submission',
  detailedQuestionReview: 'Item-by-Item Review & Rationale',
  correctAnswerText: 'Official Answer',
  yourAnswerText: 'Your Response',
  statusCorrect: 'Correct',
  statusIncorrect: 'Incorrect',
  statusUnanswered: 'Unanswered',
  stepByStepExplanation: 'Step-by-Step Explanation',
  returnToDashboard: 'Return to Candidate Portal',
  exportPdfBtn: 'Export Official Transcript (PDF)',
  downloadTranscriptBtn: 'Download Official Admissions Transcript (.html / PDF)',
  printTranscriptBtn: 'Print Transcript / Save as PDF',
  exportJsonCertificate: 'Download Cryptographic Certificate (.json)',
  exportingPdf: 'Generating official transcript...',
  pdfVerificationNotice: 'This document contains an encrypted verification hash for direct university admissions and credential audit.',
  officialTranscript: 'OFFICIAL TEST TRANSCRIPT & ACADEMIC RECORD',
  verificationCodeLabel: 'Encrypted Verification Code',
  verificationInstructions: 'Official Boobk standardized score record. Authenticate by scanning QR code or validating security key.',
  admissionsNotice: 'FOR UNIVERSITY ADMISSIONS & ACADEMIC CREDENTIAL AUDITING',

  honorCodeTitle: 'Academic Integrity & Examination Security Agreement',
  honorCodeSubtitle: 'Carefully review and digitally sign the examination code of conduct before proceeding.',
  honorCodeRules: [
    'I certify that this examination will be completed solely by myself, without unauthorized aids, third-party assistance, AI tools, or external communication.',
    'I acknowledge that active security monitoring is enforced throughout this administration, logging focus switches, tab transitions, and anomalous behaviors.',
    'I agree to maintain strict confidentiality of all test materials and will not copy, reproduce, or disclose any content.',
    'I understand that any breach of integrity will result in immediate score cancellation and notification to academic institutions.',
  ],
  candidateSignatureLabel: 'Legal Candidate Full Name Certification',
  candidateNameConfirm: 'Candidate Name',
  honorCodeCheckbox: 'I have read, understood, and solemnly agree to uphold the Academic Integrity Policy',
  agreeAndProceedBtn: 'Sign Agreement & Proceed to Biometric Check',

  biometricVerificationTitle: 'Pre-Exam Security & Biometric Diagnostic',
  biometricSubtitle: 'To ensure examination integrity, please complete facial centering, acoustic microphone check, and digital pledge.',
  cameraCheckTitle: 'Candidate Facial Biometric Alignment',
  cameraCheckDesc: 'Look directly into the camera. Ensure face is centered within the reticle under adequate lighting.',
  faceDetected: 'Face Centered • Biometrics Verified (100%)',
  faceScanning: 'Scanning candidate biometrics and examination environment...',
  micCheckTitle: 'Acoustic Calibration & Spoken Oath',
  micCheckDesc: 'Please read the following integrity pledge aloud to calibrate the acoustic sensor:',
  pledgeText: 'I solemnly swear that I will take this examination with complete honesty and uphold academic integrity.',
  acousticVerified: 'Acoustic Sample Verified • Ambient Noise: Normal (Passed)',
  secTokenLabel: 'Security Proctor Clearance Token',
  biometricCompleteBtn: 'Verification Passed • Enter Examination',
  skipBiometricBtn: 'Apply for Hardware Verification Waiver & Continue',
  proctorActiveLabel: 'AI Biometric Proctor Active',
  gazeNormal: 'Gaze: Focused',
  audioActive: 'Audio: Normal',
  sandboxSecure: 'Anti-Cheat Sandbox: Locked',

  securityAlertTitle: 'Examination Locked: Security Violation Detected',
  proctorVerificationRequired: 'Proctor Clearance Required',
  violationDetected: 'Trigger Event',
  proctorGuidanceText: 'The examination has been temporarily paused. Present your candidate credentials to an administrator to obtain a clearance code.',
  enterAuthCode: 'Enter Proctor Clearance Code:',
  verifyAndResumeBtn: 'Authorize & Resume Exam',
  invalidCodeError: 'Invalid or expired authorization code. Please consult testing staff.',

  candidatePortal: 'Candidate Portal',
  welcomeCandidate: 'Welcome',
  availableExams: 'Available Standardized Exams',
  historyRecords: 'Examination History & Official Reports',
  startExamBtn: 'Start Exam',
  viewReportBtn: 'View Transcript',
  resumeExamBtn: 'Resume Exam',
  questionsCount: '{n} Questions',
  durationMinutes: '{n} Minutes',
  logoutBtn: 'Sign Out',
  adminPortalBtn: 'Admin Dashboard',
  preparingSession: 'Initializing examination environment and adaptive item bank...',

  questionTypes: {
    single_choice: 'Single Choice',
    multiple_choice: 'Multiple Choice',
    multiple_select: 'Multiple Select',
    true_false: 'True / False',
    fill_blank: 'Fill in the Blank (SPR)',
    calculation: 'Quantitative Calculation',
    ordering: 'Logical Sequence',
    matching: 'Item Matching',
    hotspot: 'Evidence Selection',
    cloze: 'Cloze Reading',
    open_short_answer: 'Short Response',
    essay: 'Analytical Essay',
  },
};

// Helper for other languages
function createLang(base: Partial<Translations>, overrides: Partial<Translations>): Translations {
  return { ...en, ...base, ...overrides } as Translations;
}

// 4. Spanish (Español)
const es: Translations = createLang(en, {
  langName: 'Español',
  platformName: 'Boobk',
  settings: 'Configuración',
  languageSelect: 'Seleccionar idioma',
  languageSelectDesc: 'Seleccione el idioma para la interfaz y el certificado de calificaciones.',
  loading: 'Cargando...',
  loadingItems: 'Cargando preguntas y entorno de examen seguro...',
  close: 'Cerrar',
  cancel: 'Cancelar',
  confirm: 'Confirmar',
  back: 'Anterior',
  next: 'Siguiente',
  save: 'Guardar',
  delete: 'Eliminar',
  networkError: 'Error de conexión',
  networkErrorDesc: 'No se puede conectar al servidor del examen. Revise su conexión a internet.',
  directions: 'Instrucciones',
  hideTimer: 'Ocultar',
  showTimer: 'Mostrar',
  timerHidden: 'Temporizador oculto',
  annotate: 'Resaltar',
  calculator: 'Calculadora',
  notes: 'Notas',
  markForReview: 'Marcar para revisión',
  saveAndExit: 'Guardar y salir',
  question: 'Pregunta {n}',
  of: 'de',
  submitExam: 'Enviar examen',
  confirmSubmitTitle: '¿Confirmar envío de examen?',
  confirmSubmitDesc: 'Una vez enviado, se calificarán las respuestas y se emitirá el certificado oficial con código de verificación.',
  readingWritingSection: 'Lectura y Redacción',
  mathSection: 'Matemáticas y Razonamiento Cuantitativo',
  essaySection: 'Ensayo Analítico',
  singleChoice: 'Opción simple',
  multiChoice: 'Opción múltiple',
  gridInChoice: 'Respuesta producida por el estudiante',
  fillBlankChoice: 'Llenar el espacio en blanco',
  calculationChoice: 'Cálculo cuantitativo',
  matchingChoice: 'Emparejamiento',
  trueFalseChoice: 'Verdadero / Falso',
  orderingChoice: 'Ordenamiento lógico',
  eliminateOption: 'Eliminar opción',
  clearHighlights: 'Borrar resaltado',
  enterMathAnswer: 'Ingrese el valor numérico...',
  clear: 'Borrar',
  backspace: 'Retroceso',
  scoreReportTitle: 'Informe Oficial de Calificaciones',
  officialScoreReport: 'Certificado Oficial de Examen Estandarizado',
  totalScaledScore: 'Puntuación Total Compuesta',
  scoreRange: 'Escala Oficial: 400 – 1600',
  readingWritingScore: 'Puntaje de Lectura y Redacción',
  mathSectionScore: 'Puntaje de Matemáticas',
  returnToDashboard: 'Volver al portal del estudiante',
  exportPdfBtn: 'Exportar Certificado Oficial (PDF)',
  downloadTranscriptBtn: 'Descargar Certificado Oficial (.html / PDF)',
  printTranscriptBtn: 'Imprimir Certificado / Guardar como PDF',
  officialTranscript: 'CERTIFICADO OFICIAL DE CALIFICACIONES',
  verificationCodeLabel: 'Código de Verificación Encriptado',
  honorCodeTitle: 'Acuerdo de Integridad Académica y Seguridad',
  candidateSignatureLabel: 'Firma electrónica del candidato (Nombre completo)',
  honorCodeCheckbox: 'He leído y acepto cumplir con el código de integridad académica',
  agreeAndProceedBtn: 'Firmar y proceder a la verificación biométrica',
  biometricVerificationTitle: 'Diagnóstico Biométrico y de Seguridad Previo al Examen',
  biometricSubtitle: 'Para garantizar la autenticidad del examen, realice la alineación facial y la prueba de micrófono.',
  faceDetected: 'Rostro Centrado • Biometría Verificada (100%)',
  biometricCompleteBtn: 'Verificación exitosa • Comenzar examen',
  skipBiometricBtn: 'Continuar mediante exención de hardware',
  proctorActiveLabel: 'Supervisión IA Activa',
});

// 5. French (Français)
const fr: Translations = createLang(en, {
  langName: 'Français',
  platformName: 'Boobk',
  settings: 'Paramètres',
  languageSelect: 'Sélectionner la langue',
  loading: 'Chargement en cours...',
  close: 'Fermer',
  cancel: 'Annuler',
  confirm: 'Confirmer',
  back: 'Précédent',
  next: 'Suivant',
  directions: 'Consignes',
  hideTimer: 'Masquer',
  showTimer: 'Afficher',
  calculator: 'Calculatrice',
  markForReview: 'Marquer pour révision',
  saveAndExit: 'Enregistrer et quitter',
  question: 'Question {n}',
  submitExam: 'Soumettre l’examen',
  scoreReportTitle: 'Relevé de Notes Officiel',
  officialScoreReport: 'Rapport Officiel d’Évaluation Standardisée',
  totalScaledScore: 'Score Global Échelonné',
  readingWritingScore: 'Score Lecture et Écriture',
  mathSectionScore: 'Score Mathématiques',
  exportPdfBtn: 'Exporter le relevé officiel (PDF)',
  downloadTranscriptBtn: 'Télécharger le relevé officiel (.html / PDF)',
  printTranscriptBtn: 'Imprimer le relevé / Enregistrer en PDF',
  honorCodeTitle: 'Engagement d’Intégrité Académique et de Sécurité',
  agreeAndProceedBtn: 'Signer et passer à la vérification biométrique',
  biometricVerificationTitle: 'Vérification Biométrique et Sécurité Pré-Examen',
  faceDetected: 'Visage Cadré • Biométrie Validée (100%)',
  biometricCompleteBtn: 'Vérification réussie • Commencer l’examen',
});

// 6. German (Deutsch)
const de: Translations = createLang(en, {
  langName: 'Deutsch',
  platformName: 'Boobk',
  settings: 'Einstellungen',
  languageSelect: 'Sprache auswählen',
  loading: 'Wird geladen...',
  close: 'Schließen',
  cancel: 'Abbrechen',
  confirm: 'Bestätigen',
  back: 'Zurück',
  next: 'Weiter',
  directions: 'Anweisungen',
  calculator: 'Taschenrechner',
  markForReview: 'Zur Überprüfung markieren',
  saveAndExit: 'Speichern und Verlassen',
  question: 'Frage {n}',
  submitExam: 'Prüfung abgeben',
  scoreReportTitle: 'Offizieller Prüfungsbericht',
  totalScaledScore: 'Gesamtpunktzahl',
  exportPdfBtn: 'Offizielles Zeugnis exportieren (PDF)',
  downloadTranscriptBtn: 'Offizielles Notenblatt herunterladen (.html / PDF)',
  printTranscriptBtn: 'Zeugnis drucken / Als PDF speichern',
  honorCodeTitle: 'Vereinbarung zur akademischen Integrität',
  agreeAndProceedBtn: 'Unterzeichnen & Zur biometrischen Prüfung',
  biometricVerificationTitle: 'Biometrische Prüfung vor Prüfungsbeginn',
  faceDetected: 'Gesicht zentriert • Biometrie verifiziert (100%)',
  biometricCompleteBtn: 'Prüfung bestanden • Prüfung starten',
});

// 7. Japanese (日本語)
const ja: Translations = createLang(en, {
  langName: '日本語',
  platformName: 'Boobk',
  settings: 'システム設定',
  languageSelect: '言語を選択',
  loading: '読み込み中...',
  loadingItems: '試験問題と厳正な試験環境を準備しています...',
  close: '閉じる',
  cancel: 'キャンセル',
  confirm: '確認',
  back: '前へ',
  next: '次へ',
  save: '保存',
  delete: '削除',
  networkError: 'ネットワーク接続エラー',
  directions: '指示事項',
  hideTimer: '非表示',
  showTimer: '表示',
  timerHidden: 'タイマー非表示中',
  annotate: 'ハイライト',
  calculator: '関数電卓',
  notes: 'メモ帳',
  markForReview: '見直しマーク',
  saveAndExit: '保存して退出',
  question: '第 {n} 問',
  of: '/',
  submitExam: '試験を提出する',
  confirmSubmitTitle: '試験を提出しますか？',
  readingWritingSection: '読解・言語セクション',
  mathSection: '数学・計算セクション',
  essaySection: '小論文・分析セクション',
  singleChoice: '単一選択問題',
  multiChoice: '複数選択問題',
  trueFalseChoice: '正誤問題 (True / False)',
  fillBlankChoice: '空欄補充問題',
  calculationChoice: '数値計算問題',
  matchingChoice: 'マッチング問題',
  orderingChoice: '順序並べ替え問題',
  scoreReportTitle: '公式成績証明書・能力診断レポート',
  officialScoreReport: '標準化試験 公式成績証明書',
  totalScaledScore: '総合換算スコア (Total Scaled Score)',
  scoreRange: '公式スコア尺度: 400 – 1600',
  readingWritingScore: '読解・言語スコア',
  mathSectionScore: '数学スコア',
  returnToDashboard: '受験者ポータルへ戻る',
  exportPdfBtn: '公式成績証明書を出力 (PDF)',
  downloadTranscriptBtn: '公式成績証明書をダウンロード (.html / PDF)',
  printTranscriptBtn: '成績証明書を印刷 / PDF保存',
  officialTranscript: '公式学術能力試験 成績証明書 (OFFICIAL TRANSCRIPT)',
  verificationCodeLabel: '暗号化検証コード',
  honorCodeTitle: '学術的誠実性および試験規律に関する同意書',
  candidateSignatureLabel: '受験者氏名署名 (電子署名)',
  honorCodeCheckbox: '上記の内容を理解し、誠実に試験を受験することに同意します',
  agreeAndProceedBtn: '同意して生体認証・環境確認へ進む',
  biometricVerificationTitle: '試験前セキュリティ＆生体認証診断',
  biometricSubtitle: '試験の厳正性を保つため、顔認識およびマイクの音響キャリブレーションを行ってください。',
  faceDetected: '顔認識完了 • 生体認証確認済み (100%)',
  pledgeText: '私は試験規律を遵守し、自らの力で誠実に受験することを誓います。',
  biometricCompleteBtn: '確認完了 • 本試験を開始する',
  skipBiometricBtn: '機器免除申請を行って試験へ進む',
  proctorActiveLabel: 'AI不正防止監視システム稼働中',
});

// 8. Korean (한국어)
const ko: Translations = createLang(en, {
  langName: '한국어',
  platformName: 'Boobk',
  settings: '시스템 설정',
  languageSelect: '언어 선택',
  loading: '로딩 중...',
  close: '닫기',
  cancel: '취소',
  confirm: '확인',
  back: '이전',
  next: '다음',
  directions: '시험 안내',
  hideTimer: '숨기기',
  showTimer: '표시',
  calculator: '공학용 계산기',
  markForReview: '검토 표시',
  saveAndExit: '저장 후 나가기',
  question: '{n}번 문항',
  submitExam: '시험 제출',
  confirmSubmitTitle: '시험을 제출하시겠습니까?',
  scoreReportTitle: '공식 성적표 및 역량 진단 보고서',
  officialScoreReport: '표준화 시험 공식 성적 증명서',
  totalScaledScore: '종합 환산 점수 (Total Scaled Score)',
  readingWritingScore: '읽기 및 언어 영역 점수',
  mathSectionScore: '수학 영역 점수',
  returnToDashboard: '수험생 홈으로 돌아가기',
  exportPdfBtn: '공식 성적표 내보내기 (PDF)',
  downloadTranscriptBtn: '공식 성적표 다운로드 (.html / PDF)',
  printTranscriptBtn: '성적표 인쇄 / PDF로 저장',
  honorCodeTitle: '학업적 정직성 및 시험 보안 서약서',
  agreeAndProceedBtn: '서약 완료 및 생체 인증 단계로 이동',
  biometricVerificationTitle: '시험 전 보안 환경 및 생체 인증 진단',
  faceDetected: '얼굴 중앙 정렬 완료 • 생체 인증 확인 (100%)',
  biometricCompleteBtn: '인증 완료 • 본 시험 시작',
});

// 9. Portuguese (Português)
const pt: Translations = createLang(en, {
  langName: 'Português',
  platformName: 'Boobk',
  settings: 'Configurações',
  languageSelect: 'Selecionar Idioma',
  loading: 'Carregando...',
  close: 'Fechar',
  cancel: 'Cancelar',
  confirm: 'Confirmar',
  back: 'Anterior',
  next: 'Próximo',
  directions: 'Instruções',
  calculator: 'Calculadora',
  markForReview: 'Marcar para Revisão',
  saveAndExit: 'Salvar e Sair',
  question: 'Questão {n}',
  submitExam: 'Enviar Prova',
  scoreReportTitle: 'Relatório Oficial de Desempenho',
  totalScaledScore: 'Pontuação Total Composta',
  exportPdfBtn: 'Exportar Histórico Oficial (PDF)',
  downloadTranscriptBtn: 'Baixar Histórico Oficial (.html / PDF)',
  printTranscriptBtn: 'Imprimir Histórico / Salvar em PDF',
  honorCodeTitle: 'Termo de Integridade Acadêmica e Segurança',
  agreeAndProceedBtn: 'Assinar e Prosseguir para Verificação Biométrica',
  faceDetected: 'Rosto Centralizado • Biometria Verificada (100%)',
  biometricCompleteBtn: 'Verificação Aprovada • Iniciar Exame',
});

// 10. Russian (Русский)
const ru: Translations = createLang(en, {
  langName: 'Русский',
  platformName: 'Boobk',
  settings: 'Настройки системы',
  languageSelect: 'Выбрать язык интерфейса',
  loading: 'Загрузка...',
  close: 'Закрыть',
  cancel: 'Отмена',
  confirm: 'Подтвердить',
  back: 'Назад',
  next: 'Далее',
  directions: 'Инструкции',
  calculator: 'Калькулятор',
  markForReview: 'Отметить для проверки',
  saveAndExit: 'Сохранить и выйти',
  question: 'Вопрос {n}',
  submitExam: 'Завершить экзамен',
  scoreReportTitle: 'Официальный отчет о результатах',
  totalScaledScore: 'Общий балл',
  exportPdfBtn: 'Экспорт официального сертификата (PDF)',
  downloadTranscriptBtn: 'Скачать официальный транскрипт (.html / PDF)',
  printTranscriptBtn: 'Распечатать / Сохранить в PDF',
  honorCodeTitle: 'Соглашение об академической честности',
  agreeAndProceedBtn: 'Подписать и перейти к биометрии',
  faceDetected: 'Лицо распознано • Биометрия подтверждена (100%)',
  biometricCompleteBtn: 'Проверка пройдена • Начать экзамен',
});

// 11. Arabic (العربية)
const ar: Translations = createLang(en, {
  langName: 'العربية',
  platformName: 'Boobk',
  settings: 'إعدادات النظام',
  languageSelect: 'اختيار لغة الواجهة',
  loading: 'جار التحميل...',
  close: 'إغلاق',
  cancel: 'إلغاء',
  confirm: 'تأكيد',
  back: 'السابق',
  next: 'التالي',
  directions: 'التعليمات',
  calculator: 'الحاسبة العلمية',
  markForReview: 'تعليم للمراجعة',
  saveAndExit: 'حفظ وخروج',
  question: 'السؤال {n}',
  submitExam: 'تسليم الاختبار',
  scoreReportTitle: 'تقرير الدرجات والشهادة الرسمية',
  totalScaledScore: 'الدرجة الكلية المعيارية',
  exportPdfBtn: 'تصدير السجل الرسمي (PDF)',
  downloadTranscriptBtn: 'تنزيل السجل الأكاديمي الرسمي (.html / PDF)',
  printTranscriptBtn: 'طباعة السجل / حفظ كملف PDF',
  honorCodeTitle: 'ميثاق النزاهة الأكاديمية وأمان الاختبار',
  agreeAndProceedBtn: 'الموافقة والانتقال إلى التحقق البيومتري',
  faceDetected: 'تم محاذاة الوجه • تم التحقق البيومتري بنجاح (100%)',
  biometricCompleteBtn: 'تم التحقق بنجاح • بدء الاختبار',
});

// 12. Italian (Italiano)
const it: Translations = createLang(en, {
  langName: 'Italiano',
  platformName: 'Boobk',
  settings: 'Impostazioni',
  languageSelect: 'Seleziona Lingua',
  loading: 'Caricamento...',
  close: 'Chiudi',
  cancel: 'Annulla',
  confirm: 'Conferma',
  back: 'Indietro',
  next: 'Avanti',
  directions: 'Istruzioni',
  calculator: 'Calcolatrice',
  markForReview: 'Contrassegna per revisione',
  saveAndExit: 'Salva ed esci',
  question: 'Domanda {n}',
  submitExam: 'Invia esame',
  scoreReportTitle: 'Certificato Ufficiale dei Risultati',
  totalScaledScore: 'Punteggio Totale',
  exportPdfBtn: 'Esporta certificato (PDF)',
  downloadTranscriptBtn: 'Scarica transcript ufficiale (.html / PDF)',
  printTranscriptBtn: 'Stampa transcript / Salva in PDF',
  honorCodeTitle: 'Accordo di Integrità Accademica',
  agreeAndProceedBtn: 'Firma e procedi alla verifica biometrica',
  faceDetected: 'Viso Rilevato • Biometria Verificata (100%)',
  biometricCompleteBtn: 'Verifica superata • Inizia esame',
});

// 13. Vietnamese (Tiếng Việt)
const vi: Translations = createLang(en, {
  langName: 'Tiếng Việt',
  platformName: 'Boobk',
  settings: 'Cài đặt hệ thống',
  languageSelect: 'Chọn ngôn ngữ giao diện',
  loading: 'Đang tải...',
  close: 'Đóng',
  cancel: 'Hủy',
  confirm: 'Xác nhận',
  back: 'Câu trước',
  next: 'Câu tiếp',
  directions: 'Hướng dẫn thi',
  calculator: 'Máy tính khoa học',
  markForReview: 'Đánh dấu xem lại',
  saveAndExit: 'Lưu và thoát',
  question: 'Câu hỏi {n}',
  submitExam: 'Nộp bài thi',
  scoreReportTitle: 'Bảng Điểm & Báo Cáo Đánh Giá Chính Thức',
  totalScaledScore: 'Tổng Điểm Chuẩn Hóa',
  exportPdfBtn: 'Xuất Bảng Điểm Chính Thức (PDF)',
  downloadTranscriptBtn: 'Tải Bảng Điểm Đại Học (.html / PDF)',
  printTranscriptBtn: 'In Bảng Điểm / Lưu dưới dạng PDF',
  honorCodeTitle: 'Cam Kết Liêm Chính Học Thuật & Bảo Mật Phòng Thi',
  agreeAndProceedBtn: 'Ký Cam Kết & Tiến Hành Xác Thực Sinh Trắc Học',
  faceDetected: 'Khuôn Mặt Đã Khớp • Xác Thực Sinh Trắc Thành Công (100%)',
  biometricCompleteBtn: 'Hoàn Tất Xác Thực • Bắt Đầu Làm Bài',
});

// 14. Indonesian (Bahasa Indonesia)
const id: Translations = createLang(en, {
  langName: 'Bahasa Indonesia',
  platformName: 'Boobk',
  settings: 'Pengaturan Sistem',
  languageSelect: 'Pilih Bahasa Tampilan',
  loading: 'Memuat...',
  close: 'Tutup',
  cancel: 'Batal',
  confirm: 'Konfirmasi',
  back: 'Sebelumnya',
  next: 'Berikutnya',
  directions: 'Petunjuk Ujian',
  calculator: 'Kalkulator Ilmiah',
  markForReview: 'Tandai untuk Ditinjau',
  saveAndExit: 'Simpan dan Keluar',
  question: 'Soal {n}',
  submitExam: 'Kirim Ujian',
  scoreReportTitle: 'Transkrip Nilai Resmi & Laporan Diagnostik',
  totalScaledScore: 'Skor Total Komposit',
  exportPdfBtn: 'Ekspor Transkrip Resmi (PDF)',
  downloadTranscriptBtn: 'Unduh Transkrip Nilai Resmi (.html / PDF)',
  printTranscriptBtn: 'Cetak Transkrip / Simpan sebagai PDF',
  honorCodeTitle: 'Pakta Integritas Akademik & Keamanan Ujian',
  agreeAndProceedBtn: 'Setujui & Lanjutkan ke Verifikasi Biometrik',
  faceDetected: 'Wajah Terpusat • Biometrik Terverifikasi (100%)',
  biometricCompleteBtn: 'Verifikasi Berhasil • Mulai Ujian',
});

// 15. Thai (ภาษาไทย)
const th: Translations = createLang(en, {
  langName: 'ภาษาไทย',
  platformName: 'Boobk',
  settings: 'ตั้งค่าระบบ',
  languageSelect: 'เลือกภาษา',
  loading: 'กำลังโหลด...',
  close: 'ปิด',
  cancel: 'ยกเลิก',
  confirm: 'ยืนยัน',
  back: 'ก่อนหน้า',
  next: 'ถัดไป',
  directions: 'คำแนะนำการสอบ',
  calculator: 'เครื่องคิดเลขวิทยาศาสตร์',
  markForReview: 'ทำเครื่องหมายทบทวน',
  saveAndExit: 'บันทึกและออก',
  question: 'ข้อที่ {n}',
  submitExam: 'ส่งข้อสอบ',
  scoreReportTitle: 'ใบรายงานผลคะแนนอย่างเป็นทางการ',
  totalScaledScore: 'คะแนนรวมมาตรฐาน',
  exportPdfBtn: 'ส่งออกใบรายงานผล (PDF)',
  downloadTranscriptBtn: 'ดาวน์โหลดใบรายงานผลคะแนน (.html / PDF)',
  printTranscriptBtn: 'พิมพ์ใบรายงานผล / บันทึกเป็น PDF',
  honorCodeTitle: 'ข้อตกลงความซื่อสัตย์ทางวิชาการและการรักษาความปลอดภัย',
  agreeAndProceedBtn: 'ลงนามข้อตกลงและดำเนินการตรวจสอบไบโอเมตริกซ์',
  faceDetected: 'ตรวจพบใบหน้าตรงกลาง • ยืนยันข้อมูลไบโอเมตริกซ์สำเร็จ (100%)',
  biometricCompleteBtn: 'ยืนยันสำเร็จ • เริ่มต้นการสอบ',
});

// 16. Turkish (Türkçe)
const tr: Translations = createLang(en, {
  langName: 'Türkçe',
  platformName: 'Boobk',
  settings: 'Sistem Ayarları',
  languageSelect: 'Arayüz Dilini Seçin',
  loading: 'Yükleniyor...',
  close: 'Kapat',
  cancel: 'İptal',
  confirm: 'Onayla',
  back: 'Önceki',
  next: 'Sonraki',
  directions: 'Sınav Yönergeleri',
  calculator: 'Bilimsel Hesap Makinesi',
  markForReview: 'İnceleme İçin İşaretle',
  saveAndExit: 'Kaydet ve Çık',
  question: 'Soru {n}',
  submitExam: 'Sınavı Tamamla',
  scoreReportTitle: 'Resmi Sınav Sonuç Belgesi',
  totalScaledScore: 'Toplam Ölçekli Puan',
  exportPdfBtn: 'Resmi Sonuç Belgesini Dışa Aktar (PDF)',
  downloadTranscriptBtn: 'Resmi Üniversite Transkriptini İndir (.html / PDF)',
  printTranscriptBtn: 'Transkripti Yazdır / PDF Olarak Kaydet',
  honorCodeTitle: 'Akademik Dürüstlük ve Sınav Güvenlik Sözleşmesi',
  agreeAndProceedBtn: 'Sözleşmeyi İmzala ve Biyometrik Doğrulamaya Geç',
  faceDetected: 'Yüz Hizalandı • Biyometrik Doğrulama Başarılı (100%)',
  biometricCompleteBtn: 'Doğrulama Başarılı • Sınava Başla',
});

export const TRANSLATIONS_MAP: Record<Locale, Translations> = {
  zh,
  zh_TW,
  en,
  es,
  fr,
  de,
  ja,
  ko,
  pt,
  ru,
  ar,
  it,
  vi,
  id,
  th,
  tr,
};

interface I18nContextType {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: Translations;
}

const I18nContext = createContext<I18nContextType>({
  locale: 'zh',
  setLocale: () => {},
  t: zh,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem('boobk_exam_locale') as Locale;
      if (saved && TRANSLATIONS_MAP[saved]) return saved;
    } catch {}
    return 'zh';
  });

  const setLocale = (newLoc: Locale) => {
    setLocaleState(newLoc);
    try {
      localStorage.setItem('boobk_exam_locale', newLoc);
    } catch {}
  };

  const t = TRANSLATIONS_MAP[locale] || zh;

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => useContext(I18nContext);
