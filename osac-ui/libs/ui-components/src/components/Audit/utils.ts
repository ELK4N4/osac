import type { AuditRecord } from '@osac/types';
import { escapeCelStringLiteral } from '@osac/ui-components/api/cel';

export const AUDIT_PAGE_SIZE = 50;

export interface AuditFilters {
  actor: string;
  action: string;
  outcome: string;
  requestId: string;
}

export const readAuditFilters = (params: URLSearchParams): AuditFilters => ({
  actor: params.get('actor') ?? '',
  action: params.get('action') ?? '',
  outcome: params.get('outcome') ?? '',
  requestId: params.get('requestId') ?? '',
});

export const buildAuditFilter = (filters: AuditFilters): string | undefined => {
  const clauses: string[] = [];
  const literal = (value: string) => `"${escapeCelStringLiteral(value)}"`;
  if (filters.actor) {
    const value = literal(filters.actor);
    clauses.push(
      `(this.actor.user.name.contains(${value}) || this.actor.user.id.contains(${value}) || this.actor.service_account.name.contains(${value}) || this.actor.service_account.id.contains(${value}))`,
    );
  }
  if (filters.action) {
    clauses.push(`this.action.contains(${literal(filters.action)})`);
  }
  if (filters.outcome) {
    clauses.push(`this.outcome == ${literal(filters.outcome)}`);
  }
  if (filters.requestId) {
    clauses.push(`this.request_id == ${literal(filters.requestId)}`);
  }
  return clauses.length ? clauses.join(' && ') : undefined;
};

export const auditActorLabel = (record: AuditRecord): string => {
  const subject = record.actor?.subject.value;
  return subject?.name || subject?.id || '—';
};

export const auditTargetLabel = (record: AuditRecord): string => {
  const target = record.targetObject.value;
  if (!target) {
    return '—';
  }
  const kind =
    target.$typeName
      .split('.')
      .at(-1)
      ?.replace(/(?:Local)?Reference$/, '') ?? '';
  return `${kind}: ${target.id || ('name' in target ? target.name : '') || '—'}`;
};
