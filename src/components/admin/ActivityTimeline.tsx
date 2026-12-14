import { Activity } from "lucide-react";
import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "../ui/timeline";

export type ActivityTimelineItem = {
  id: number;
  title: string;
  detail: string | null;
  actor_name: string | null;
  created_at: string;
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" });

function formatTimestamp(value: string | null) {
  if (!value) return "—";
  const date = new Date(value.slice(0, 10) + "T00:00:00");
  const dateText = Number.isNaN(date.getTime())
    ? value
    : dateFormatter.format(date);
  const time = value.slice(11, 16);
  return time ? dateText + ", " + time : dateText;
}

export function ActivityTimeline({
  items,
  emptyMessage = "Belum ada aktivitas.",
}: {
  items: ActivityTimelineItem[];
  emptyMessage?: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-500">{emptyMessage}</p>;
  }

  return (
    <Timeline defaultValue={items.length} className="ps-2">
      {items.map((item, index) => (
        <TimelineItem key={item.id} step={index + 1}>
          <TimelineSeparator />
          <TimelineIndicator>
            <Activity className="size-3" aria-hidden="true" />
          </TimelineIndicator>
          <div className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <TimelineHeader>
              <div className="flex items-start justify-between gap-4">
                <TimelineTitle className="min-w-0 flex-1 wrap-anywhere">
                  {item.title}
                </TimelineTitle>
                <TimelineDate
                  className="shrink-0 whitespace-nowrap"
                  dateTime={item.created_at.replace(" ", "T")}
                >
                  {formatTimestamp(item.created_at)}
                </TimelineDate>
              </div>
            </TimelineHeader>
            {(item.detail || item.actor_name) && (
              <TimelineContent className="grid gap-2 text-xs">
                {item.detail && (
                  <p className="wrap-anywhere text-slate-600">{item.detail}</p>
                )}
                {item.actor_name && (
                  <p className="text-slate-400">Oleh {item.actor_name}</p>
                )}
              </TimelineContent>
            )}
          </div>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
