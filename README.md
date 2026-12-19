# ROUTOGETHER — Intelligent Collective Travel & Multi-Modal Booking Platform

> **Primary Tagline:** *"Travel Together. Save Together."*  
> **Secondary Tagline:** *"One Route. Shared Savings."*  
> **Product Category:** Intelligent Collective Travel & Multi-Modal Booking Marketplace.

---

## 1. Product Vision & Problem Statement

Travelling to one's hometown during peak Indian festivals (Diwali, Chhath Puja, Durga Puja, Eid, Christmas) and vacation seasons has become prohibitively expensive due to predatory dynamic surge pricing. For example, a single flight ticket between Bengaluru and Delhi normally priced at ₹6,000 routinely surges to ₹18,000+ during Diwali.

Tens of thousands of passengers travelling on identical corridors independently bear the brunt of surge algorithms. **ROUTOGETHER** transforms this fragmented individual travel demand into collective purchasing power:

1. **Demand Aggregation:** Connects compatible passengers travelling on identical or flexible dates.
2. **3-Stage Participation:** Transparently distinguishes **Interested** (zero-cost exploration), **Committed** (budget-pledged), and **Confirmed** (paid & ticketed) travellers.
3. **Bulk Carrier Negotiation:** Unlocks group desk negotiation with commercial airlines, verified coach operators, and fleet charters when groups reach minimum thresholds (e.g. 20–35 pax).
4. **Smart Fare & Mode Comparison:** Compares direct solo retail fares, negotiated group blocks, and regulated rail journeys across India.
5. **Alternative Recommendations Engine:** If a group misses its threshold or a carrier refuses discounts, the platform automatically recommends smart alternatives (shifting dates by ±1 day, switching to luxury AC sleeper buses, or connecting transit hubs).
6. **Core Transparency Guarantee:** *"Never guarantee a group discount. A negotiated group fare is an opportunity, not a promise."*

---

## 2. Brand Identity & Design System

- **Midnight Journey (`#102A43`):** Primary navy for navigation, headings, and important structural containers.
- **Indian Saffron (`#F5A34A`):** Vivid saffron for primary call-to-actions, badges, and brand highlights.
- **Journey Teal (`#19A7A0`):** Interactive accents, progress highlights, and secondary elements.
- **Savings Mint (`#DDF4ED`):** Positive savings indicators, confirmed booking banners, and success feedback.
- **Cloud White (`#F5F7FA`):** Clean page backgrounds.
- **Slate Charcoal (`#263746`):** Legible typography and card borders.
- **Soft Grey (`#E7EDF3`):** Neutral container fills.

### Typography
- **Headings & Brand Wordmark:** *Plus Jakarta Sans*
- **Subheadings & Button Labels:** *Manrope*
- **Body & Data:** *Inter*

### Logo System
- **Symbol:** Connected Route concept featuring two traveller nodes linked by a continuous curved vector with a directional movement arrow.
- SVG assets located in `frontend/public/`:
  - `logo-icon.svg` (Standalone app icon mark)
  - `logo-full.svg` (Horizontal wordmark + symbol)
  - `logo-monochrome.svg` (High-contrast clean edition)
  - `logo-app-icon.svg` (Squircle mobile/web app icon)

---

## 3. Full-Stack Architecture

```
ROUTOGETHER/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # 16 Relational Models (SQLite / PostgreSQL)
│   │   └── dev.db             # Persistent SQLite database
│   ├── src/
│   │   ├── controllers/       # Auth, Groups, Matching, Comparisons, Bookings, Admin, Support
│   │   ├── middleware/        # JWT Authentication, RBAC (Customer, Ops, Admin)
│   │   ├── routes/            # REST API Routes
│   │   ├── services/
│   │   │   ├── matchingEngine.ts    # Transparent scoring (Route, Date Flex, Transport, Budget)
│   │   │   └── comparisonsEngine.ts # Multi-Modal matrix & Alternative journeys
│   │   ├── prisma.ts          # Singleton Prisma Client
│   │   ├── seed.ts            # Realistic Indian festive seed dataset
│   │   └── server.ts          # Express API server (Port 5000)
│   └── package.json
│
├── frontend/
│   ├── public/                # SVG Logos, brand icons
│   ├── src/
│   │   ├── components/        # Navbar, Footer, GroupCard, StatusBadge, CitySelect, SavingsCalculator, PaymentModal
│   │   ├── context/           # AuthContext (JWT session, 1-Click test user switcher)
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx          # High-converting homepage with live calculator & search
│   │   │   ├── DiscoverPage.tsx         # Search, filter by mode, date flex, budget, status
│   │   │   ├── CreateGroupPage.tsx      # Group creation with inline duplicate/match detection
│   │   │   ├── GroupDetailsPage.tsx     # 3-stage participation, live threshold meter, carrier offer
│   │   │   ├── CompareFaresPage.tsx     # Flights vs Trains vs AC Buses vs Private Fleets
│   │   │   ├── DashboardPage.tsx        # Customer groups, bookings, e-tickets, support
│   │   │   ├── AdminPage.tsx            # Dedicated Ops Console (Negotiations, Merges, Providers, Audits)
│   │   │   ├── AuthPage.tsx             # Login / Register with 1-click test role logins
│   │   │   └── BookingDetailsPage.tsx   # Verified E-ticket, PNR display & refund request
│   │   ├── services/          # API fetch client
│   │   └── types/             # TypeScript interfaces
│   ├── vite.config.ts         # Vite configuration with /api reverse proxy
│   └── package.json
└── package.json               # Root workspace scripts
```

