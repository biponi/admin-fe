import type { IOrder } from "../interface";
import type { SortOption } from "../components/MobileSortSheet";

export function sortOrders(orders: IOrder[], sort: SortOption | null): IOrder[] {
  if (!sort) return orders;
  const sorted = [...orders].sort((a, b) => {
    switch (sort) {
      case "date-desc":
        return new Date(b.timestamps.createdAt).getTime() - new Date(a.timestamps.createdAt).getTime();
      case "date-asc":
        return new Date(a.timestamps.createdAt).getTime() - new Date(b.timestamps.createdAt).getTime();
      case "amount-desc":
        return b.totalPrice - a.totalPrice;
      case "amount-asc":
        return a.totalPrice - b.totalPrice;
      case "status":
        return String(a.status).localeCompare(String(b.status));
    }
  });
  return sorted;
}
