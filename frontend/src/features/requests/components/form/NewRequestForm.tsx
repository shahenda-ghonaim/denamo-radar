'use client';

import type { JSX } from 'react';

import { useLocale } from '@/i18n/LocaleProvider';
import useAuth from '@/modules/auth/hooks/useAuth';

import useCreateRequest from '../../hooks/useCreateRequest';
import useFetchFormContext from '../../hooks/useFetchFormContext';
import { requestsRoutes } from '../../routes/requestsRoutes';

import AiDraftPanel from './AiDraftPanel';
import RequestForm from './RequestForm';
import RequestSubmittedConfirmation from './RequestSubmittedConfirmation';

export default function NewRequestForm(): JSX.Element {
    const { t } = useLocale();
    const { user } = useAuth();
    const { formContext } = useFetchFormContext();
    const { form, submit, saveDraft, cancel, startNewRequest, submittedRequest, isPending, isSubmitting, isSavingDraft } =
        useCreateRequest();

    if (submittedRequest) {
        return (
            <div className="flex min-h-[calc(100vh-10rem)] w-full min-w-0 flex-col justify-center gap-6 p-4 sm:p-6 lg:p-8">
                <RequestSubmittedConfirmation request={submittedRequest} onStartNewRequest={startNewRequest} />
            </div>
        );
    }

    const requesterName = formContext?.requester.name || formContext?.requester.email || user?.name || user?.email || '—';
    const departmentName = formContext?.department.name || user?.department?.name || '—';
    const approvingHodName =
        formContext?.approvingHod?.name ||
        formContext?.approvingHod?.email ||
        user?.approvingHod?.email ||
        t.common.unassigned;

    return (
        <RequestForm
            form={form}
            title={t.form.newRequestTitle}
            description={t.form.newRequestDesc}
            backLink={{ href: requestsRoutes.pages.list(), label: t.common.backToMyRequests }}
            submitLabel={t.common.submitRequest}
            onSubmit={submit}
            onCancel={cancel}
            onSaveDraft={saveDraft}
            isPending={isPending}
            isSubmitting={isSubmitting}
            isSavingDraft={isSavingDraft}
            requesterName={requesterName}
            departmentName={departmentName}
            approvingHodName={approvingHodName}
            headerSlot={<AiDraftPanel form={form} />}
        />
    );
}
