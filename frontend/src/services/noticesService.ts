export type NoticeCategory =
  | "Admission"
  | "Holiday"
  | "Event"
  | "Urgent"
  | "Reminder"
  | "Trip";

export type NoticeAudience = "public" | "parents" | "staff";

export type NoticeBranch =
  | "All branches"
  | "Bharti Vidyapeeth"
  | "Ambegaon";

export interface NoticeItem {
  id: string;
  title: string;
  content: string;
  category: NoticeCategory;
  audience: NoticeAudience;
  branch: NoticeBranch;
  publishDate: string;
  expiryDate?: string;
  pinned: boolean;
  status?: "Published" | "Draft";
  createdAt: string;
  authorRole?: string;
  authorName?: string;
}

const EVENT_KEY = "gc-notices-updated";
let noticesStore: NoticeItem[] = [];

function dispatchNoticesUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_KEY, { detail: noticesStore }));
  }
}

export function getAllNotices(): NoticeItem[] {
  return [...noticesStore].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime();
  });
}

export function getPublicNotices(branchFilter?: string): NoticeItem[] {
  const today = new Date().toISOString().split("T")[0];
  return getAllNotices().filter((n) => {
    if (n.audience !== "public") return false;
    if (n.status && n.status !== "Published") return false;
    if (n.expiryDate && n.expiryDate < today) return false;
    if (branchFilter && branchFilter !== "All branches" && n.branch !== "All branches" && n.branch !== branchFilter) {
      return false;
    }
    return true;
  });
}

export function addNotice(item: Omit<NoticeItem, "id" | "createdAt">): NoticeItem {
  const newNotice: NoticeItem = {
    ...item,
    id: `notice-${Date.now()}`,
    status: item.status || "Published",
    createdAt: new Date().toISOString(),
  };
  noticesStore = [newNotice, ...noticesStore];
  dispatchNoticesUpdated();
  return newNotice;
}

export function updateNotice(id: string, updates: Partial<NoticeItem>): NoticeItem | null {
  const existing = noticesStore.find((n) => n.id === id);
  if (!existing) return null;
  const updated = { ...existing, ...updates };
  noticesStore = noticesStore.map((n) => (n.id === id ? updated : n));
  dispatchNoticesUpdated();
  return updated;
}

export function deleteNotice(id: string): boolean {
  const next = noticesStore.filter((n) => n.id !== id);
  if (next.length === noticesStore.length) return false;
  noticesStore = next;
  dispatchNoticesUpdated();
  return true;
}

export function togglePinNotice(id: string): boolean {
  const existing = noticesStore.find((n) => n.id === id);
  if (!existing) return false;
  noticesStore = noticesStore.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
  dispatchNoticesUpdated();
  return true;
}

export function subscribeToNotices(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(EVENT_KEY, handler);
  return () => {
    window.removeEventListener(EVENT_KEY, handler);
  };
}
