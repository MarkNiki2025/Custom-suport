import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components";

type Props = {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
};

// "Показано 11–20 з 25   ‹ Назад  2 / 3  Далі ›". Hidden when everything fits on one page
export function TicketsPagination({ page, totalPages, total, limit, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <nav aria-label="Сторінки списку" className="flex items-center justify-between gap-2 text-sm">
      <span className="text-muted-foreground tabular-nums">
        Показано {from}–{to} з {total}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon data-icon="inline-start" />
          Назад
        </Button>
        <span className="tabular-nums" aria-current="page">
          {page} / {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Далі
          <ChevronRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </nav>
  );
}
