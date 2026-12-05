import { content as c } from "../content";

const EVENT_FEEDBACK_UPDATED = "gc-feedback-store-updated";

export type FeedbackDisplayStyle = "First name + initial" | "Initials only" | "Anonymous";
export type FeedbackStatus = "Published" | "Hidden";

export interface ParentFeedbackItem {
  id: string;
  displayName: string;
  displayStyle: FeedbackDisplayStyle;
  classLabel?: string;
  branch: string;
  rating: number;
  text: string;
  date: string;
  status: FeedbackStatus;
  pinned: boolean;
  order: number;
  parentName?: string;
  feedbackText?: string;
  childClass?: string;
  photoUrl?: string;
}

export interface AddFeedbackInput {
  displayName?: string;
  parentName?: string;
  displayStyle?: FeedbackDisplayStyle;
  classLabel?: string;
  childClass?: string;
  branch: string;
  rating: number;
  text?: string;
  feedbackText?: string;
  photoUrl?: string;
  date?: string;
  status?: FeedbackStatus;
  pinned?: boolean;
  order?: number;
}

function createInitialFeedback(): ParentFeedbackItem[] {
  return [
    {
      id: "starter-1",
      displayName: "Ananya D.",
      displayStyle: "First name + initial",
      classLabel: "Nursery",
      branch: "Bharti Vidyapeeth",
      rating: 5,
      text: c.testimonials.items[0]?.quote || "",
      date: "2026-10-15",
      status: "Published",
      pinned: true,
      order: 1,
    },
    {
      id: "starter-2",
      displayName: "Rohit K.",
      displayStyle: "First name + initial",
      classLabel: "Junior KG",
      branch: "Ambegaon",
      rating: 5,
      text: c.testimonials.items[1]?.quote || "",
      date: "2026-10-18",
      status: "Published",
      pinned: false,
      order: 2,
    },
    {
      id: "starter-3",
      displayName: "Sneha P.",
      displayStyle: "First name + initial",
      classLabel: "Senior KG",
      branch: "Bharti Vidyapeeth",
      rating: 5,
      text: c.testimonials.items[2]?.quote || "",
      date: "2026-10-20",
      status: "Published",
      pinned: false,
      order: 3,
    },
    {
      id: "starter-4",
      displayName: "Vikram J.",
      displayStyle: "First name + initial",
      classLabel: "Play Group",
      branch: "Bharti Vidyapeeth",
      rating: 5,
      text: c.testimonials.items[3]?.quote || "",
      date: "2026-10-22",
      status: "Published",
      pinned: false,
      order: 4,
    },
  ];
}

let feedbackStore: ParentFeedbackItem[] = createInitialFeedback();

function notifyUpdate(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_FEEDBACK_UPDATED));
  }
}

export function formatDisplayName(fullName: string, style: FeedbackDisplayStyle): string {
  const trimmed = (fullName || "").trim();
  if (!trimmed || style === "Anonymous") {
    return "Proud Preschool Parent";
  }

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (style === "Initials only") {
    return parts.map((p) => `${p[0]?.toUpperCase()}.`).join(" ");
  }

  const first = parts[0];
  const lastInitial = parts.length > 1 ? ` ${parts[parts.length - 1][0]?.toUpperCase()}.` : "";
  return `${first}${lastInitial}`;
}

export async function listFeedback(options?: {
  publishedOnly?: boolean;
  branch?: string;
  search?: string;
}): Promise<ParentFeedbackItem[]> {
  let items = [...feedbackStore];
  if (options?.publishedOnly) {
    items = items.filter((f) => f.status === "Published");
  }
  if (options?.branch && options.branch !== "All" && options.branch !== "All Branches") {
    items = items.filter((f) => f.branch === options.branch || f.branch === "All Branches");
  }
  if (options?.search && options.search.trim()) {
    const q = options.search.trim().toLowerCase();
    items = items.filter(
      (f) =>
        f.displayName.toLowerCase().includes(q) ||
        f.text.toLowerCase().includes(q) ||
        (f.classLabel || "").toLowerCase().includes(q)
    );
  }
  return items.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return (a.order ?? 999) - (b.order ?? 999);
  });
}

export async function addFeedback(item: AddFeedbackInput): Promise<ParentFeedbackItem> {
  const style = item.displayStyle || "First name + initial";
  const displayName = formatDisplayName(item.displayName || item.parentName || "", style);
  const text = (item.text || item.feedbackText || "").trim().substring(0, 300);
  const classLabel = item.classLabel || item.childClass || "";
  const created: ParentFeedbackItem = {
    id: `fb-${Date.now()}`,
    displayName,
    displayStyle: style,
    classLabel,
    branch: item.branch || "All Branches",
    rating: Math.max(1, Math.min(5, item.rating || 5)),
    text,
    date: item.date || new Date().toISOString().split("T")[0],
    status: item.status === "Hidden" ? "Hidden" : "Published",
    pinned: Boolean(item.pinned),
    order: item.order ?? feedbackStore.length + 1,
    photoUrl: item.photoUrl,
    parentName: displayName,
    feedbackText: text,
    childClass: classLabel,
  };
  feedbackStore = [...feedbackStore, created];
  notifyUpdate();
  return created;
}

export async function updateFeedback(
  id: string,
  updates: Partial<AddFeedbackInput & { status?: FeedbackStatus; pinned?: boolean; order?: number }>
): Promise<void> {
  feedbackStore = feedbackStore.map((item) => (item.id === id ? { ...item, ...updates } : item));
  notifyUpdate();
}

export async function removeFeedback(id: string): Promise<boolean> {
  feedbackStore = feedbackStore.filter((item) => item.id !== id);
  notifyUpdate();
  return true;
}

export async function reorderFeedback(orderedIds: string[]): Promise<boolean> {
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  feedbackStore = feedbackStore.map((item) => ({
    ...item,
    order: orderMap.get(item.id) ?? item.order,
  }));
  notifyUpdate();
  return true;
}

export async function importStarterTestimonials(): Promise<{ count: number; message: string }> {
  if (feedbackStore.length > 0) {
    return {
      count: 0,
      message: "Starter testimonials are already loaded.",
    };
  }
  feedbackStore = createInitialFeedback();
  notifyUpdate();
  return {
    count: feedbackStore.length,
    message: `Loaded ${feedbackStore.length} starter testimonials.`,
  };
}

export function subscribeToFeedbackUpdates(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(EVENT_FEEDBACK_UPDATED, handler);
  return () => {
    window.removeEventListener(EVENT_FEEDBACK_UPDATED, handler);
  };
}
