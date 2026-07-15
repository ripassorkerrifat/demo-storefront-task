import CheckoutClient from "./CheckoutClient";
import {getPaymentMethods} from "@/actions/settings";

export default async function CheckoutPage() {
    // Fetch payment methods on the server side
    const paymentMethods = await getPaymentMethods();

    return <CheckoutClient initialPaymentMethods={paymentMethods} />;
}
