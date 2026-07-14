import {Header} from "@/components/layout/Header";
import {Footer} from "@/components/layout/Footer";

export default function StorefrontLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            {children}
            <Footer />
        </div>
    );
}
