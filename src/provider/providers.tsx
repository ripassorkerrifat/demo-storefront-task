'use client';

import { ReactNode, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CartProvider } from "@/components/cart/CartContext";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/ThemeProvider";
import { MaintenanceWrapper } from '@/components/MaintenanceMode';

export default function Providers({ children }: { children: ReactNode }) {

    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        refetchOnWindowFocus: false,
                        refetchOnReconnect: false,
                        refetchOnMount: false,
                        staleTime: 10 * 60 * 1000,  // 10 minutes
                        gcTime: 15 * 60 * 1000,     // 15 minutes (was cacheTime)
                        retry: 1,
                        retryDelay: 3000,
                    },
                },
            })
    );

    return (
        <QueryClientProvider client={queryClient}>
            <MaintenanceWrapper>
                <ThemeProvider>
                    <CartProvider>
                        {children}
                        <Toaster />
                    </CartProvider>
                </ThemeProvider>
            </MaintenanceWrapper>
        </QueryClientProvider>
    );
}