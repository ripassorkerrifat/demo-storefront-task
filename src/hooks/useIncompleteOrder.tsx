import { useMutation } from "@tanstack/react-query";

export const useCreateIncompleteOrder = () => {
    return useMutation({
        mutationFn: async (payload: any) => {
            const res = await fetch('/api/incomplete-order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || 'Failed to submit incomplete order');
            }

            return await res.json();
        },
    });
};