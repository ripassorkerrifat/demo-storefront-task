

export interface StorefrontResponse {
    success: boolean;
    message: string;
    result: StorefrontData;
}

export interface StorefrontData {
    settings: Settings;
    header: Header;
    footer: Footer;
    custom_html: CustomHtml;
    facebook_pixel?: FacebookPixel;
    google_tag_manager?: GoogleTagManager;
}

export interface Settings {
    title: string;
    tagline: string | null;
    description: string;
    social_logo: string;
    favicon: string;
    is_maintenance_mode: boolean;
    colors: Colors;
    features: Features;
    typography: Typography;
    tag_line: string;
    currency_info?: CurrencyInfo;
}

export interface CurrencyInfo {
    name: string;
    code: string;
    currency: string;
    currency_symbol: string;
    phone_code: string;
    continent: string;
}

export interface Colors {
    primary: string;
    secondary: string;
    text: string;
    background: string;
}

export interface Features {
    breadcrumb: boolean;
    back_to_top: boolean;
    cart_sidebar: boolean;
}

export interface Typography {
    font_family: string;
    base_font_size: string;
}

export interface Header {
    variant: string;
    settings: HeaderSettings;
    menu: Menu;
}

export interface HeaderSettings {
    logo: string;
    sticky: boolean;
    show_search: boolean;
    show_cart: boolean;
}

export interface Menu {
    id: string;
    name: string;
    items: MenuItem[];
}

export interface MenuItem {
    id: string;
    label: string;
    url: string;
    order: number;
    items: MenuItem[];
}

export interface Footer {
    variant: string;
    copyright: string;
    blocks: FooterBlock[];
}

export interface SocialLink {
    icon: string;
    link: string;
}

export interface FooterLink {
    label: string;
    link: string;
}

export interface FooterBlock {
    type: 'brand' | 'category' | 'support' | 'contact';
    settings: {
        logo?: string;
        description?: string;
        title?: string;
        address?: string;
        phone?: string;
        email?: string;
    };
    social_links?: SocialLink[];
    links?: FooterLink[];
}

export interface CustomHtml {
    head: string | null;
    body: string | null;
}

export interface FacebookPixelItem {
    pixel_id?: string;
    test_event_code?: string;
}

export interface FacebookPixel {
    enabled: boolean;
    pixels?: FacebookPixelItem[];
}

export interface GoogleTagManager {
    enabled: boolean;
    gtm_id?: string;
}
