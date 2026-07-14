import { createIncompleteOrder } from "@/apis/incompleteOrderApi";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const payload = await req.json();
        const response = await createIncompleteOrder(payload);
        return NextResponse.json(response);
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "An error occurred" },
            { status: 500 }
        );
    }
}
