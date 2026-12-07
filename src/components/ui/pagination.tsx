import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { Button } from "./button";

function visiblePages(page: number, pageCount: number) {
  if (pageCount <= 5)
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, 4, pageCount];
  if (page >= pageCount - 2)
    return [1, pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  return [1, page - 1, page, page + 1, pageCount];
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  label,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  label: string;
}) {
  const pages = visiblePages(page, pageCount);
  const items = pages.flatMap<number | string>((number, index) => {
    const previous = pages[index - 1];
    if (previous === undefined || number - previous < 2) return [number];
    return [number - previous === 2 ? previous + 1 : "gap-" + number, number];
  });

  return (
    <nav data-slot="pagination" aria-label={label}>
      <ul
        data-slot="pagination-content"
        className="flex flex-wrap items-center gap-1"
      >
        <li>
          <Button
            data-slot="pagination-previous"
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Halaman sebelumnya"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft aria-hidden="true" />
            {/* <span className="hidden sm:inline">Sebelumnya</span> */}
          </Button>
        </li>
        {items.map((item) => (
          <li key={item}>
            {typeof item === "number" ? (
              <Button
                data-slot="pagination-link"
                type="button"
                size="icon-sm"
                variant={item === page ? "outline" : "ghost"}
                aria-label={"Halaman " + item}
                aria-current={item === page ? "page" : undefined}
                onClick={() => {
                  if (item !== page) onPageChange(item);
                }}
              >
                {item}
              </Button>
            ) : (
              <span
                data-slot="pagination-ellipsis"
                className="grid size-8 place-items-center"
              >
                <Ellipsis className="size-4" aria-hidden="true" />
                <span className="sr-only">Halaman lainnya</span>
              </span>
            )}
          </li>
        ))}
        <li>
          <Button
            data-slot="pagination-next"
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Halaman berikutnya"
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
          >
            {/* <span className="hidden sm:inline">Berikutnya</span> */}
            <ChevronRight aria-hidden="true" />
          </Button>
        </li>
      </ul>
    </nav>
  );
}
