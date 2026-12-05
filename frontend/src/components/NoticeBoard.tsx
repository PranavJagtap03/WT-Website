import React, { useState, useEffect } from "react";
import {
  NoticeItem,
  NoticeCategory,
  getPublicNotices,
  subscribeToNotices,
} from "../services/noticesService";
import { Calendar, MapPin, AlertCircle, X, ChevronRight, Pin } from "lucide-react";

export function PushPinIcon({
  color = "#e11d48",
  size = 28,
  className = "",
}: {
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <filter id={`pin-shadow-${color.replace('#','')}`} x="-20%" y="-20%" width="150%" height="150%">
          <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="#000000" floodOpacity="0.25" />
        </filter>
      </defs>
      {/* Metal needle */}
      <path
        d="M16 19L16 29"
        stroke="#475569"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Pin Body */}
      <g filter={`url(#pin-shadow-${color.replace('#','')})`}>
        {/* Top Rim */}
        <ellipse cx="16" cy="6" rx="7" ry="2.5" fill={color} />
        <ellipse cx="16" cy="6" rx="5.5" ry="1.8" fill="#ffffff" fillOpacity="0.35" />
        {/* Middle Taper */}
        <path
          d="M9.5 6.5C9.5 10 13 11.5 13 14H19C19 11.5 22.5 10 22.5 6.5H9.5Z"
          fill={color}
        />
        {/* Lower Base Ring */}
        <ellipse cx="16" cy="14" rx="4.5" ry="1.5" fill="#1e293b" fillOpacity="0.3" />
        <ellipse cx="16" cy="13.5" rx="4.5" ry="1.5" fill={color} />
        {/* Highlight sheen */}
        <path
          d="M14 7C14 9.5 15.5 10.5 15.5 12"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
      </g>
    </svg>
  );
}

export function getCategoryBadgeClass(category: NoticeCategory): {
  pillClass: string;
  pinColor: string;
} {
  switch (category) {
    case "Urgent":
      return { pillClass: "notice-pill--urgent", pinColor: "#e11d48" };
    case "Admission":
      return { pillClass: "notice-pill--admission", pinColor: "#d97706" };
    case "Holiday":
      return { pillClass: "notice-pill--holiday", pinColor: "#16a34a" };
    case "Trip":
      return { pillClass: "notice-pill--trip", pinColor: "#9333ea" };
    case "Event":
      return { pillClass: "notice-pill--event", pinColor: "#0284c7" };
    case "Reminder":
    default:
      return { pillClass: "notice-pill--reminder", pinColor: "#1f2a44" };
  }
}

export function formatDateString(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function NoticeBoardSection() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeNotice, setActiveNotice] = useState<NoticeItem | null>(null);

  const loadNotices = () => {
    setNotices(getPublicNotices());
  };

  useEffect(() => {
    loadNotices();
    return subscribeToNotices(loadNotices);
  }, []);

  const categories = ["All", "Admission", "Holiday", "Event", "Trip", "Urgent"];

  const filteredNotices = notices.filter((n) => {
    if (selectedCategory === "All") return true;
    return n.category === selectedCategory;
  });

  return (
    <section className="section notice-board-section" id="notice-board">
      <div className="shell">
        <div className="section-title">
          <span className="eyebrow">School Announcements</span>
          <h2>Official Notice Board &amp; Circulars</h2>
          <p>
            Stay updated with current circulars, holiday notices, admission
            schedules, and campus events directly from the Principal&apos;s desk.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="notice-board-filters" role="tablist">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`notice-filter-btn ${
                selectedCategory === cat ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === "All" ? "All Notices" : cat}
            </button>
          ))}
        </div>

        {/* Cork Board Container */}
        <div className="cork-board-frame">
          <div className="cork-board-surface">
            {filteredNotices.length === 0 ? (
              <div className="cork-empty-state">
                <AlertCircle size={36} color="var(--muted)" />
                <h4>No notices found in this category</h4>
                <p>Please check other categories or visit again soon.</p>
              </div>
            ) : (
              <div className="cork-board-grid">
                {filteredNotices.map((notice, idx) => {
                  const { pillClass, pinColor } = getCategoryBadgeClass(
                    notice.category
                  );
                  return (
                    <article
                      key={notice.id}
                      className={`cork-note-card ${
                        notice.pinned ? "cork-note-card--pinned" : ""
                      } cork-note-card--tilt-${(idx % 3) + 1}`}
                      onClick={() => setActiveNotice(notice)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveNotice(notice);
                        }
                      }}
                      role="button"
                      aria-label={`View notice: ${notice.title}`}
                    >
                      {/* Pushpin at top center */}
                      <div className="cork-note-pin-wrap">
                        <PushPinIcon color={pinColor} size={28} />
                      </div>

                      {/* Header tags: Category & Pinned badge */}
                      <div className="cork-note-header">
                        <span className={`notice-pill ${pillClass}`}>
                          {notice.category}
                        </span>
                        {notice.pinned && (
                          <span className="cork-pinned-badge">
                            <Pin size={11} /> Pinned
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="cork-note-title">{notice.title}</h3>

                      {/* Content snippet */}
                      <p className="cork-note-snippet">{notice.content}</p>

                      {/* Meta footer: Branch & Date */}
                      <div className="cork-note-footer">
                        <span className="cork-note-meta">
                          <MapPin size={13} /> {notice.branch}
                        </span>
                        <span className="cork-note-meta">
                          <Calendar size={13} /> {formatDateString(notice.publishDate)}
                        </span>
                      </div>

                      <div className="cork-note-readmore">
                        <span>Read Circular</span>
                        <ChevronRight size={14} />
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full Notice Modal */}
      {activeNotice && (
        <div
          className="notice-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveNotice(null);
          }}
        >
          <div className="notice-modal-card">
            <div className="notice-modal-header">
              <div className="notice-modal-header-meta">
                <span
                  className={`notice-pill ${
                    getCategoryBadgeClass(activeNotice.category).pillClass
                  }`}
                >
                  {activeNotice.category}
                </span>
                <span className="notice-modal-branch">
                  <MapPin size={14} /> {activeNotice.branch}
                </span>
                <span className="notice-modal-date">
                  <Calendar size={14} /> {formatDateString(activeNotice.publishDate)}
                </span>
              </div>
              <button
                type="button"
                className="notice-modal-close"
                onClick={() => setActiveNotice(null)}
                aria-label="Close notice modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="notice-modal-body">
              <h2 id="notice-modal-title">{activeNotice.title}</h2>
              <div className="notice-modal-divider" />
              <p className="notice-modal-content">{activeNotice.content}</p>
            </div>

            <div className="notice-modal-footer">
              <div className="notice-modal-sign">
                <strong>{activeNotice.authorRole || "Principal"}</strong>
                <span>Genius Champ&apos;s Pre-School</span>
              </div>
              <button
                type="button"
                className="button button--primary"
                onClick={() => setActiveNotice(null)}
              >
                Close Notice
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
