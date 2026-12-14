import { createContext, useContext, useState, type HTMLAttributes } from "react";
import { cn } from "./utils";

type TimelineContextValue = {
  activeStep: number;
  setActiveStep: (step: number) => void;
};

const TimelineContext = createContext<TimelineContextValue | undefined>(
  undefined,
);

function useTimeline() {
  const context = useContext(TimelineContext);
  if (!context) {
    throw new Error("useTimeline must be used within a Timeline");
  }
  return context;
}

export function Timeline({
  defaultValue = 1,
  value,
  onValueChange,
  orientation = "vertical",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  defaultValue?: number;
  value?: number;
  onValueChange?: (value: number) => void;
  orientation?: "horizontal" | "vertical";
}) {
  const [internalStep, setInternalStep] = useState(defaultValue);
  const activeStep = value ?? internalStep;

  function setActiveStep(step: number) {
    if (value === undefined) setInternalStep(step);
    onValueChange?.(step);
  }

  return (
    <TimelineContext.Provider value={{ activeStep, setActiveStep }}>
      <div
        data-slot="timeline"
        data-orientation={orientation}
        className={cn(
          "group/timeline flex data-[orientation=horizontal]:w-full data-[orientation=horizontal]:flex-row data-[orientation=vertical]:flex-col",
          className,
        )}
        {...props}
      />
    </TimelineContext.Provider>
  );
}

export function TimelineItem({
  step,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  step: number;
}) {
  const { activeStep } = useTimeline();

  return (
    <div
      data-slot="timeline-item"
      data-completed={step <= activeStep || undefined}
      className={cn(
        "group/timeline-item relative flex flex-1 flex-col gap-2 has-[+[data-completed]]:[&_[data-slot=timeline-separator]]:bg-blue-600 group-data-[orientation=vertical]/timeline:ms-8 group-data-[orientation=vertical]/timeline:not-last:pb-6",
        className,
      )}
      {...props}
    />
  );
}

export function TimelineHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="timeline-header"
      className={cn("grid gap-2", className)}
      {...props}
    />
  );
}

export function TimelineTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      data-slot="timeline-title"
      className={cn("text-sm font-semibold text-slate-900", className)}
      {...props}
    />
  );
}

export function TimelineDate({
  className,
  ...props
}: HTMLAttributes<HTMLTimeElement> & { dateTime?: string }) {
  return (
    <time
      data-slot="timeline-date"
      className={cn("block text-xs text-slate-500 tabular-nums", className)}
      {...props}
    />
  );
}

export function TimelineContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="timeline-content"
      className={cn("text-sm text-slate-600", className)}
      {...props}
    />
  );
}

export function TimelineSeparator({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="timeline-separator"
      aria-hidden="true"
      className={cn(
        "absolute self-start bg-slate-200 group-last/timeline-item:hidden group-data-[orientation=vertical]/timeline:-left-6 group-data-[orientation=vertical]/timeline:top-4 group-data-[orientation=vertical]/timeline:h-[calc(100%-0.5rem)] group-data-[orientation=vertical]/timeline:w-0.5 group-data-[orientation=vertical]/timeline:-translate-x-1/2",
        className,
      )}
      {...props}
    />
  );
}

export function TimelineIndicator({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="timeline-indicator"
      aria-hidden="true"
      className={cn(
        "absolute flex size-6 items-center justify-center rounded-full border-2 border-slate-300 bg-white text-slate-600 group-data-completed/timeline-item:border-blue-600 group-data-completed/timeline-item:bg-blue-50 group-data-completed/timeline-item:text-blue-700 group-data-[orientation=vertical]/timeline:-left-6 group-data-[orientation=vertical]/timeline:top-2 group-data-[orientation=vertical]/timeline:-translate-x-1/2",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
