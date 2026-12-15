'use client';

import type { JSX } from 'react';
import { useState } from 'react';

import { Loader2Icon, Sparkles } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';

import Callout from '@/components/ui/Callout';
import { Button } from '@/components/ui/Button';
import TextArea from '@/components/ui/TextArea';

import { DRAFT_TEXT_MAX_LENGTH, DRAFT_TEXT_MIN_LENGTH, draftFieldLabels } from '../../constants/requestDraftOptions';
import { applyRequestDraft } from '../../functions/applyRequestDraft';
import useDraftRequest from '../../hooks/useDraftRequest';
import type { RequestDraftField } from '../../types/RequestDraft';
import type { RequestFormValues } from '../../types/RequestFormValues';

type AiDraftPanelProps = {
    form: UseFormReturn<RequestFormValues>;
};

export default function AiDraftPanel({ form }: AiDraftPanelProps): JSX.Element {
    const [description, setDescription] = useState('');
    const [missingFields, setMissingFields] = useState<RequestDraftField[]>([]);
    const draftRequest = useDraftRequest();

    const trimmedLength = description.trim().length;
    const canDraft = trimmedLength >= DRAFT_TEXT_MIN_LENGTH && !draftRequest.isPending;

    function handleDraft(): void {
        draftRequest.mutate(description.trim(), {
            onSuccess: (data) => {
                applyRequestDraft(form, data.draft);
                setMissingFields(data.missingFields);
                toast.success('Form filled in. Review every field before you submit.');
            },
        });
    }

    return (
        <section className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                <h2 className="text-sm font-bold">Draft with AI</h2>
            </div>
            <p className="text-sm text-pretty text-muted-foreground">
                Describe the problem or idea in your own words and we will fill in the form. The gear module and attachments stay yours to complete.
            </p>
            <TextArea
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={DRAFT_TEXT_MAX_LENGTH}
                placeholder="e.g. When I confirm a sales order on the Sales Orders screen, nothing happens. I expected the order to be created."
                aria-label="Describe the request"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                    {trimmedLength < DRAFT_TEXT_MIN_LENGTH ? `At least ${DRAFT_TEXT_MIN_LENGTH} characters` : `${trimmedLength} characters`}
                </p>
                <Button type="button" variant="outline" onClick={handleDraft} disabled={!canDraft}>
                    {draftRequest.isPending && <Loader2Icon className="size-4 animate-spin" />} Fill form
                </Button>
            </div>
            {missingFields.length > 0 && (
                <Callout tone="amber" title="Still needs your input">
                    {missingFields.map((field) => draftFieldLabels[field]).join(', ')}.
                </Callout>
            )}
        </section>
    );
}
