import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Button,
  Content,
  Drawer,
  DrawerContent,
  DrawerContentBody,
  EmptyState,
  EmptyStateBody,
  Stack,
  StackItem,
} from '@patternfly/react-core';

import { type AuditRecord, AuditRecords } from '@osac/types';
import { useListResource } from '@osac/ui-components/api/use-resource';
import { usePermissions } from '@osac/ui-components/hooks/use-permissions';
import { useTranslation } from '@osac/ui-components/hooks/useTranslation';

import AuditFilters from './AuditFilters';
import AuditRecordDetails from './AuditRecordDetails';
import AuditRecordsTable from './AuditRecordsTable';
import {
  AUDIT_PAGE_SIZE,
  type AuditFilters as FilterValues,
  buildAuditFilter,
  readAuditFilters,
} from './utils';
import ListPage from '../Page/ListPage';
import ListPageBody from '../Page/ListPageBody';
import ListPagePagination, { LIST_PAGE_SIZES } from '../Page/ListPagePagination';
import QueryErrorState from '../Resource/QueryErrorState';

const AuditList = () => {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState<AuditRecord>();
  const detailsTrigger = useRef<HTMLButtonElement | null>(null);
  const lastKnownTotal = useRef<{ filter?: string; total: number }>({ total: 0 });
  const filters = readAuditFilters(params);
  const filter = buildAuditFilter(filters);
  const perPage =
    LIST_PAGE_SIZES.find((size) => size === Number(params.get('perPage'))) ?? AUDIT_PAGE_SIZE;
  const requestedPage = Number(params.get('page') ?? 1);
  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0 &&
    (requestedPage - 1) * perPage <= 2147483647
      ? requestedPage
      : 1;
  const { data, error, isLoading, isPlaceholderData, isFetching, refetch } = useListResource(
    AuditRecords,
    { filter, limit: perPage, offset: (page - 1) * perPage },
    { refetchInterval: false, refetchOnWindowFocus: false },
  );
  const records = data?.items ?? [];
  if (data && !isPlaceholderData) {
    lastKnownTotal.current = { filter, total: data.total };
  }
  const total =
    data?.total ?? (lastKnownTotal.current.filter === filter ? lastKnownTotal.current.total : 0);
  useEffect(() => {
    if (!data || isPlaceholderData || isFetching || error) {
      return;
    }
    const lastPage = Math.max(1, Math.ceil(data.total / perPage));
    if (page > lastPage) {
      setSelected(undefined);
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          next.set('page', String(lastPage));
          return next;
        },
        { replace: true },
      );
    }
  }, [data, isPlaceholderData, isFetching, error, page, perPage, setParams]);
  const changePage = (nextPage: number, nextPerPage: number = perPage) => {
    setSelected(undefined);
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('page', String(nextPage));
      next.set('perPage', String(nextPerPage));
      return next;
    });
  };
  const applyFilters = (values: FilterValues) => {
    setSelected(undefined);
    const next = new URLSearchParams();
    next.set('perPage', String(perPage));
    (['actor', 'action', 'outcome', 'requestId'] as const).forEach((key) => {
      const value = values[key];
      if (value) {
        next.set(key, value);
      }
    });
    setParams(next);
  };
  const clearFilters = () => applyFilters({ actor: '', action: '', outcome: '', requestId: '' });
  const onRelated = (requestId: string) =>
    applyFilters({ actor: '', action: '', outcome: '', requestId });
  const closeDetails = () => {
    setSelected(undefined);
    detailsTrigger.current?.focus();
  };

  return (
    <ListPage
      title={t('Audit')}
      description={t('Review API activity visible to your account.')}
      actions={
        <Button
          variant="secondary"
          isLoading={isFetching}
          isDisabled={isFetching}
          onClick={() => {
            setSelected(undefined);
            void refetch();
          }}
        >
          {t('Refresh')}
        </Button>
      }
    >
      <Stack hasGutter>
        <StackItem>
          <AuditFilters values={filters} onApply={applyFilters} onClear={clearFilters} />
        </StackItem>
        <StackItem>
          <ListPagePagination
            total={total}
            page={page}
            perPage={perPage}
            isDisabled={isFetching}
            onPageChange={changePage}
            onPerPageChange={(nextPerPage) => changePage(1, nextPerPage)}
          />
        </StackItem>
        <StackItem>
          <Content component="small">
            {t('API default order. Event-time filtering is not supported by the API.')}
          </Content>
        </StackItem>
        <StackItem>
          <ListPageBody isLoading={isLoading || isPlaceholderData} error={error}>
            <Drawer isExpanded={Boolean(selected)} isInline>
              <DrawerContent
                panelContent={
                  selected ? (
                    <AuditRecordDetails
                      record={selected}
                      onClose={closeDetails}
                      onRelated={onRelated}
                    />
                  ) : undefined
                }
              >
                <DrawerContentBody>
                  <Stack hasGutter>
                    <StackItem>
                      {records.length ? (
                        <AuditRecordsTable
                          records={records}
                          onSelect={(record, trigger) => {
                            detailsTrigger.current = trigger;
                            setSelected(record);
                          }}
                        />
                      ) : (
                        <EmptyState titleText={t('No audit records found')} headingLevel="h2">
                          <EmptyStateBody>
                            {t(
                              'No records are available or match these filters. Refresh after performing an action, or clear your filters.',
                            )}
                          </EmptyStateBody>
                        </EmptyState>
                      )}
                    </StackItem>
                  </Stack>
                </DrawerContentBody>
              </DrawerContent>
            </Drawer>
          </ListPageBody>
          {Boolean(error) && (
            <Button variant="link" onClick={() => void refetch()}>
              {t('Retry')}
            </Button>
          )}
        </StackItem>
      </Stack>
    </ListPage>
  );
};

const AuditPage = () => {
  const { t } = useTranslation();
  const { allowed, isLoading, error } = usePermissions(AuditRecords, 'list');
  if (isLoading || error) {
    return (
      <ListPage title={t('Audit')}>
        <ListPageBody isLoading={isLoading} error={error}>
          <></>
        </ListPageBody>
      </ListPage>
    );
  }
  if (!allowed) {
    return (
      <ListPage title={t('Audit')}>
        <QueryErrorState
          error={null}
          title={t('Audit access denied')}
          body={t('Your account does not have permission to read audit records.')}
          status="warning"
        />
      </ListPage>
    );
  }
  return <AuditList />;
};

export default AuditPage;
