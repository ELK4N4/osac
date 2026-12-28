import { Button, Card, CardBody, Flex, FlexItem, Grid, GridItem } from '@patternfly/react-core';
import { Formik } from 'formik';
import * as Yup from 'yup';

import { useTranslation } from '@osac/ui-components/hooks/useTranslation';

import { type AuditFilters as FilterValues } from './utils';
import TextField from '../Form/base/TextField';
import OsacForm from '../Form/OsacForm';
import { SelectField } from '../Form/SelectField';

interface AuditFiltersProps {
  values: FilterValues;
  onApply: (values: FilterValues) => void;
  onClear: () => void;
}

const AuditFilters = ({ values, onApply, onClear }: AuditFiltersProps) => {
  const { t } = useTranslation();
  const validationSchema = Yup.object({
    actor: Yup.string(),
    action: Yup.string(),
    outcome: Yup.string(),
    requestId: Yup.string(),
  });
  const outcomes = [
    'PENDING',
    'OK',
    'Canceled',
    'Unknown',
    'InvalidArgument',
    'DeadlineExceeded',
    'NotFound',
    'AlreadyExists',
    'PermissionDenied',
    'ResourceExhausted',
    'FailedPrecondition',
    'Aborted',
    'OutOfRange',
    'Unimplemented',
    'Internal',
    'Unavailable',
    'DataLoss',
    'Unauthenticated',
  ];

  return (
    <Card>
      <CardBody>
        <Formik
          initialValues={values}
          enableReinitialize
          validationSchema={validationSchema}
          onSubmit={onApply}
        >
          {({ submitForm, resetForm }) => (
            <OsacForm>
              <Grid hasGutter>
                <GridItem md={6} xl={3}>
                  <TextField
                    name="actor"
                    fieldId="audit-actor"
                    label={t('Actor')}
                    placeholder={t('Name or ID contains')}
                  />
                </GridItem>
                <GridItem md={6} xl={3}>
                  <TextField
                    name="action"
                    fieldId="audit-action"
                    label={t('Action')}
                    placeholder={t('Action contains')}
                  />
                </GridItem>
                <GridItem md={6} xl={3}>
                  <SelectField
                    name="outcome"
                    fieldId="audit-outcome"
                    label={t('Outcome')}
                    options={[
                      { value: '', label: t('All outcomes') },
                      ...outcomes.map((value) => ({ value, label: value })),
                    ]}
                  />
                </GridItem>
                <GridItem md={6} xl={3}>
                  <TextField
                    name="requestId"
                    fieldId="audit-request-id"
                    label={t('Request ID')}
                    placeholder={t('Exact request ID')}
                  />
                </GridItem>
              </Grid>
              <Flex>
                <FlexItem>
                  <Button onClick={() => void submitForm()}>{t('Apply filters')}</Button>
                </FlexItem>
                <FlexItem>
                  <Button
                    variant="link"
                    onClick={() => {
                      resetForm({ values: { actor: '', action: '', outcome: '', requestId: '' } });
                      onClear();
                    }}
                  >
                    {t('Clear filters')}
                  </Button>
                </FlexItem>
              </Flex>
            </OsacForm>
          )}
        </Formik>
      </CardBody>
    </Card>
  );
};

export default AuditFilters;
