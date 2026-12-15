'use client';

import type { JSX } from 'react';

import useAuth from '@/modules/auth/hooks/useAuth';

import useCreateRequest from '../../hooks/useCreateRequest';
import useFetchFormContext from '../../hooks/useFetchFormContext';
import { requestsRoutes } from '../../routes/requestsRoutes';

import AiDraftPanel from './AiDraftPanel';
import RequestForm from './RequestForm';
import RequestSubmittedConfirmation from './RequestSubmittedConfirmation';

export default function NewRequestForm(): JSX.Element {
    const { user } = useAuth();
    const { formContext } = useFetchFormContext();
    const { form, submit, saveDraft, cancel, startNewRequest, submittedRequest, isPending, isSubmitting, isSavingDraft } =
        useCreateRequest();

    if (submittedRequest) {
        return (
            <div className="flex w-full min-w-0 flex-col gap-6 p-4 sm:p-6 lg:p-8">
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
        'Unassigned';

    return (
        <RequestForm
            form={form}
            title="New Request"
            description="Tell us about the issue or improvement you'd like to request."
            backLink={{ href: requestsRoutes.pages.list(), label: 'Back to My Requests' }}
            submitLabel="Submit request"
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
