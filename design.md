# Rashmi Super Market: Website Design Document

## 1. Project brief

Rashmi Super Market is a proposed grocery retail business in Karnataka offering 100 grocery and household products at affordable prices, with home delivery and online ordering. It starts with 20 employees. This is a **logistics and supply chain management** project, so the site has two sides:

1. **Storefront** for customers: browse, order, track delivery.
2. **Operations console** for staff: purchasing, inventory, expiry, warehouse, delivery, sales.

**Goals:** a convenient shopping experience, clear supply chain management, inventory control and good customer service.
**Long-term vision:** improve performance, increase sales and open branches in Bengaluru, Mysuru, Goa, Pune and other cities.

## 2. Design direction: "From source to doorstep"

The memorable element is **the supply route**: one line with five stops (Supplier, Warehouse, Shelf, Billing, Doorstep). It appears large on the home page, becomes the order tracker for customers, and becomes the pipeline view for staff. Everything else stays calm and quiet.

Character: fresh, orderly, trustworthy, local. Like a well-kept store with clear aisle signs.

## 3. Color

| Token | Hex | Use |
|---|---|---|
| `--leaf` | `#14452F` | Brand, header, primary buttons |
| `--leaf-soft` | `#E4F0E7` | Section bands, selected states |
| `--turmeric` | `#F2B21B` | Offers, route progress (dark text only) |
| `--chilli` | `#B93A2B` | Expired, out of stock, errors |
| `--ink` | `#17211C` | Text |
| `--muted` | `#55635B` | Secondary text |
| `--rice` | `#FAFCFA` | Page background |
| `--white` | `#FFFFFF` | Cards, tables |
| `--line` | `#DCE5DF` | Borders |

Roughly 70% rice and white, 22% leaf, 8% turmeric and chilli. Never show status by color alone; add a text label. No gradients.

## 4. Typography

- Headings: **Bricolage Grotesque** (600, 700)
- Body and UI: **Figtree** (400, 500, 600)
- Fallback: `system-ui, sans-serif`
- Numbers in tables: `font-variant-numeric: tabular-nums`

| Style | Desktop | Mobile | Line height |
|---|---|---|---|
| Display | 64px | 40px | 1.05 |
| H1 | 44px | 32px | 1.15 |
| H2 | 32px | 26px | 1.2 |
| H3 | 22px | 20px | 1.3 |
| Body | 17px | 16px | 1.6 |
| Small | 14px | 14px | 1.5 |

Use sentence case. Keep text lines under 70 characters.

## 5. Spacing and layout

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px.
- Section padding: 96px desktop, 56px mobile.
- Content width: 1200px max; 24px side padding (16px on mobile).
- Grid: 12 columns desktop, 8 tablet, 4 mobile. Gap 24px.
- Radius: 6px inputs and buttons, 12px cards, 20px hero image.
- Prefer space and 1px borders to shadows. Shadow only on drawers and menus.
- Left-align text. Breakpoints: 640, 768, 1024, 1280px.

## 6. Components

- **Buttons:** primary (leaf, white text), secondary (leaf outline), text link. Minimum height 44px.
- **Product card:** square image, name, unit (e.g. 1 kg), price, stock label, "Add to cart" that turns into a quantity stepper.
- **Route tracker:** horizontal on desktop, vertical on mobile. Done stops filled leaf, current stop turmeric, future stops outlined.
- **Data table:** sticky header, search, filter, sort, 48px rows. Scrolls sideways on small screens.
- **Status labels:** In stock, Low stock, Out of stock, Expiring soon, Expired.
- **Also:** header, footer, cart drawer, stat tile, form field, toast, empty state.

**Motion:** 150 to 200ms transitions on user actions. The home route line draws once on load. Respect `prefers-reduced-motion`.

**Images:** real, bright photos of produce and shelves on plain backgrounds, with one consistent crop. Use only images you are allowed to use.

## 7. Pages

### Storefront

| Route | Page | Content |
|---|---|---|
| `/` | Home | Hero, supply route, categories, offers, fresh today, loyalty card, footer |
| `/shop` | Shop | All 100 products, search, category filter, sort |
| `/product/:id` | Product | Image, price, unit, stock, related items |
| `/cart` | Cart and checkout | Items, address, delivery slot, order summary |
| `/track/:orderId` | Track order | Route tracker with times |
| `/about` | About | Story, team, vision, expansion cities |
| `/contact` | Contact | Form, address, hours, WhatsApp link |

Home hero:
- Headline: "Daily groceries, from source to your doorstep"
- Text: "100 everyday essentials at fair prices, delivered to your home in Karnataka."
- Buttons: "Shop groceries" and "See how it reaches you"

```
| Logo        Shop  Offers  About  Contact       Search  Cart |
| Headline, text, buttons          |  Produce photo           |
| Supplier --- Warehouse --- Shelf --- Billing --- Doorstep   |
| Categories (8 tiles)                                        |
| Offers (4 product cards)                                    |
```

### Operations console (`/admin`)

