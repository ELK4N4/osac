import { useEffect, useRef } from 'react';
import {
  Button,
  ClipboardCopy,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  DrawerActions,
  DrawerCloseButton,
  DrawerHead,
  DrawerPanelBody,
  DrawerPanelContent,
  Stack,
  StackItem,
  Title,
} from '@patternfly/react-core';

import type { AuditRecord } from '@osac/types';
import { useTranslation } from '@osac/ui-components/hooks/useTranslation';

import { auditActorLabel, auditTargetLabel } from './utils';
import { Timestamp } from '../Primitives/Timestamp';

interface AuditRecordDetailsProps {
  record: AuditRecord;
  onClose: () => void;
  onRelated: (requestId: string) => void;
}

const AuditRecordDetails = ({ record, onClose, onRelated }: AuditRecordDetailsProps) => {
  const { t } = useTranslation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subject = record.actor?.subject;
  useEffect(() => {
    headingRef.current?.focus();
  }, [record.id]);

  return (
    <DrawerPanelContent widths={{ default: 'width_50' }}>
      <DrawerHead>
        <Title headingLevel="h2" tabIndex={-1} ref={headingRef}>
          {t('Audit record')}
        </Title>
        <DrawerActions>
          <DrawerCloseButton onClick={onClose} aria-label={t('Close audit details')} />
        </DrawerActions>
      </DrawerHead>
      <DrawerPanelBody>
        <Stack hasGutter>
          <StackItem>
            <DescriptionList isCompact isAutoColumnWidths>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Record ID')}</DescriptionListTerm>
                <DescriptionListDescription>
                  <ClipboardCopy isReadOnly hoverTip={t('Copy')} clickTip={t('Copied')}>
                    {record.id || '—'}
                  </ClipboardCopy>
                </DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Request ID')}</DescriptionListTerm>
                <DescriptionListDescription>
                  <ClipboardCopy isReadOnly hoverTip={t('Copy')} clickTip={t('Copied')}>
                    {record.requestId || '—'}
                  </ClipboardCopy>
                </DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Event time')}</DescriptionListTerm>
                <DescriptionListDescription>
                  <Timestamp value={record.eventTimestamp} />
                </DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Action')}</DescriptionListTerm>
                <DescriptionListDescription>{record.action || '—'}</DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Outcome')}</DescriptionListTerm>
                <DescriptionListDescription>{record.outcome || '—'}</DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Actor')}</DescriptionListTerm>
                <DescriptionListDescription>{auditActorLabel(record)}</DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Actor type')}</DescriptionListTerm>
                <DescriptionListDescription>
                  {subject?.case === 'user'
                    ? t('User')
                    : subject?.case === 'serviceAccount'
                      ? t('Service account')
                      : '—'}
                </DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Actor ID')}</DescriptionListTerm>
                <DescriptionListDescription>{subject?.value?.id || '—'}</DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Actor tenant')}</DescriptionListTerm>
                <DescriptionListDescription>
                  {subject?.value?.tenant || '—'}
                </DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Tenant')}</DescriptionListTerm>
                <DescriptionListDescription>
                  {record.metadata?.tenant || '—'}
                </DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>{t('Target')}</DescriptionListTerm>
                <DescriptionListDescription>{auditTargetLabel(record)}</DescriptionListDescription>
              </DescriptionListGroup>
            </DescriptionList>
          </StackItem>
          {record.requestId && (
            <StackItem>
              <Button variant="secondary" onClick={() => onRelated(record.requestId)}>
                {t('Show related records')}
              </Button>
            </StackItem>
          )}
        </Stack>
      </DrawerPanelBody>
    </DrawerPanelContent>
  );
};

export default AuditRecordDetails;
