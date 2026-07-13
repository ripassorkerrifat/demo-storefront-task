import { SHA256 } from "crypto-js";

declare global {
  interface Window {
    dataLayer: Record<string, any>[];
  }
}

const pushDataLayerEvent = (payload: Record<string, any>) => {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
};

const hashValue = (value?: string): string | undefined => {
  if (!value) return undefined;
  return SHA256(value.trim().toLowerCase()).toString();
};

type UserDataPayload = {
  email?: string;
  phone?: string;
  first_name?: string;
};

const buildUserData = (user?: UserDataPayload) => {
  if (!user) return undefined;

  return {
    ...(user.email ? { email: user.email, email_hash: hashValue(user.email) } : {}),
    ...(user.phone ? { phone: user.phone, phone_hash: hashValue(user.phone) } : {}),
    address: {
      ...(user.first_name ? { first_name: user.first_name, first_name_hash: hashValue(user.first_name) } : {}),
      country: "BD",
    },
  };
};

type ProductPayload = {
  id: string | number;
  name: string;
  price: number;
  currency: string;
  quantity?: number;
  item_category?: string;
  item_brand?: string;
};

type EcommerceItemPayload = {
  id: string | number;
  name?: string;
  item_category?: string;
  item_brand?: string;
  quantity: number;
  item_price: number;
};

type PurchasePayload = {
  order_id?: string;
  transaction_id?: string;
  id?: string;
  user_id?: string | number;
  value: number;
  currency: string;
  tax?: number;
  shipping?: number;
  items: EcommerceItemPayload[];
  user_data?: UserDataPayload;
};

type InitiateCheckoutPayload = {
  id: string;
  user_id?: string | number;
  value: number;
  currency: string;
  items: EcommerceItemPayload[];
  user_data?: UserDataPayload;
};

const buildEcommerceItem = ({
  id,
  name,
  item_category,
  item_brand,
  quantity,
  item_price,
}: EcommerceItemPayload) => ({
  item_id: id,
  ...(name ? { item_name: name } : {}),
  ...(item_category ? { item_category } : {}),
  ...(item_brand ? { item_brand } : {}),
  price: item_price,
  quantity,
});

export const trackPageViewDataLayer = (pathname?: string) => {
  if (typeof window === "undefined") return;

  pushDataLayerEvent({
    event: "page_view",
    page_path: pathname || window.location.pathname,
    page_location: window.location.href,
    page_title: document.title,
  });
};

export const trackViewContentDataLayer = (product: ProductPayload) => {
  const quantity = product.quantity || 1;

  pushDataLayerEvent({
    event: "view_item",
    ecommerce: {
      currency: product.currency,
      value: product.price * quantity,
      items: [
        buildEcommerceItem({
          id: product.id,
          name: product.name,
          item_category: product.item_category,
          item_price: product.price,
          quantity,
        }),
      ],
    },
  });
};

export const trackAddToCartDataLayer = (product: ProductPayload) => {
  const quantity = product.quantity || 1;

  pushDataLayerEvent({
    event: "add_to_cart",
    ecommerce: {
      currency: product.currency,
      value: product.price * quantity,
      items: [
        buildEcommerceItem({
          id: product.id,
          name: product.name,
          item_category: product.item_category,
          item_price: product.price,
          quantity,
        }),
      ],
    },
  });
};

export const trackInitiateCheckoutDataLayer = (
  data: InitiateCheckoutPayload
) => {
  const userData = buildUserData(data.user_data);

  pushDataLayerEvent({
    event: "begin_checkout",
    checkout_id: data.id,
    ...(data.user_id ? { user_id: data.user_id } : {}),
    ...(userData ? { user_data: userData } : {}),
    ecommerce: {
      currency: data.currency,
      value: data.value,
      items: data.items.map(buildEcommerceItem),
    },
  });
};

export const trackPurchaseDataLayer = (order: PurchasePayload) => {
  const transactionId = order.transaction_id || order.order_id || order.id;
  const userData = buildUserData(order.user_data);

  pushDataLayerEvent({
    event: "purchase",
    ...(order.user_id ? { user_id: order.user_id } : {}),
    ...(userData ? { user_data: userData } : {}),
    ecommerce: {
      ...(transactionId ? { transaction_id: transactionId } : {}),
      currency: order.currency,
      value: order.value,
      ...(typeof order.tax === "number" ? { tax: order.tax } : {}),
      ...(typeof order.shipping === "number" ? { shipping: order.shipping } : {}),
      items: order.items.map(buildEcommerceItem),
    },
  });
};
