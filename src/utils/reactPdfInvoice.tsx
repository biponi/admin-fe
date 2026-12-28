import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image as PDFImage,
  pdf,
} from "@react-pdf/renderer";
import { IOrder } from "../pages/order/interface";
import { BRAND_CONFIG } from "../config/brand";
import { getProductById } from "../api/product";
import { getVariationImageUrl } from "./functions";

// IMPORTANT: Download NotoSansBengali-Regular.ttf from Google Fonts
// and place it in public/fonts/NotoSansBengali-Regular.ttf
// Download link: https://fonts.google.com/noto/specimen/Noto+Sans+Bengali

// Register the font from your local public folder
Font.register({
  family: "BengaliFont",
  src: "/fonts/NotoSansBengali-Regular.ttf",
});

const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    fontFamily: "BengaliFont",
    fontSize: 9,
    paddingBottom: 50,
  },
  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 20,
    paddingBottom: 12,
    borderBottom: "2pt solid #000000",
  },
  logoSection: {
    flexDirection: "column",
  },
  logo: {
    width: 70,
    height: 40,
    objectFit: "contain",
    marginBottom: 4,
  },
  companyInfo: {
    marginTop: 0,
  },
  companyDetail: {
    fontSize: 7,
    color: "#333333",
    marginBottom: 1,
    lineHeight: 1.3,
  },
  invoiceSection: {
    alignItems: "flex-end",
  },
  invoiceTitle: {
    fontSize: 20,
    letterSpacing: 2,
    marginBottom: 5,
  },
  invoiceMeta: {
    alignItems: "flex-end",
  },
  invoiceMetaRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  invoiceMetaLabel: {
    fontSize: 8,
    width: 70,
    textAlign: "right",
  },
  invoiceMetaValue: {
    fontSize: 8,
    width: 80,
    textAlign: "right",
  },
  // Content
  content: {
    padding: 20,
    paddingTop: 12,
    flex: 1,
  },
  // Addresses Section
  addressSection: {
    flexDirection: "row",
    marginBottom: 12,
    gap: 15,
  },
  addressBox: {
    flex: 1,
  },
  addressTitle: {
    fontSize: 7,
    letterSpacing: 1,
    borderBottom: "1pt solid #000000",
    paddingBottom: 3,
    marginBottom: 5,
  },
  addressText: {
    fontSize: 8,
    lineHeight: 1.3,
    marginBottom: 1,
  },
  addressTextBold: {
    fontSize: 9,
    marginBottom: 2,
  },
  // Order Info Bar
  orderInfoBar: {
    flexDirection: "row",
    backgroundColor: "#dcdde1",
    padding: 6,
    marginBottom: 10,
  },
  orderInfoItem: {
    flex: 1,
    alignItems: "center",
  },
  orderInfoLabel: {
    fontSize: 7,
    color: "#1e272e",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  orderInfoValue: {
    fontSize: 8,
    color: "#1e272e",
  },
  orderInfoDivider: {
    width: 1,
    backgroundColor: "#444444",
    marginHorizontal: 8,
  },
  // Notes
  notesBox: {
    flex: 1,
    border: "1pt solid #000000",
    padding: 6,
  },
  notesTitle: {
    fontSize: 7,
    letterSpacing: 0.5,
    marginBottom: 3,
    borderBottom: "0.5pt solid #000000",
    paddingBottom: 2,
    width: "100%",
  },
  notesText: {
    fontSize: 7,
    lineHeight: 1.15,
    textAlign: "left",
  },
  // Table
  table: {
    marginBottom: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#dcdde1",
    padding: 5,
  },
  tableHeaderCell: {
    color: "#1e272e",
    fontSize: 7,
    letterSpacing: 0.5,
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "0.5pt solid #CCCCCC",
    padding: 2,
    paddingVertical: 2,
    minHeight: 10,
    alignItems: "center",
  },
  tableRowAlt: {
    backgroundColor: "#F5F5F5",
  },
  tableCell: {
    fontSize: 8,
    textAlign: "center",
  },
  quantityText: {
    textAlign: "center",
    padding: 4,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    border: "1px solid #cccccc",
  },
  tableCellProduct: {
    fontSize: 8,
    textAlign: "left",
  },
  skuText: {
    fontSize: 6,
    textAlign: "left",
    color: "#888888",
    marginTop: 1,
  },
  tableCellRight: {
    textAlign: "right",
  },
  productImage: {
    width: 24,
    height: 24,
    objectFit: "contain",
    marginLeft: 0,
  },
  // Summary
  summaryContainer: {
    flexDirection: "row",
    gap: 15,
  },
  summaryBox: {
    width: 200,
    flexShrink: 0,
    border: "1pt solid #000000",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 5,
    borderBottom: "0.5pt solid #CCCCCC",
  },
  summaryRowLast: {
    borderBottom: "none",
  },
  summaryRowTotal: {
    backgroundColor: "#dcdde1",
    borderBottom: "none",
    color: "#1e272e",
  },
  summaryLabel: {
    fontSize: 8,
  },
  summaryValue: {
    fontSize: 8,
  },
  summaryLabelTotal: {
    fontSize: 9,
    color: "#1e272e",
  },
  summaryValueTotal: {
    fontSize: 9,
    color: "#1e272e",
  },
  // Payment Info
  paymentSection: {
    marginTop: 12,
    flexDirection: "row",
    gap: 15,
  },
  paymentBox: {
    flex: 1,
    border: "1pt solid #000000",
    padding: 8,
  },
  paymentTitle: {
    fontSize: 7,
    letterSpacing: 1,
    marginBottom: 5,
    borderBottom: "0.5pt solid #000000",
    paddingBottom: 3,
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  paymentLabel: {
    fontSize: 7,
  },
  paymentValue: {
    fontSize: 7,
  },
  // Footer
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTop: "1pt solid #000000",
    padding: 10,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLeft: {
    flex: 1,
  },
  footerText: {
    fontSize: 6,
    color: "#666666",
    marginBottom: 1,
  },
  footerCenter: {
    flex: 1,
    alignItems: "center",
  },
  thankYou: {
    fontSize: 8,
    letterSpacing: 1,
  },
  footerRight: {
    flex: 1,
    alignItems: "flex-end",
  },
  pageNumber: {
    fontSize: 7,
  },
});