| Route | Features |
|---|---|
| `/admin` | Today's sales, purchases, expenses, low stock, expiring items, pending deliveries |
| `/admin/inventory` | Stock quantity, reorder level, batch, expiry date |
| `/admin/purchases` | Suppliers and purchase orders: Draft, Ordered, Received |
| `/admin/warehouse` | Receive goods, check quality, add batch to stock |
| `/admin/orders` | Billing and online orders, status updates |
| `/admin/deliveries` | Assign staff, delivery status, sample GPS map |
| `/admin/reports` | Sales and purchase charts, top products, CSV export for Excel |
| `/admin/team` | 20 employees by role |

## 8. Supply chain logic

- **Reorder alert:** when `stock <= reorderLevel`, show "Low stock" and suggest a purchase order.
- **Reorder level:** `average daily sales × supplier lead time in days + safety stock`.
- **FEFO:** sell the batch that expires first.
- **Expiry:** "Expiring soon" within 7 days; block sale of expired batches.
- **Receiving:** stock increases only after goods are received and checked.
- **Sales:** confirming an order or bill reduces stock. Cancelling restores it.
- **Order status:** Placed, Packed, Out for delivery, Delivered (or Cancelled).

## 9. Data model

```ts
Product  { id, name, category, unit, price, image, reorderLevel }
Batch    { id, productId, quantity, expiryDate?, receivedAt }
Supplier { id, name, type, phone, leadTimeDays }
PurchaseOrder { id, supplierId, items[], status, orderedAt }
Order    { id, items[], total, channel, status, address, createdAt }
Delivery { id, orderId, staffId, status, updatedAt }
Employee { id, name, role }
Expense  { id, title, amount, date }
```

## 10. Product catalogue (100 items)

| Category | Items |
|---|---|
| Staples, pulses and spices (25) | Rice, Wheat flour, Rava, Maida, Toor dal, Moong dal, Chana dal, Urad dal, Masoor dal, Green gram, Sugar, Salt, Jaggery, Cooking oil, Ghee, Mustard seeds, Cumin seeds, Pepper, Turmeric powder, Chilli powder, Coriander powder, Garam masala, Sambar powder, Rasam powder, Biryani masala |
| Vegetables (13) | Onion, Potato, Tomato, Carrot, Beans, Cabbage, Cauliflower, Brinjal, Green chilli, Ginger, Garlic, Lemon, Cucumber |
| Fruits (7) | Apple, Banana, Orange, Grapes, Mango, Papaya, Pomegranate |
| Dry fruits and nuts (5) | Cashew nuts, Almonds, Raisins, Peanuts, Dates |
| Beverages and breakfast (7) | Tea powder, Coffee powder, Sugar-free sweetener, Horlicks, Bournvita, Cornflakes, Oats |
| Snacks, bakery and drinks (14) | Biscuits, Cookies, Bread, Rusk, Cakes, Noodles, Pasta, Vermicelli, Chips, Chocolates, Candies, Soft drinks, Fruit juice, Mineral water |
| Dairy (5) | Milk, Curd, Butter, Cheese, Paneer |
| Personal care (7) | Shampoo, Soap, Toothpaste, Toothbrush, Hair oil, Face wash, Sanitary pads |
| Household, cleaning and baby (17) | Detergent powder, Dishwashing liquid, Floor cleaner, Toilet cleaner, Handwash, Tissue paper, Toilet paper, Baby diapers, Baby powder, Mosquito repellent, Floor mop, Scrub pads, Garbage bags, Matchboxes, Batteries, Aluminium foil, Paper plates |

## 11. Team (20)

Store manager 1, Assistant manager 1, Accountant 1, Purchase manager 1, Inventory manager 1, Cashiers 3, Sales staff 4, Warehouse workers 2, Delivery staff 2, Security guards 2, Cleaning staff 2.

## 12. Technology and marketing on the site

| Business tool | In this website |
|---|---|
| Point of sale software | Billing screen in orders |
| Barcode scanner | Barcode search field (a USB scanner types into it) |
| Inventory software | Inventory module |
| Excel | CSV export |
| CCTV | Physical store only |
| GPS tracking | Sample delivery map |
| Accounting software | Sales, purchase and expense summary |
| E-commerce website | Storefront |

Marketing: festival offers, discounts, loyalty points, promotional banners, and Instagram, WhatsApp and Facebook links.

## 13. Tech stack and structure

React, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide icons. Version 1 uses local JSON data with `localStorage`, with no real payments or login. The admin area is a demo and is **not secure**. A later version can add Supabase or Firebase for database and login.

```
src/
  components/{ui,store,admin}/
  pages/{store,admin}/
  data/        products.json, suppliers.json, employees.json
  lib/         inventory.ts, format.ts, storage.ts
  types/
  styles/tokens.css
```

## 14. Quality rules

- Works from 360px wide upward.
- Text contrast at least 4.5:1, visible keyboard focus, labelled inputs, image alt text.
- Currency in rupees with `en-IN` formatting.
- Lazy-load images.
- Clear empty and error messages, e.g. "Your cart is empty. Browse groceries."
- Mark prices, suppliers, sales and staff names as sample data.

## 15. Build plan

1. Project setup, color and font tokens, header, footer.
2. Product data, shared components, Home and Shop.
3. Product page, cart, checkout, order tracking.
4. Admin layout, inventory, expiry and reorder logic.
5. Purchases, warehouse, orders, deliveries.
6. Reports, team, About, Contact.
7. Test mobile, accessibility and the full flow: purchase, receive, sell, deliver.
