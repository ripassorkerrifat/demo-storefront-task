import CheckoutClient from "./CheckoutClient";
import {getPaymentMethod} from "@/apis/paymentMethodApi";

export default async function CheckoutPage() {
    // Fetch payment methods on the server side
    const paymentMethods = await getPaymentMethod();

    return <CheckoutClient initialPaymentMethods={paymentMethods || []} />;
}