// Helper function to fetch and convert image to base64 for PDF
const fetchImageAsBase64 = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url, {
      mode: "cors",
      credentials: "omit",
    });

    if (!response.ok) {
      return url;
    }

    const blob = await response.blob();

    return new Promise((resolve) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = reader.result as string;

        if (blob.type === "image/webp") {
          const img = new Image();

          img.onload = () => {
            try {
              const canvas = document.createElement("canvas");
              canvas.width = img.width;
              canvas.height = img.height;
              const ctx = canvas.getContext("2d");

              if (!ctx) {
                resolve(result);
                return;
              }

              ctx.drawImage(img, 0, 0);
              const pngDataUrl = canvas.toDataURL("image/png");
              resolve(pngDataUrl);
            } catch {
              resolve(result);
            }
          };

          img.onerror = () => {
            resolve(result);
          };

          img.src = result;
        } else {
          resolve(result);
        }
      };

      reader.onerror = () => {
        resolve(url);
      };

      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
};

interface InvoiceDocumentProps {
  order: IOrder;
  logoImage?: string;
}

const InvoiceDocument: React.FC<InvoiceDocumentProps> = ({
  order,
  logoImage,
}) => {
  const orderDate = new Date(order.timestamps.createdAt).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    },
  );
  const invoiceNumber = `INV-${order.orderNumber}`;
  const subtotal = order.totalPrice;
  const discount = order.discount || 0;
  const shipping = order.deliveryCharge;
  const total = subtotal + shipping - discount;
  const paid = order.paid;
  const due = order.remaining;

  return (
    <Document>
      <Page size='A4' style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoSection}>
            <PDFImage
              style={styles.logo}
              src={logoImage || BRAND_CONFIG.invoiceLogoUrl}
            />
            <View style={styles.companyInfo}>
              <Text style={styles.companyDetail}>{BRAND_CONFIG.address}</Text>
              <Text style={styles.companyDetail}>{BRAND_CONFIG.phone}</Text>
              <Text style={styles.companyDetail}>
                {BRAND_CONFIG.website.replace('https://', '').replace('http://', '')}
              </Text>
            </View>
          </View>
          <View style={styles.invoiceSection}>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <View style={styles.invoiceMeta}>
              <View style={styles.invoiceMetaRow}>
                <Text style={styles.invoiceMetaLabel}>Invoice No:</Text>
                <Text style={styles.invoiceMetaValue}>{invoiceNumber}</Text>
              </View>
              <View style={styles.invoiceMetaRow}>
                <Text style={styles.invoiceMetaLabel}>Date:</Text>
                <Text style={styles.invoiceMetaValue}>{orderDate}</Text>
              </View>
              <View style={styles.invoiceMetaRow}>
                <Text style={styles.invoiceMetaLabel}>Payment:</Text>
                <Text style={styles.invoiceMetaValue}>
                  {order.payment?.[0]?.paymentType || "Cash On Delivery"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {/* Address Section */}
          <View style={styles.addressSection}>
            <View style={styles.addressBox}>
              <Text style={styles.addressTitle}>BILL TO</Text>
              <Text style={styles.addressTextBold}>
                {order.customer?.name || ""}
              </Text>
              <Text style={styles.addressText}>
                {order.customer?.phoneNumber || ""}
              </Text>
              <Text style={styles.addressText}>
                {order.shipping?.address || ""}
              </Text>
              <Text style={styles.addressText}>
                {order.shipping?.district && order.shipping?.division
                  ? `${order.shipping.district}, ${order.shipping.division}`
                  : ""}
              </Text>
            </View>
            <View style={styles.addressBox}>
              <Text style={styles.addressTitle}>SHIP TO</Text>
              <Text style={styles.addressTextBold}>
                {order.customer?.name || ""}
              </Text>
              <Text style={styles.addressText}>
                {order.customer?.phoneNumber || ""}
              </Text>
              <Text style={styles.addressText}>
                {order.shipping?.address || ""}
              </Text>
              <Text style={styles.addressText}>
                {order.shipping?.district && order.shipping?.division
                  ? `${order.shipping.district}, ${order.shipping.division}`
                  : ""}
              </Text>
            </View>
          </View>

          {/* Order Info Bar */}
          <View style={styles.orderInfoBar}>
            <View style={styles.orderInfoItem}>
              <Text style={styles.orderInfoLabel}>ORDER NUMBER</Text>
              <Text style={styles.orderInfoValue}>{order.orderNumber}</Text>
            </View>
            <View style={styles.orderInfoDivider} />
            <View style={styles.orderInfoItem}>
              <Text style={styles.orderInfoLabel}>TRACKING ID</Text>
              <Text style={styles.orderInfoValue}>{order.id}</Text>
            </View>
            <View style={styles.orderInfoDivider} />
            <View style={styles.orderInfoItem}>
              <Text style={styles.orderInfoLabel}>ORDER DATE</Text>
              <Text style={styles.orderInfoValue}>{orderDate}</Text>
            </View>
          </View>

          {/* Products Table */}
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { width: "5%" }]}>#</Text>
              <Text
                style={[
                  styles.tableHeaderCell,
                  { width: "15%", textAlign: "left" },
                ]}>
                IMAGE
              </Text>
              <Text
                style={[
                  styles.tableHeaderCell,
                  { width: "20%", textAlign: "left" },
                ]}>
                PRODUCT TITLE
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "18%" }]}>
                VARIANT
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "8%" }]}>QTY</Text>
              <Text
                style={[
                  styles.tableHeaderCell,
                  { width: "12%", textAlign: "right" },
                ]}>
                PRICE
              </Text>
              <Text
                style={[
                  styles.tableHeaderCell,
                  { width: "10%", textAlign: "right" },
                ]}>
                DISC
              </Text>
              <Text
                style={[
                  styles.tableHeaderCell,
                  { width: "12%", textAlign: "right" },
                ]}>
                AMOUNT
              </Text>
            </View>
            {order.products.map((product, index) => (
              <View
                key={index}
                style={[
                  styles.tableRow,
                  index % 2 === 1 ? styles.tableRowAlt : {},
                ]}>
                <Text style={[styles.tableCell, { width: "5%" }]}>
                  {index + 1}
                </Text>
                <View
                  style={{
                    width: "15%",
                    alignItems: "flex-start",
                    justifyContent: "center",
                    paddingLeft: 2,
                  }}>
                  {product.thumbnail && (
                    <PDFImage
                      style={styles.productImage}
                      src={product.thumbnail}
                    />
                  )}
                </View>
                <View style={{ width: "20%" }}>
                  <Text style={styles.tableCellProduct}>
                    {product.name ? product.name.toUpperCase() : ""}
                  </Text>
                  {product.sku && (
                    <Text style={styles.skuText}>SKU: {product.sku}</Text>
                  )}
                </View>
                <Text style={[styles.tableCell, { width: "18%" }]}>
                  {!product?.variation
                    ? "—"
                    : `${product.variation?.color || ""}${
                        product.variation?.size
                          ? ` / ${product.variation.size}`
                          : ""
                      }`}
                </Text>
                <Text
                  style={[
                    styles.tableCell,
                    styles.quantityText,
                    { width: "8%" },
                  ]}>
                  {` ${product.quantity || 0}`}
                </Text>
                <Text
                  style={[
                    styles.tableCell,
                    styles.tableCellRight,
                    { width: "12%" },
                  ]}>
                  {`${BRAND_CONFIG.currency} ${(product.unitPrice || 0).toFixed(0)}`}
                </Text>
                <Text
                  style={[
                    styles.tableCell,
                    styles.tableCellRight,
                    { width: "10%" },
                  ]}>
                  {`${BRAND_CONFIG.currency} ${(product.discount || 0).toFixed(0)}`}
                </Text>
                <Text
                  style={[
                    styles.tableCell,
                    styles.tableCellRight,
                    { width: "12%" },
                  ]}>
                  {`${BRAND_CONFIG.currency} ${(
                    (product.quantity || 0) * (product.unitPrice || 0) -
                    (product.discount || 0)
                  ).toFixed(0)}`}
                </Text>
              </View>
            ))}
          </View>

          {/* Summary */}
          <View style={styles.summaryContainer}>
            {/* Special Notes */}
            {order.notes && (
              <View style={styles.notesBox}>
                <Text style={styles.notesTitle}>SPECIAL INSTRUCTIONS</Text>
                <Text style={styles.notesText}>{order.notes.trim()}</Text>
              </View>
            )}
            <View style={styles.summaryBox}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>
                  {`${BRAND_CONFIG.currency} ${subtotal.toFixed(0)}`}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Discount</Text>
                <Text style={styles.summaryValue}>
                  {`−${BRAND_CONFIG.currency} ${discount.toFixed(0)}`}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text style={styles.summaryValue}>
                  {`${BRAND_CONFIG.currency} ${shipping.toFixed(0)}`}
                </Text>
              </View>
              <View style={[styles.summaryRow, styles.summaryRowTotal]}>
                <Text style={styles.summaryLabelTotal}>TOTAL</Text>
                <Text style={styles.summaryValueTotal}>
                  {`${BRAND_CONFIG.currency} ${total.toFixed(0)}`}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Amount Paid</Text>
                <Text style={styles.summaryValue}>
                  {`${BRAND_CONFIG.currency} ${paid.toFixed(0)}`}
                </Text>
              </View>
              <View
                style={[
                  styles.summaryRow,
                  styles.summaryRowLast,
                  styles.summaryRowTotal,
                ]}>
                <Text style={[styles.summaryLabelTotal, { fontSize: 9 }]}>
                  BALANCE DUE
                </Text>
                <Text
                  style={[
                    styles.summaryValue,
                    { fontSize: 9, color: "#1e272e" },
                  ]}>
                  {`${BRAND_CONFIG.currency} ${due.toFixed(0)}`}
                </Text>
              </View>
            </View>
          </View>

          {/* Payment Terms */}
          <View style={styles.paymentSection}>
            <View style={styles.paymentBox}>
              <Text style={styles.paymentTitle}>PAYMENT INFORMATION</Text>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Method</Text>
                <Text style={styles.paymentValue}>
                  {order.payment?.[0]?.paymentType || "Cash On Delivery"}
                </Text>
              </View>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Status</Text>
                <Text style={styles.paymentValue}>
                  {due > 0 ? (paid > 0 ? "Partial" : "Unpaid") : "Paid"}
                </Text>
              </View>
            </View>
            <View style={styles.paymentBox}>
              <Text style={styles.paymentTitle}>TERMS & CONDITIONS</Text>
              <Text style={[styles.paymentLabel, { lineHeight: 1.3 }]}>
                {`• Please inspect items upon delivery\n• Contact us within 24hrs for any issues`}
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <View style={styles.footerLeft}>
            <Text style={styles.footerText}>{BRAND_CONFIG.email}</Text>
            <Text style={styles.footerText}>
              Questions? Contact us at {BRAND_CONFIG.phone}
            </Text>
          </View>
          <View style={styles.footerCenter}>
            <Text style={styles.thankYou}>THANK YOU FOR YOUR ORDER</Text>
          </View>
          <View style={styles.footerRight}>
            <Text
              style={styles.pageNumber}
              render={({ pageNumber, totalPages }) =>
                `Page ${pageNumber} of ${totalPages}`
              }
            />
          </View>
        </View>
      </Page>
    </Document>
  );
};

