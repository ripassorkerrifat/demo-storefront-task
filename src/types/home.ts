export type HeroBlock = {
    image: string;
    url: string;
};

export type SectionSettings = {
    title?: string;
    limit?: string;
    order_by?: string;
    autoplay?: boolean;
    autoplay_speed?: number;
};

export type Section = {
    type: 'hero_slider' | 'featured_products' | string;
    enabled: boolean;
    settings: SectionSettings;
    blocks?: HeroBlock[];
};

export type StorefrontHomeData = {
    page_type: string;
    sections: Section[];
};