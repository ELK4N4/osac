import { Pagination, type PaginationProps } from '@patternfly/react-core';

import { useTranslation } from '@osac/ui-components/hooks/useTranslation';

export const LIST_PAGE_SIZES = [10, 25, 50, 100] as const;

interface ListPagePaginationProps {
  total: number;
  page: number;
  perPage: number;
  isDisabled?: boolean;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

const ListPagePagination = ({
  total,
  page,
  perPage,
  isDisabled,
  onPageChange,
  onPerPageChange,
}: ListPagePaginationProps) => {
  const { t } = useTranslation();
  const titles: PaginationProps['titles'] = {
    paginationAriaLabel: t('Pagination'),
    currPageAriaLabel: t('Current page'),
    optionsToggleAriaLabel: t('Items per page'),
    itemsPerPage: t('Items per page'),
    perPageSuffix: t('per page'),
    ofWord: t('of'),
    page: t('page'),
    pages: t('pages'),
    toFirstPageAriaLabel: t('Go to first page'),
    toPreviousPageAriaLabel: t('Go to previous page'),
    toNextPageAriaLabel: t('Go to next page'),
    toLastPageAriaLabel: t('Go to last page'),
  };

  return (
    <Pagination
      itemCount={total}
      page={page}
      perPage={perPage}
      perPageOptions={LIST_PAGE_SIZES.map((value) => ({ title: String(value), value }))}
      isDisabled={isDisabled}
      onSetPage={(_event, nextPage) => onPageChange(nextPage)}
      onPerPageSelect={(_event, nextPerPage) => onPerPageChange(nextPerPage)}
      titles={titles}
    />
  );
};

export default ListPagePagination;
