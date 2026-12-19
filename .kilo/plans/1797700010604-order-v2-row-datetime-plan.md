# Order List V2: Show Date + Time Instead of Relative Period Sentence

## Problem

In Order List V2 (`src/pages/order-v2/`), every order row currently shows a relative
period sentence (e.g. "2 hours ago") via `formatDate(order.timestamps.createdAt, "relative")`,
which calls date-fns `formatDistanceToNow` (src/pages/order-v2/lib/utils.ts:40).
The user wants actual date and time displayed instead.

## Decision (user-confirmed)

- **Desktop table (OrderTable):** keep date on line 1 (`MMM dd, yyyy`), replace the
  period sentence on line 2 with the time only (e.g. `5:06 PM`).
- **Card view (OrderCard) and Mobile view (MobileOrderList):** show compact datetime
  (e.g. `Dec 19, 2026, 5:06 PM`) in place of the period sentence.

## Changes

### 1. `src/pages/order-v2/lib/utils.ts` — extend `formatDate` (line ~31)

Add two styles to the switch:

```ts
case 'datetime':
  return format(dateObj, 'MMM dd, yyyy, h:mm a');
case 'time':
  return format(dateObj, 'h:mm a');
```

Update the `style` union type to `'short' | 'long' | 'relative' | 'datetime' | 'time'`.

### 2. `src/pages/order-v2/components/OrderTable.tsx` (line 349)

Change the sub-line from `"relative"` to `"time"` so the Date cell renders:

- Line 1: `MMM dd, yyyy` (unchanged, line 346)
- Line 2: `5:06 PM` (was "2 hours ago")

### 3. `src/pages/order-v2/components/OrderCard.tsx` (line 129)

Change `formatDate(order.timestamps.createdAt, "relative")` to
`formatDate(order.timestamps.createdAt, "datetime")`.

### 4. `src/pages/order-v2/components/MobileOrderList.tsx` (line 283)

Change `formatDate(order.timestamps.createdAt, "relative")` to
`formatDate(order.timestamps.createdAt, "datetime")`.

## Out of scope

- `FraudDetectionContent.tsx` uses dayjs relativeTime for fraud-event text, not row
  dates — leave untouched.
- V1 order list (`src/pages/order/orderList.tsx`) — untouched.
- No other call sites use the `"relative"` style inside order-v2 row components.

## Risks

- Low risk: pure display formatting, no data or state changes.
- Table column width: time string ("5:06 PM") is similar length to "2 hours ago",
  no layout shift expected.

## Validation

1. Run the app's dev server and open the Order List V2 page.
2. Desktop table view: Date column shows date on top, time below (no period sentence).
3. Switch to card view mode: rows show "Dec 19, 2026, 5:06 PM".
4. Mobile viewport: rows show compact datetime.
5. Run typecheck/lint (`tsc`/eslint) for the touched files.