// Resolve the image for the selected variant of a fetched product:
// variant's own images first, then its image group, else null
const resolveVariantImage = (
  productData: any,
  variantId?: string,
): string | null => {
  if (!variantId) return null;
  const variant = productData?.variation?.find((v: any) => v.id === variantId);
  return getVariationImageUrl(variant, productData?.imageGroups);
};

// Helper function to preload images from order
const preloadOrderImages = async (order: IOrder) => {
  const logoUrl = BRAND_CONFIG.invoiceLogoUrl;

  const logoBase64 = await fetchImageAsBase64(logoUrl);

  // Fetch products for line items with a selected variant so the invoice can
  // show the variant's image instead of the product's main thumbnail
  const variantProductIds = [
    ...new Set(
      order.products
        .filter(
          (p) =>
            p.productId && (p.variantId || p.variation?.id || p.variant?.id),
        )
        .map((p) => p.productId),
    ),
  ];
  const productCache = new Map<string, any>();
  await Promise.all(
    variantProductIds.map(async (productId) => {
      try {
        const res = await getProductById(productId);
        if (res.success && res.data) productCache.set(productId, res.data);
      } catch {
        // fall back to the stored thumbnail below
      }
    }),
  );

  const productImagesMap: Record<string, string> = {};
  const imagePromises = order.products
    .map(async (product) => {
      const variantId =
        product.variantId || product.variation?.id || product.variant?.id;
      const variantImage = variantId
        ? resolveVariantImage(productCache.get(product.productId), variantId)
        : null;
      const imageUrl = variantImage || product.thumbnail;
      if (imageUrl) {
        const base64 = await fetchImageAsBase64(imageUrl);
        productImagesMap[product.id] = base64;
      }
    });

  await Promise.all(imagePromises);

  return { logoBase64, productImagesMap };
};

