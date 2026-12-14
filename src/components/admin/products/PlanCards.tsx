import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../../ui/button";
import type { PlanListItem } from "../../../state/product-api";
import { PlanCard } from "./PlanCard";

export function PlanCards({
  plans,
  openPlan,
}: {
  plans: PlanListItem[];
  openPlan: (id: number) => void;
}) {
  const listId = useId();
  const list = useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const viewport = list.current;
    if (!viewport) return;

    function updateScrollButtons() {
      if (!viewport) return;
      setCanScrollLeft(viewport.scrollLeft > 1);
      setCanScrollRight(
        viewport.scrollWidth - viewport.clientWidth - viewport.scrollLeft > 1,
      );
    }

    const observer = new ResizeObserver(updateScrollButtons);
    observer.observe(viewport);
    viewport.addEventListener("scroll", updateScrollButtons, { passive: true });
    return () => {
      observer.disconnect();
      viewport.removeEventListener("scroll", updateScrollButtons);
    };
  }, [plans.length]);

  function scroll(direction: number) {
    const viewport = list.current;
    if (!viewport) return;
    const gap = Number.parseFloat(getComputedStyle(viewport).columnGap);
    viewport.scrollBy({ left: direction * (viewport.clientWidth + gap) });
  }

  return (
    <>
      <ul
        ref={list}
        id={listId}
        aria-label="Daftar kartu paket"
        tabIndex={canScrollLeft || canScrollRight ? 0 : undefined}
        className="grid auto-cols-[100%] grid-flow-col gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory pb-2 @min-[30rem]:auto-cols-[calc((100%-1rem)/2)] @min-[44rem]:auto-cols-[calc((100%-2rem)/3)] @min-[57rem]:auto-cols-[calc((100%-3rem)/4)] focus-visible:outline-2 focus-visible:outline-blue-600 motion-safe:scroll-smooth"
      >
        {plans.map((plan) => (
          <li key={plan.id} className="min-w-0 snap-start">
            <PlanCard plan={plan} open={() => openPlan(plan.id)} />
          </li>
        ))}
      </ul>
      {(canScrollLeft || canScrollRight) && (
        <div className="mt-2 flex justify-end gap-2">
          <Button
            size="icon-sm"
            variant="outline"
            disabled={!canScrollLeft}
            onClick={() => scroll(-1)}
            aria-controls={listId}
            aria-label="Paket sebelumnya"
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            disabled={!canScrollRight}
            onClick={() => scroll(1)}
            aria-controls={listId}
            aria-label="Paket berikutnya"
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </>
  );
}
