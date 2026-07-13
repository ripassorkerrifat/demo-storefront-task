export type FacebookPixelItem = {
    pixel_id: string;
    test_event_code?: string;
};

export type FacebookPixelResponse = {
    enabled: boolean;
    pixels: FacebookPixelItem[];
};

export type ViewContentPayload = {
  id: string | number;
  name: string;
  price: number;
  currency: string;
};


export type PurchaseItem = {
  id: string | number;
  quantity: number;
  item_price: number;
};

export type PurchasePayload = {
  id?: string;
  value: number;
  currency: string;
  items: PurchaseItem[];
};
