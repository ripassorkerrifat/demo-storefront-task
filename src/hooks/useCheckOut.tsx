import { CheckoutPayload, CheckoutResponse } from '@/apis/checkoutApi';
import { useState } from 'react';

interface UseCheckoutReturn {
    createOrder: (payload: CheckoutPayload, domain?: string) => Promise<CheckoutResponse>;
    isLoading: boolean;
    error: string | null;
    clearError: () => void;
}

export const useCheckout = (): UseCheckoutReturn => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createOrder = async (payload: CheckoutPayload, domain?: string): Promise<CheckoutResponse> => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || 'Failed to submit order');
            }

            const response: CheckoutResponse = await res.json();

            if (!response.success) {
                setError(response.message || 'Order creation failed');
            }

            return response;
        } catch (err: any) {
            const errorMessage = err.message || 'An unexpected error occurred';
            setError(errorMessage);
            return {
                success: false,
                message: errorMessage,
            };
        } finally {
            setIsLoading(false);
        }
    };

    const clearError = () => setError(null);

    return {
        createOrder,
        isLoading,
        error,
        clearError,
    };
};