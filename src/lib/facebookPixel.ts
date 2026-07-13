import { SHA256 } from "crypto-js";
declare global {
  interface Window {
    fbq: (...args: any[]) => void;
    _fbq?: any;
  }
}

const hash = (value?: string) => {
  if (!value) return undefined;
  return SHA256(value.trim().toLowerCase()).toString();
};

export const initFacebookPixel = (pixelId: string) => {
  if (typeof window === "undefined") return;

  if (window.fbq && (window.fbq as any).loaded) return;

  (function (f: any, b: Document, e: string, v: string) {
    if (f.fbq) return;

    const n: any = function (...args: any[]) {
      n.callMethod
        ? n.callMethod.apply(n, args)
        : n.queue.push(args);
    };

    if (!f._fbq) f._fbq = n;

    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];

    const t = b.createElement(e) as HTMLScriptElement;
    t.async = true;
    t.src = v;

    const s = b.getElementsByTagName(e)[0];
    s.parentNode?.insertBefore(t, s);

    f.fbq = n;
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

  window.fbq("init", pixelId);
};

export const trackPageView = (testCode?: string) => {
  if (typeof window === "undefined" || !window.fbq) return;

  window.fbq("track", "PageView", {}, {
    test_event_code: testCode,
  });
};

type ProductPayload = {
  id: string | number;
  name: string;
  price: number;
  currency: string;
};

type PurchasePayload = {
  order_id?: string;
  value: number;
  currency: string;
  id: string;
  items: Array<{
    id: string | number;
    quantity: number;
    item_price: number;
  }>;
};

type InitiateCheckoutPayload = {
  value: number;
  currency: string;
  id: string;
  items: Array<{
    id: string | number;
    quantity: number;
    item_price: number;
  }>;
};


export const trackViewContent = (
  product: ProductPayload,
  testCode?: string
) => {
  if (typeof window === "undefined" || !window.fbq) return;

  window.fbq(
    "track",
    "ViewContent",
    {
      content_ids: [product.id],
      content_name: product.name,
      value: product.price,
      currency: product.currency,
    },
    {
      test_event_code: testCode,
    }
  );
};


export const trackAddToCart = (
  product: ProductPayload,
  testCode?: string
) => {
  if (typeof window === "undefined" || !window.fbq) return;

  window.fbq(
    "track",
    "AddToCart",
    {
      content_ids: [product.id],
      content_name: product.name,
      value: product.price,
      currency: product.currency,
    },
    {
      test_event_code: testCode,
    }
  );
};


export const trackPurchase = (
  order: PurchasePayload,
  testCode?: string
) => {
  if (typeof window === "undefined" || !window.fbq) return;

  const contentIds = order.items.map((item) => item.id);

  const totalQuantity = order.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  window.fbq(
    "track",
    "Purchase",
    {
      order_id: order.id,
      value: order.value,
      currency: order.currency,
      content_ids: contentIds,
      content_type: "product",

      contents: order.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        item_price: item.item_price,
      })),

      num_items: totalQuantity,
    },
    {
      eventID: order.id,
      test_event_code: testCode,
    }
  );
};


export const trackInitiateCheckout = (
  data: InitiateCheckoutPayload,
  testCode?: string
) => {
  if (typeof window === "undefined" || !window.fbq) return;

  const contentIds = data.items.map((item) => item.id);

  const totalQuantity = data.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  window.fbq(
    "track",
    "InitiateCheckout",
    {
      value: data.value,
      currency: data.currency,
      content_ids: contentIds,
      content_type: "product",

      contents: data.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        item_price: item.item_price,
      })),

      num_items: totalQuantity,
    },
    {
      eventID: data.id,
      test_event_code: testCode,
    }
  );
};

export const initCustomerData = (pixelId: string, user?: {
  email?: string;
  phone?: string;
  firstName?: string;
}) => {
  if (typeof window === "undefined" || !window.fbq) return;

  const userData = {
    em: hash(user?.email),
    ph: hash(user?.phone),
    fn: hash(user?.firstName),
  };

  window.fbq("init", pixelId, userData);
};