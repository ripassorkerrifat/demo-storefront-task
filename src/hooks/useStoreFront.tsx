"use client";

import React, { createContext, useContext, ReactNode } from 'react';

const StorefrontContext = createContext<any>(null);

export const StorefrontProvider: React.FC<{ children: ReactNode; storefront: any }> = ({ children, storefront }) => {
    return (
        <StorefrontContext.Provider value={storefront}>
            {children}
        </StorefrontContext.Provider>
    );
};

export const useStoreFront = () => {
    const data = useContext(StorefrontContext);
    return {
        data,
        isLoading: !data,
        error: null
    };
};