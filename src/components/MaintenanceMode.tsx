"use client";

import {getServerErrorMessage} from "@/apis/api";
import {assets} from "@/assets/assets";
import {useStoreFrontContext} from "@/context/useStoreFrontContext";
import Image from "next/image";

export function MaintenanceWrapper({children}: {children: React.ReactNode}) {
    const {data: storefront, error, isLoading} = useStoreFrontContext();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading store...</p>
                </div>
            </div>
        );
    }

    if (storefront && storefront.success === false) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-[#F7F7F7] overflow-hidden">
                <div className="text-center px-4">
                    <Image
                        src={assets.NotFoundImage}
                        alt="404 Not Found"
                        width={300}
                        height={300}
                        className="mx-auto mb-6"></Image>
                    <h1 className="text-[22px] font-bold mb-2 text-[#1A1A1A]">
                        Store not found
                    </h1>
                    <p className="md:max-w-[320px] text-[13px] font-[400] text-[#4B4B4B]">
                        The store you are looking for doesn't exist or has been
                        moved.
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        const {message} = getServerErrorMessage(error as any);

        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="fixed inset-0 flex items-center justify-center bg-[#F7F7F7] overflow-hidden">
                    <div className="text-center px-4">
                        <Image
                            src={assets.NotFoundImage}
                            alt="404 Not Found"
                            width={300}
                            height={300}
                            className="mx-auto mb-6"></Image>
                        <h1 className="text-[22px] font-bold mb-2 text-[#1A1A1A]">
                            {message}
                        </h1>
                        <p className="md:max-w-[320px] text-[13px] font-[400] text-[#4B4B4B]">
                            The store you are looking for doesn't exist or has
                            been moved.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (storefront?.settings?.is_maintenance_mode) {
        return (
            <div className="min-h-screen overflow-hidden bg-[#DCE4EB] px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1240px] items-center justify-center">
                    <div className="relative w-full overflow-hidden rounded-[6px] border border-white/70 bg-white shadow-[0_24px_90px_rgba(25,40,60,0.12)]">
                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#31c3f4] via-[#37b7ff] to-[#37e85a]" />

                        <div className="flex flex-col items-center px-6 pb-0 pt-8 text-center sm:px-10 sm:pt-10 lg:px-12 lg:pt-12">
                            <Image
                                src={
                                    storefront?.header?.settings?.logo ||
                                    assets.Logo
                                }
                                alt="Store logo"
                                width={124}
                                height={32}
                                className="h-auto w-[104px] sm:w-[124px]"
                                priority
                            />

                            <div className="mt-10 max-w-[620px] space-y-4 sm:mt-14">
                                <h1 className="text-[30px] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#2F3138] sm:text-[44px] lg:text-[52px]">
                                    The site is currently
                                    <span className="block">
                                        down for maintenance
                                    </span>
                                </h1>
                                <p className="mx-auto max-w-[420px] text-[14px] leading-6 text-[#6A6E76] sm:text-[16px]">
                                    We are making a few improvements right now.
                                    Please check back soon while we finish the
                                    update.
                                </p>
                            </div>

                            <div className="relative mt-8 flex w-full items-center justify-center pb-12 sm:mt-14 sm:pb-10 lg:mt-16 lg:pb-14">
                                <div className="relative z-10 flex items-center justify-center">
                                    <Image
                                        src={assets.maintainIcon}
                                        alt="Maintenance icon"
                                        width={620}
                                        height={220}
                                        className="h-auto w-full max-w-[620px] select-none object-contain"
                                        priority
                                    />
                                </div>

                                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[11px] font-medium uppercase tracking-[0.28em] text-[#B0B6BF] sm:text-[12px]">
                                    Updating store experience
                                </div>
                            </div>

                            <div className="w-full border-t border-[#E7ECF2] px-4 py-4 text-[11px] text-[#8B9099] sm:px-8 sm:py-5 mt-2">
                                <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                                    <span>We&apos;ll be back shortly.</span>
                                    <span>Thank you for your patience.</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
