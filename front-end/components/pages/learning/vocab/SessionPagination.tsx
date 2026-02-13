import { Pagination } from '@/components/ui/pagination';

interface SessionPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const SessionPagination = ({
  currentPage,
  totalPages,
  onPageChange,
}: SessionPaginationProps) => {
  return (
    <Pagination
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={onPageChange}
      className="mt-12"
    />
  );
};
