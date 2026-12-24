import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";

// Page numbers to show, e.g. for page 6 of 20: [1, "…", 5, 6, 7, "…", 20]
const getPageNumbers = (page, totalPages) => {
  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== "…") {
      pages.push("…");
    }
  }
  return pages;
};

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const buttonClass =
    "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-medium transition";

  return (
    <nav aria-label="Pages" className="mt-12 flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
        className={`${buttonClass} border border-sand bg-white text-ink hover:border-maroon hover:text-maroon disabled:pointer-events-none disabled:opacity-40`}
      >
        <ChevronLeft fontSize="small" />
      </button>

      {getPageNumbers(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-ink/40">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${buttonClass} ${
              p === page
                ? "bg-maroon text-white"
                : "border border-sand bg-white text-ink hover:border-maroon hover:text-maroon"
            }`}
          >
            {p}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
        className={`${buttonClass} border border-sand bg-white text-ink hover:border-maroon hover:text-maroon disabled:pointer-events-none disabled:opacity-40`}
      >
        <ChevronRight fontSize="small" />
      </button>
    </nav>
  );
};

export default Pagination;
