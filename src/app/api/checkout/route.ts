import { NextRequest, NextResponse } from "next/server";
import { API_BASE, API_VERSION } from "@/utils/constant";
import { API_ENDPOINTS } from "@/core/endpoints";
import { CheckoutResponse } from "@/types/checkout";

export async function POST(req: NextRequest) {
    try {
        const payload = await req.json();
        
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };

        headers['x-domain'] = `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`;

        const response = await fetch(`${API_BASE}/${API_VERSION.V1}${API_ENDPOINTS.checkOut}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            cache: 'no-store',
        });

        const data = await response.json();

        if (!response.ok || data.errors) {
            return NextResponse.json({
                success: false,
                errors: data.errors,
                message: data.message || 'Something went wrong',
            });
        }

        const checkoutResult: CheckoutResponse = {
            success: true,
            data: data,
            result: data?.result || data?.data?.result,
        };

        return NextResponse.json(checkoutResult);
    } catch (error: any) {
        console.error('Checkout Route Error:', error);
        return NextResponse.json(
            { success: false, message: error.message || "An error occurred" },
            { status: 500 }
        );
    }
}
