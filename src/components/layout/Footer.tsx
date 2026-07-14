"use client";

import React, {useState, useEffect} from "react";
import Link from "next/link";
import {Phone, MapPin, Mail} from "lucide-react";
import {FaXTwitter, FaFacebookF} from "react-icons/fa6";
import Image from "next/image";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {FaInstagram, FaYoutube} from "react-icons/fa";
import {StorefrontData} from "@/types/storeFront";

const iconMap = {
    facebook: FaFacebookF,
    instagram: FaInstagram,
    twitter: FaXTwitter,
    youtube: FaYoutube,
};

const getSafeHref = (value: unknown, fallback = "#"): string => {
    return typeof value === "string" && value.trim().length > 0
        ? value
        : fallback;
};

interface FooterProps {
    storefront: StorefrontData | null;
}

export function Footer({storefront}: FooterProps) {
    const [showBackToTop, setShowBackToTop] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 300) {
                setShowBackToTop(true);
            } else {
                setShowBackToTop(false);
            }
        };
        window.addEventListener("scroll", handleScroll);
        handleScroll();
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const socialStyles: Record<string, {bg: string; color: string}> = {
        facebook: {bg: "#1877F2", color: "#fff"},
        twitter: {bg: "#fff", color: "#000000"},
        instagram: {bg: "#fff", color: "#E4405F"},
        youtube: {bg: "#fff", color: "#FF0000"},
    };

    const footerData = storefront?.footer;
    const settings = storefront?.settings;
    const colors = settings?.colors;

    const brandBlock = footerData?.blocks?.find(
        (block: any) => block.type === "brand",
    );
    const categoryBlock = footerData?.blocks?.find(
        (block: any) => block.type === "category",
    );
    const supportBlock = footerData?.blocks?.find(
        (block: any) => block.type === "support",
    );
    const contactBlock = footerData?.blocks?.find(
        (block: any) => block.type === "contact",
    );

    const handleBackToTop = () => {
        window.scrollTo({top: 0, behavior: "smooth"});
    };

    const brandInfo = (
        <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2">
                {brandBlock?.settings?.logo ? (
                    <div className="h-[50px] w-[150px] flex items-center">
                        <Image
                            src={brandBlock.settings.logo}
                            alt={settings?.title || "Logo"}
                            width={150}
                            height={50}
                            className="h-[50px] w-auto max-w-[150px] object-contain"
                            priority
                        />
                    </div>
                ) : (
                    <span className="text-2xl font-bold text-white">
                        {settings?.title || "Store"}
                    </span>
                )}
            </Link>

            <p className="text-[#8E9196] text-[15px] leading-relaxed max-w-sm">
                {brandBlock?.settings?.description ||
                    settings?.description ||
                    "Crafting exceptional products that blend traditional craftsmanship with modern innovation."}
            </p>

            {brandBlock?.social_links && brandBlock.social_links.length > 0 && (
                <div className="flex gap-4">
                    {brandBlock.social_links.map((social: any, i: number) => {
                        const Icon =
                            iconMap[social.icon as keyof typeof iconMap];
                        if (!Icon || !social.link) return null;

                        const key = social.icon?.toLowerCase();
                        const styles = socialStyles[key] || {
                            bg: "#000",
                            color: "#fff",
                        };

                        return (
                            <Link
                                key={i}
                                href={getSafeHref(social.link)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-11 h-11 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                                style={{backgroundColor: styles.bg}}>
                                <Icon
                                    className="w-5 h-5"
                                    style={{color: styles.color}}
                                />
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );

    return (
        <footer
            className="bg-[#0A0B0D] text-white lg:pt-[60px] pt-[30px] pb-10"
            style={{
                backgroundColor:
                    colors?.background === "#ffffff" ? "#0A0B0D" : "#1a1a1a",
            }}>
            <div className="container mx-auto px-4">
                <div className="hidden lg:grid lg:grid-cols-4 gap-12 mb-16">
                    {brandInfo}

                    {categoryBlock &&
                        categoryBlock.links &&
                        categoryBlock.links.length > 0 && (
                            <div className="space-y-6">
                                <h4 className="font-headline font-bold text-lg">
                                    {categoryBlock.settings?.title ||
                                        "Popular Categories"}
                                </h4>
                                <ul className="space-y-4 text-sm text-[#8E9196]">
                                    {categoryBlock.links.map(
                                        (link: any, idx: number) => (
                                            <li key={idx}>
                                                <Link
                                                    href={getSafeHref(
                                                        link.link,
                                                    )}
                                                    className="hover:text-white transition-colors"
                                                    style={
                                                        {
                                                            "--hover-color":
                                                                colors?.primary,
                                                        } as React.CSSProperties
                                                    }>
                                                    {link.label}
                                                </Link>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </div>
                        )}

                    {supportBlock &&
                        supportBlock.links &&
                        supportBlock.links.length > 0 && (
                            <div className="space-y-6">
                                <h4 className="font-headline font-bold text-lg">
                                    {supportBlock.settings?.title ||
                                        "Information"}
                                </h4>
                                <ul className="space-y-4 text-sm text-[#8E9196]">
                                    {supportBlock.links.map(
                                        (link: any, idx: number) => (
                                            <li key={idx}>
                                                <Link
                                                    href={getSafeHref(
                                                        link.link,
                                                    )}
                                                    className="hover:text-white transition-colors"
                                                    style={
                                                        {
                                                            "--hover-color":
                                                                colors?.primary,
                                                        } as React.CSSProperties
                                                    }>
                                                    {link.label}
                                                </Link>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </div>
                        )}

                    {contactBlock && (
                        <div className="space-y-6">
                            <h4 className="font-headline font-bold text-lg">
                                {contactBlock.settings?.title || "Contact Us"}
                            </h4>
                            <ul className="space-y-4 text-sm text-[#8E9196]">
                                {contactBlock.settings?.phone && (
                                    <li className="flex items-center gap-3">
                                        <Phone
                                            className="w-4 h-4"
                                            style={{color: colors?.text}}
                                        />
                                        <span>
                                            {contactBlock.settings.phone}
                                        </span>
                                    </li>
                                )}
                                {contactBlock.settings?.address && (
                                    <li className="flex items-start gap-3">
                                        <MapPin
                                            className="w-4 h-4 mt-0.5"
                                            style={{color: colors?.text}}
                                        />
                                        <span>
                                            {contactBlock.settings.address}
                                        </span>
                                    </li>
                                )}
                                {contactBlock.settings?.email && (
                                    <li className="flex items-center gap-3">
                                        <Mail
                                            className="w-4 h-4"
                                            style={{color: colors?.text}}
                                        />
                                        <span>
                                            {contactBlock.settings.email}
                                        </span>
                                    </li>
                                )}
                            </ul>
                        </div>
                    )}
                </div>

                <div className="lg:hidden space-y-12 mb-16">
                    {brandInfo}

                    <div className="space-y-4">
                        <Accordion
                            type="single"
                            collapsible
                            className="space-y-4">
                            {categoryBlock &&
                                categoryBlock.links &&
                                categoryBlock.links.length > 0 && (
                                    <AccordionItem
                                        value="categories"
                                        className="border-none bg-[#1A1B1E] rounded-xl px-6 overflow-hidden">
                                        <AccordionTrigger className="hover:no-underline text-lg font-bold py-3">
                                            {categoryBlock.settings?.title ||
                                                "Popular Categories"}
                                        </AccordionTrigger>
                                        <AccordionContent className="pb-6">
                                            <ul className="space-y-4 text-[#8E9196]">
                                                {categoryBlock.links.map(
                                                    (
                                                        link: any,
                                                        idx: number,
                                                    ) => (
                                                        <li key={idx}>
                                                            <Link
                                                                href={getSafeHref(
                                                                    link.link,
                                                                )}
                                                                className="block hover:text-white transition-colors text-sm">
                                                                {link.label}
                                                            </Link>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </AccordionContent>
                                    </AccordionItem>
                                )}

                            {supportBlock &&
                                supportBlock.links &&
                                supportBlock.links.length > 0 && (
                                    <AccordionItem
                                        value="information"
                                        className="border-none bg-[#1A1B1E] rounded-xl px-6 overflow-hidden">
                                        <AccordionTrigger className="hover:no-underline text-lg font-bold py-3">
                                            {supportBlock.settings?.title ||
                                                "Information"}
                                        </AccordionTrigger>
                                        <AccordionContent className="pb-6">
                                            <ul className="space-y-4 text-[#8E9196]">
                                                {supportBlock.links.map(
                                                    (
                                                        link: any,
                                                        idx: number,
                                                    ) => (
                                                        <li key={idx}>
                                                            <Link
                                                                href={getSafeHref(
                                                                    link.link,
                                                                )}
                                                                className="block hover:text-white transition-colors text-sm">
                                                                {link.label}
                                                            </Link>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </AccordionContent>
                                    </AccordionItem>
                                )}
                        </Accordion>
                    </div>

                    {contactBlock && (
                        <div className="pt-4 space-y-8">
                            <h4 className="text-xl font-bold border-b border-gray-800 pb-4">
                                {contactBlock.settings?.title || "Contact info"}
                            </h4>
                            <ul className="space-y-6 text-[#8E9196]">
                                {contactBlock.settings?.phone && (
                                    <li className="flex items-center gap-4">
                                        <Phone
                                            className="w-5 h-5"
                                            style={{color: colors?.text}}
                                        />
                                        <span className="text-[15px]">
                                            {contactBlock.settings.phone}
                                        </span>
                                    </li>
                                )}
                                {contactBlock.settings?.address && (
                                    <li className="flex items-start gap-4">
                                        <MapPin
                                            className="w-5 h-5 mt-0.5"
                                            style={{color: colors?.text}}
                                        />
                                        <span className="text-[15px]">
                                            {contactBlock.settings.address}
                                        </span>
                                    </li>
                                )}
                                {contactBlock.settings?.email && (
                                    <li className="flex items-center gap-4">
                                        <Mail
                                            className="w-5 h-5"
                                            style={{color: colors?.text}}
                                        />
                                        <span className="text-[15px]">
                                            {contactBlock.settings.email}
                                        </span>
                                    </li>
                                )}
                            </ul>
                        </div>
                    )}
                </div>

                <div className="border-t border-gray-900 pt-10 flex flex-col md:flex-row justify-center items-center gap-6">
                    <p className="text-sm text-[#8E9196]">
                        © {new Date().getFullYear()} {settings?.title}{" "}
                        {footerData?.copyright || "Store"}
                    </p>
                </div>
            </div>

            {settings?.features?.back_to_top && (
                <button
                    onClick={handleBackToTop}
                    className={`fixed bottom-8 right-8 p-3 rounded-full shadow-lg transition-all duration-300 z-50
            ${showBackToTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"}`}
                    style={{
                        backgroundColor: colors?.primary || "#000000",
                        transition: "opacity 0.3s ease, transform 0.3s ease",
                    }}
                    aria-label="Back to top">
                    <svg
                        style={{color: colors?.text}}
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 10l7-7m0 0l7 7m-7-7v18"
                        />
                    </svg>
                </button>
            )}
        </footer>
    );
}
