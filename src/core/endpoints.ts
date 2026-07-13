import { get } from "http";

export const API_ENDPOINTS = {

    getOnlineSore: '/stores',
    productList : '/storefront/products',
    productDetails: '/storefront/products/{product_id}',
    featuredProducts: '/storefront/home/featured-products',
    relatedProducts: '/storefront/products/{product_id}/related',
    checkOut : '/storefront/orders/checkout',
    storefrontHome : '/storefront/home',
    getStoreFront : '/storefront',
    getStoreFrontProductPage : '/storefront/product-page',
    getShippingMethod : '/storefront/shipping-methods',
    pageDetails : "/storefront/pages/{slug}",
    getCategories : '/storefront/categories/{slug}',
    getBrands : '/storefront/brands/{slug}',
    getPaymentMethod : '/storefront/payment-methods',
    createIncompleteOrder : '/storefront/orders/incomplete',
}