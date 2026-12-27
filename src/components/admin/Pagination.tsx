'use client';

export type PaginationMeta = { page: number; limit: number; total: number; total_pages: number };

export const defaultPagination: PaginationMeta = { page: 1, limit: 20, total: 0, total_pages: 0 };

export default function Pagination({ pagination, onPageChange, onLimitChange }: {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}) {
  const { page, limit, total, total_pages } = pagination;
  return <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-3 text-sm text-gray-600">
    <span>{total === 0 ? 'No items' : `${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total}`}</span>
    <div className="flex items-center gap-2">
      <label htmlFor="admin-page-limit">Per page</label>
      <select id="admin-page-limit" className="rounded-lg border border-gray-300 px-2 py-1" value={limit} onChange={(event) => onLimitChange(Number(event.target.value))}>
        {[10, 20, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}
      </select>
      <button type="button" className="rounded-lg border border-gray-300 px-3 py-1 disabled:opacity-40" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</button>
      <span>Page {page} of {Math.max(total_pages, 1)}</span>
      <button type="button" className="rounded-lg border border-gray-300 px-3 py-1 disabled:opacity-40" disabled={page >= total_pages} onClick={() => onPageChange(page + 1)}>Next</button>
    </div>
  </div>;
}
