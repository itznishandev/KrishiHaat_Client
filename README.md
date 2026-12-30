# KrishiHaat — Farm-to-Home Harvest Pre-Order Platform (Client)

**KrishiHaat** is a full-stack, role-based seasonal harvest pre-order marketplace connecting verified Bangladeshi farmer cooperatives directly with city households before harvest day—eliminating 3 to 4 layers of wholesale middlemen.

- **Live Application URL**: [https://krishihaatclient.vercel.app](https://krishihaatclient.vercel.app)
- **Live Server API URL**: [https://krishi-haat-server-seven.vercel.app](https://krishi-haat-server-seven.vercel.app)
- **Client GitHub Repository**: [https://github.com/itznishandev/KrishiHaat_Client](https://github.com/itznishandev/KrishiHaat_Client)
- **Server GitHub Repository**: [https://github.com/itznishandev/KrishiHaat_Server](https://github.com/itznishandev/KrishiHaat_Server)

---

## Submission Test Credentials

| Stakeholder Role | Email | Password | Account Highlights |
| --- | --- | --- | --- |
| **Admin** | `admin@krishihaat.com` | `AdminPass123` | Crop CRUD, Operator Verification, MongoDB Aggregation Analytics |
| **Operator (Verified)** | `operator@krishihaat.com` | `OperatorPass123` | Barind Orchard Collective (Rajshahi · Verified) |
| **Operator 2 (Verified)** | `operator2@krishihaat.com` | `OperatorPass123` | Sundarbans Mouali & Agro Co-op (Satkhira · Verified) |
| **Operator (Pending)** | `pending.operator@krishihaat.com` | `OperatorPass123` | Haor Fresh Fishery Cooperative (Awaiting Admin Verification) |
| **User (Buyer)** | `buyer@krishihaat.com` | `BuyerPass123` | Pre-Orders, SSLCommerz Payments, PDF Invoices, Delivered Reviews |

---

## Key Features

### 1. Multi-Role Authentication & Authorization (`BetterAuth` + `JWT`)
- **Email/Password & Google Login**: Built with **BetterAuth** (`mongodbAdapter`) storing extended stakeholder profiles (`role`, `phone`, `district`, `address`, `farmName`, `isVerified`) inside the unified `user` collection.
- **64-District Registration**: Buyers and Farmer Operators select from all 64 districts of Bangladesh; Admin registration is blocked on both client and server.
- **Reload-Safe Protected Dashboards**: Private routes hydrate JWT + BetterAuth session cleanly before enforcing role access—reloading any dashboard route never prematurely redirects a logged-in user to `/login`.

### 2. Seasonal Harvest Pre-Orders & SSLCommerz Sandbox Checkout
- **Live Kg Allocation**: Buyers browse equal-height harvest batch cards, inspect orchard origin, capacity progress bars, and live BDT totals (`quantityKg × pricePerKg + deliveryCharge` recalculated strictly on the server).
- **SSLCommerz Validation Flow**: Initiates real SSLCommerz Sandbox sessions (`BDT`), validates `val_id` server-to-server on callback, records `VALID` / `FAILED` / `CANCELLED` transactions in `payments`, and decrements `availableKg` atomically.
- **Fulfilment Lifecycle Cascade**: Operators transition batches `open → dispatched → delivered` (updating all confirmed buyer orders automatically) or cancel failed crops (`open → cancelled`, moving confirmed orders to `Refund Pending`).

### 3. Google Gemini AI Integration (3 Grounded AI Capabilities)
All Gemini API calls execute strictly on the server (`modules/ai`), grounded with real live MongoDB open batches and active crops:
1. **AI Harvest Assistant Chatbot (`/ai-assistant`)**: Answers buyer questions in **English or Bangla** (e.g. *"I need 10 kg of good mango in Dhaka this month"*) and renders live clickable harvest batch cards from the database.
2. **AI Crop Storage & Recipe Guide (`/batches/[id]`)**: Generates Bangladeshi home-preservation steps, ripeness checks, and traditional recipes tailored to each batch's crop and origin district.
3. **Operator AI Batch Description Writer & Fair Price Advisor (`/dashboard/operator/add-batch`)**: Benchmarks live KrishiHaat BDT/kg rates for the selected crop and drafts authentic orchard descriptions from grower keywords.

### 4. All 4 Challenge Requirements Implemented
- **Challenge 1 — Server-Side Search, Filter & Sort**: URL-persisted (`useSearchParams`) MongoDB search across batch title & crop name, category & district filters, and sorting (`price-asc`, `price-desc`, `harvest-asc`).
- **Challenge 2 — JWT & Role-Based Middlewares**: `verifyToken`, `verifyUser`, `verifyOperator`, `verifyVerifiedOperator`, and `verifyAdmin` returning `401` / `403` and filtering strictly by `req.user.email`.
- **Challenge 3 — Server-Side Pagination**: 9 open batches per page with Previous/Next and page numbers, resetting to page 1 whenever filters change.
- **Challenge 4 — Atomic No-Overselling**: Single conditional `Batch.findOneAndUpdate({ _id, status: "open", availableKg: { $gte: quantityKg } }, { $inc: { availableKg: -quantityKg } })` during payment validation—automatically transitioning race-condition orders to `cancelled` + `refund_pending`.

### 5. All 5 Optional Differentiators Included
1. **Rating & Review**: Buyers rate (1–5 stars) and review `delivered` orders, updating farm average ratings on batch cards and detail pages.
2. **Multiple Gemini AI Features**: Buyer Harvest Assistant + Crop Storage/Recipe Guide + Operator Batch Description & Price Advisor.
3. **Downloadable Invoice PDF**: One-click PDF harvest receipt generation (`jspdf`) on `/payment/success` and `/dashboard/user/orders`.
4. **Bangla / English (`EN | বাং`) Toggle**: Instant bilingual toggle across public navigation, hero, workflow, and batch cards.
5. **Dark / Light Mode**: High-contrast editorial light & dark theme persisted across storefront and dashboards.

---

## NPM Packages Used

- **Core**: `next` (App Router), `react`, `react-dom`, `tailwindcss`
- **Auth & Security**: `better-auth`, `jsonwebtoken`, `bcryptjs`
- **Database**: `mongoose`, `mongodb`
- **AI**: `@google/genai` (server-side only)
- **Motion, Icons & Feedback**: `framer-motion`, `lucide-react`, `sonner`
- **PDF & Utilities**: `jspdf`, `clsx`, `tailwind-merge`

---

## Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/krishihaat_db?retryWrites=true&w=majority
MONGODB_DB=krishihaat_db
JWT_SECRET=your_jwt_secret_key
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
SSLCOMMERZ_STORE_ID=testbox
SSLCOMMERZ_STORE_PASS=qwerty
SSLCOMMERZ_IS_LIVE=false
GEMINI_API_KEY=your_google_gemini_api_key
```

---

## Local Development

```bash
git clone https://github.com/itznishandev/KrishiHaat_Client.git
cd KrishiHaat_Client
npm install --legacy-peer-deps
cp .env.example .env.local
npm run dev
```
