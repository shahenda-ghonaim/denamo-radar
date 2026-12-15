'use client';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import useAxios from '@/core/http/hooks/useAxios';
import { getApiErrorMessage } from '@/core/http/utils/getApiErrorMessage';

import { requestsRoutes } from '../routes/requestsRoutes';
import type { RequestDraftResponse } from '../types/RequestDraft';

export default function useDraftRequest() {
    const { axiosInstance } = useAxios();

    return useMutation({
        mutationFn: async (text: string) => {
            const res = await axiosInstance.post<RequestDraftResponse>(requestsRoutes.api.aiRequestDraft(), { text });
            return res.data;
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not draft the request. Please try again.')),
    });
}