---

## 4. Key Functional Features

### A. Intelligent Group Matching Engine
- **Mandatory Constraints:** Origin and destination cities must match.
- **Date Flexibility Evaluation:**
  - Exact date match: 40 points
  - Within allowable flexibility (±1 to ±3 days): 15–35 points
  - Outside flexibility: Ineligible candidate
- **Transport Compatibility:** 25 points
- **Departure Window Alignment:** 15 points
- **Budget Alignment:** 20 points
- **Explainability:** Generates transparent rationale: e.g. *"95% Match: Exact route match (BLR → DEL), within 1 day flexibility, morning flight preference aligned."*

### B. 3-Stage Passenger Participation
- **Stage 1: INTERESTED:** Express interest with 0 financial liability. Receives updates as group grows.
- **Stage 2: COMMITTED:** Pledges purchasing intent at or below target budget. Counts toward the carrier negotiation threshold.
- **Stage 3: CONFIRMED:** Carrier quotation accepted and payment settled. Ticket issued with carrier PNR.

### C. Multi-Modal Transport Architecture
- **Domestic Flights:** Negotiates group desk allocations with IndiGo, Air India, and Akasa.
- **Intercity Rail & Vande Bharat:** Adheres to statutory IRCTC policies (coordinated berths without fake discount claims).
- **Intercity Buses:** Volvo / BharatBenz AC Sleeper coaches with Zingbus and IntrCity SmartBus.
- **Private Charters:** Dedicated 17–26 seater luxury Tempo Travellers for group event corridors.

### D. Simulated Razorpay Checkout
- Integrated sandbox checkout environment with support for UPI (GPay/PhonePe), Test Cards, and Netbanking.
- Generates genuine booking references, airline PNRs, allocated berth numbers, and downloadable/printable boarding receipts.

### E. Dedicated Operations & Admin Console (`/admin`)
- **Executive KPIs:** Live metrics on customers, active groups, negotiation pipeline, platform revenue, and passenger savings.
- **Bulk Negotiation Console:** Record carrier quotations and publish offers to passengers with automatic notification dispatch.
- **Group Merger Tool:** Safely merge two compatible groups on the same corridor to reach threshold faster.
- **Provider Management:** Register and maintain verified transport partners.
- **Support Resolutions & Audit Logs:** Reply to customer tickets and track administrative actions.

---

## 5. Quick Start & Local Execution

### Prerequisites
- Node.js (v18+ or v20+)
- npm (v9+)

### Installation & Database Setup

1. **Install Dependencies:**
   ```bash
   # In the backend directory
   cd backend
   npm install

   # In the frontend directory
   cd ../frontend
   npm install
   ```

2. **Initialize Database & Seed Realistic Indian Data:**
   ```bash
   cd backend
   npx prisma db push
   npm run prisma:seed
   ```

3. **Start the Development Servers:**
   - **Backend API Server (Port 5000):**
     ```bash
     cd backend
     npm run dev
     ```
   - **Frontend Application (Port 5173):**
     ```bash
     cd frontend
     npm run dev
     ```
   Open `http://localhost:5173` in your browser.

---

## 6. Pre-Seeded Demonstration Profiles

Use the **1-Click Role Switcher** in the top navigation bar or log in with these credentials:

| Role | Name | Email | Password | Persona |
| :--- | :--- | :--- | :--- | :--- |
| **Platform Admin** | Vikramaditya Singhania | `admin@routogether.com` | `admin123` | Full administrative, negotiation & group merge oversight |
| **Operations Manager** | Ananya Deshmukh | `ops@routogether.com` | `ops123` | Airline group desk procurement & quotation management |
| **Customer (Passenger)** | Arjun Sharma | `arjun.sharma@example.com` | `travel123` | Bengaluru → Delhi Diwali homecoming flight passenger |
| **Customer (Organizer)** | Priya Patel | `priya.patel@example.com` | `travel123` | Mumbai → Patna Chhath Puja group organizer |

---

## 7. Compliance & Privacy Protection
- Passenger email addresses and phone numbers are strictly confidential and never displayed to other travellers.
- All simulated fares and carrier quotations are clearly marked as representative demonstration data.
- Built with standard REST security, parameterized Prisma queries, and password hashing via `bcryptjs`.

