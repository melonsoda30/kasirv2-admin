import { ChevronDown, Funnel } from "lucide-react";
import { Button } from "../ui/button";

export function FilterTrigger({
  id,
  open,
  onToggle,
}: {
  id: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <Button
      id={id + "-trigger"}
      type="button"
      variant="outline"
      className="group"
      aria-expanded={open}
      aria-controls={id}
      onClick={onToggle}
    >
      <Funnel size={16} strokeWidth={1.8} aria-hidden="true" />
      Filter
      <ChevronDown
        className="transition-transform group-aria-expanded:rotate-180"
        size={14}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </Button>
  );
}
