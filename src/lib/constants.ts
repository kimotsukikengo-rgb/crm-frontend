export const ISSUE_CATEGORIES = [
  { value: "集客", label: "集客", color: "bg-blue-100 text-blue-800" },
  { value: "採用", label: "採用", color: "bg-green-100 text-green-800" },
  { value: "DX", label: "DX", color: "bg-purple-100 text-purple-800" },
  { value: "コスト削減", label: "コスト削減", color: "bg-orange-100 text-orange-800" },
  { value: "業務効率化", label: "業務効率化", color: "bg-teal-100 text-teal-800" },
  { value: "マーケティング", label: "マーケティング", color: "bg-pink-100 text-pink-800" },
  { value: "その他", label: "その他", color: "bg-gray-100 text-gray-800" },
] as const;

export const PRIORITY_LEVELS = [
  { value: "高", label: "高", color: "bg-red-100 text-red-800" },
  { value: "中", label: "中", color: "bg-yellow-100 text-yellow-800" },
  { value: "低", label: "低", color: "bg-green-100 text-green-800" },
] as const;

export const DEAL_STAGES = [
  { value: "初回", label: "初回", color: "bg-slate-100 text-slate-800" },
  { value: "提案", label: "提案", color: "bg-blue-100 text-blue-800" },
  { value: "交渉", label: "交渉", color: "bg-amber-100 text-amber-800" },
  { value: "受注", label: "受注", color: "bg-green-100 text-green-800" },
  { value: "失注", label: "失注", color: "bg-red-100 text-red-800" },
  { value: "停止", label: "停止", color: "bg-gray-100 text-gray-800" },
] as const;

export const INTERACTION_CHANNELS = [
  { value: "メール", label: "メール", icon: "Mail" },
  { value: "電話", label: "電話", icon: "Phone" },
  { value: "MTG", label: "MTG", icon: "Users" },
  { value: "SNS", label: "SNS", icon: "MessageCircle" },
  { value: "チャット", label: "チャット", icon: "MessageSquare" },
  { value: "その他", label: "その他", icon: "MoreHorizontal" },
] as const;

export const FOLLOWUP_REASONS = [
  { value: "検討中", label: "検討中" },
  { value: "時期未定", label: "時期未定" },
  { value: "予算待ち", label: "予算待ち" },
  { value: "担当者不在", label: "担当者不在" },
  { value: "情報収集中", label: "情報収集中" },
  { value: "その他", label: "その他" },
] as const;

export const TASK_STATUSES = [
  { value: "未対応", label: "未対応" },
  { value: "完了", label: "完了" },
] as const;

export const FOLLOWUP_STATUSES = [
  { value: "待機", label: "待機" },
  { value: "完了", label: "完了" },
  { value: "スヌーズ", label: "スヌーズ" },
] as const;

export type IssueCategory = (typeof ISSUE_CATEGORIES)[number]["value"];
export type PriorityLevel = (typeof PRIORITY_LEVELS)[number]["value"];
export type DealStage = (typeof DEAL_STAGES)[number]["value"];
export type InteractionChannel = (typeof INTERACTION_CHANNELS)[number]["value"];
export type FollowupReason = (typeof FOLLOWUP_REASONS)[number]["value"];
export type TaskStatus = (typeof TASK_STATUSES)[number]["value"];
export type FollowupStatus = (typeof FOLLOWUP_STATUSES)[number]["value"];
