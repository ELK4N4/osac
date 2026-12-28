import { Button, Label } from '@patternfly/react-core';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

import type { AuditRecord } from '@osac/types';
import { useTranslation } from '@osac/ui-components/hooks/useTranslation';

import { auditActorLabel, auditTargetLabel } from './utils';
import { Timestamp } from '../Primitives/Timestamp';

interface AuditRecordsTableProps {
  records: AuditRecord[];
  onSelect: (record: AuditRecord, trigger: HTMLButtonElement) => void;
}

const AuditRecordsTable = ({ records, onSelect }: AuditRecordsTableProps) => {
  const { t } = useTranslation();
  const labels = {
    time: t('Event time'),
    actor: t('Actor'),
    action: t('Action'),
    target: t('Target'),
    tenant: t('Tenant'),
    outcome: t('Outcome'),
    details: t('Details'),
  };

  return (
    <Table aria-label={t('Audit records')} variant="compact">
      <Thead>
        <Tr>
          {Object.values(labels).map((label) => (
            <Th key={label}>{label}</Th>
          ))}
        </Tr>
      </Thead>
      <Tbody>
        {records.map((record) => (
          <Tr key={record.id}>
            <Td dataLabel={labels.time}>
              <Timestamp value={record.eventTimestamp} />
            </Td>
            <Td dataLabel={labels.actor}>{auditActorLabel(record)}</Td>
            <Td dataLabel={labels.action} modifier="breakWord">
              {record.action}
            </Td>
            <Td dataLabel={labels.target} modifier="breakWord">
              {auditTargetLabel(record)}
            </Td>
            <Td dataLabel={labels.tenant}>{record.metadata?.tenant || '—'}</Td>
            <Td dataLabel={labels.outcome}>
              <Label
                color={
                  record.outcome === 'OK' ? 'green' : record.outcome === 'PENDING' ? 'blue' : 'red'
                }
              >
                {record.outcome || '—'}
              </Label>
            </Td>
            <Td dataLabel={labels.details}>
              <Button
                variant="link"
                isInline
                onClick={(event) => onSelect(record, event.currentTarget)}
                aria-label={t('View audit record {{id}}', { id: record.id })}
              >
                {t('View details')}
              </Button>
            </Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

export default AuditRecordsTable;
