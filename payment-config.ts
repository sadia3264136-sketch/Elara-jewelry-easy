// Élara Fine Jewelry — payment account details.
// Edit this file with your real account details. Shown to customers when
// they choose JazzCash / EasyPaisa / NayaPay at checkout, so they know
// where to send payment before uploading their screenshot.

export const PAYMENT_ACCOUNTS = {
  jazzcash: {
    label: "JazzCash",
    accountTitle: "Replace with your account title",
    accountNumber: "0300-1234567",
  },
  easypaisa: {
    label: "EasyPaisa",
    accountTitle: "Replace with your account title",
    accountNumber: "0300-1234567",
  },
  nayapay: {
    label: "NayaPay",
    accountTitle: "Replace with your account title",
    // NayaPay ID (e.g. "yourname@nayapay") or account number — whichever
    // you give out to receive payments.
    accountNumber: "yourname@nayapay",
  },
} as const;

export type PaymentMethod = "cod" | keyof typeof PAYMENT_ACCOUNTS;

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: "Cash on Delivery",
  jazzcash: "JazzCash",
  easypaisa: "EasyPaisa",
  nayapay: "NayaPay",
};
