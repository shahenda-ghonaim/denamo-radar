import type { UseFormReturn } from 'react-hook-form';

import type { RequestDraft } from '../types/RequestDraft';
import type { RequestFormValues } from '../types/RequestFormValues';

/** Writes the suggested values into the form, keeping the user's other input and marking the form dirty. */
export function applyRequestDraft(form: UseFormReturn<RequestFormValues>, draft: RequestDraft): void {
    const suggestions = Object.fromEntries(Object.entries(draft).filter(([, value]) => value !== null)) as Partial<RequestFormValues>;
    form.reset({ ...form.getValues(), ...suggestions }, { keepDefaultValues: true });
}