// Export functions
export const generateReactPdfInvoice = async (order: IOrder) => {
  const { logoBase64, productImagesMap } = await preloadOrderImages(order);

  const orderWithBase64Images = {
    ...order,
    products: order.products.map((product) => ({
      ...product,
      thumbnail: productImagesMap[product.id] || product.thumbnail,
    })),
  };

  const blob = await pdf(
    <InvoiceDocument order={orderWithBase64Images} logoImage={logoBase64} />,
  ).toBlob();

  const objectUrlsToClean = [
    logoBase64,
    ...Object.values(productImagesMap),
  ].filter((url) => url.startsWith("blob:"));

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `invoice-${order.orderNumber}.pdf`;
  link.click();
  URL.revokeObjectURL(url);

  objectUrlsToClean.forEach((objectUrl) => {
    URL.revokeObjectURL(objectUrl);
  });
};

export const generateReactPdfInvoiceBlob = async (
  order: IOrder,
): Promise<Blob> => {
  const { logoBase64, productImagesMap } = await preloadOrderImages(order);

  const orderWithBase64Images = {
    ...order,
    products: order.products.map((product) => ({
      ...product,
      thumbnail: productImagesMap[product.id] || product.thumbnail,
    })),
  };

  const blob = await pdf(
    <InvoiceDocument order={orderWithBase64Images} logoImage={logoBase64} />,
  ).toBlob();

  setTimeout(() => {
    const objectUrlsToClean = [
      logoBase64,
      ...Object.values(productImagesMap),
    ].filter((url) => url.startsWith("blob:"));

    objectUrlsToClean.forEach((objectUrl) => {
      URL.revokeObjectURL(objectUrl);
    });
  }, 5000);

  return blob;
};

export default InvoiceDocument;
