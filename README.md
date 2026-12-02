# Hevan Property - Premium Real Estate & Management Platform

A high-end, modern, full-stack real estate marketplace and property management platform built with **Next.js 14**, **React**, **TypeScript**, **Tailwind CSS**, and **Prisma ORM** with a real relational database.

---

## 🌟 Key Highlights & Brand Identity

- **Project Name:** **Hevan Property**
- **Brand Logo:** Custom architectural vector crest in Deep Navy (`#172B4D`) & Champagne Gold (`#C5A46D`) with clean luxury typography.
- **Visual Design:** Pure white aesthetic (`#FFFFFF`) with soft off-white (`#F7F8FA`), elegant teal accents (`#168C83`), glassmorphism panels, rounded cards (16–24px), and smooth micro-interactions.
- **Architecture:** Complete multi-page web application with 15+ dedicated functional routes and an executive Admin Management Console.
- **Database:** Real relational database (Prisma ORM with 25 relational tables, seeds, and migrations).
- **Authentication:** Indian Mobile OTP Login & Signup (`+91` verification) with auto-sync of guest wishlists and profile completion.

---

## 🧭 Multi-Page Routes

| Page # | Route | Purpose & Key Features |
|---|---|---|
| 1 | `/` | **Homepage**: Hero with multi-tab search (Buy/Rent/Commercial), Featured Properties, Categories, Popular Locations, Newly Listed, Trophy Collection, Commercial Showcase, How It Works, Why Choose Us, Verified Agents, Testimonials, Insights, and Footer. |
| 2 | `/buy` | **Buy Properties**: Live filtering by city, property type, budget ranges (under ₹2 Cr to ₹15+ Cr Trophy), bedrooms, furnishing, sorting, pagination, and Grid/List toggle. |
| 3 | `/rent` | **Rent Properties**: Dedicated rental listings with monthly rent, security deposit, availability dates, preferred tenant profile, and filters. |
| 4 | `/commercial` | **Commercial Real Estate**: Grade-A office spaces, high-street retail showrooms, co-working centers, commercial land, and warehouses. |
| 5 | `/property/:id` | **Property Details**: High-resolution image gallery with lightbox, price metrics, full address, architectural specifications, amenities, nearby hotspots, similar listings, and sticky contact panel (Schedule Visit, Call, WhatsApp, Reveal Owner Contact). |
| 6 | `/projects` | **New Projects**: Upcoming, newly launched, and ready-to-move projects with developer info, configuration suites, possession timelines, and brochure requests. |
| 7 | `/agents` | **Verified Agents**: Advisory leader profiles with experience, specializations, verified RERA badges, ratings, and listings. |
| 8 | `/agents/:id` | **Agent Details**: Full agent biography, contact details, rating breakdown, and represented portfolio. |
| 9 | `/wishlist` | **Saved Wishlist**: Guest storage + authenticated database sync, compare up to 3 properties side-by-side, and one-click removal. |
| 10 | `/about` | **About Us**: Hevan legacy, mission, vision, four core pillars of excellence, achievements (₹1,500+ Cr volume), and team. |
| 11 | `/contact` | **Contact Concierge**: Full enquiry form, Mumbai One World Center address, interactive map, WhatsApp hotline, and corporate phone. |
| 12 | `/blog` | **Real Estate Insights**: Market super-cycles, wealth allocation, trophy interior design, and category filters. |
| 13 | `/blog/:slug` | **Article Details**: Complete article content, reading times, tags, author credentials, and recommended reading. |
| 14 | `/dashboard` | **User Dashboard**: Protected client studio with personal overview, booked property visits, active enquiries, saved searches, and account settings. |
| 15 | `/list-property` | **List Your Property**: Multi-step owner & agent listing submission with image uploads, amenities checklist, and automatic **Pending Approval** moderation queue. |
| Admin | `/admin` & `/admin/login` | **Admin Management Console**: 20 sidebar modules, analytics cards, real-time approval/rejection queue, lead status CRM pipeline, and website configuration. |

---

## 🔒 Authentication & Access Control

- **Guest Browsing:** Users can freely explore all listings, filter, search, read articles, and view property details without any forced login.
- **Authentication Triggers:**
  - Schedule a Private Property Walkthrough
  - Send an Enquiry or Contact Owner directly
  - List a Property on the platform
  - Access Personal Dashboard (`/dashboard`)
  - Permanently save and synchronize wishlists across devices
- **Mobile OTP Flow:**
  - Enter 10-digit Indian mobile number (`+91`)
  - Real verification API generates a 6-digit code (dev code is displayed on screen, with `123456` test bypass for QA)
  - Seamlessly returns to whichever action the user was performing!

---

## 🛠️ Technology Stack

- **Framework:** Next.js 14 (App Router, Server & Client Components)
- **Language:** TypeScript 5.7
- **Styling:** Tailwind CSS 3.4
- **ORM & DB:** Prisma ORM 5.22 with SQLite / PostgreSQL support
- **Icons:** Lucide React
- **Security:** HMAC-SHA256 session handling, password hashing via bcryptjs, and role-based route guards.

---

## 🚀 Getting Started

### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Setup Real Database Schema & Seed Data
\`\`\`bash
npm run db:push
npm run db:seed
\`\`\`

### 3. Run Development Server
\`\`\`bash
npm run dev
\`\`\`
Visit \`http://localhost:3000\` in your browser.

### 4. Production Build & Start
\`\`\`bash
npm run build
npm run start
\`\`\`

---

## 🔑 Demo Credentials

- **Admin Console:** \`http://localhost:3000/admin/login\`
  - **Email:** \`admin@hevanproperty.com\`
  - **Password:** \`admin123\`
- **Client Mobile OTP Demo:**
  - **Mobile:** \`9876543210\`
  - **Test OTP:** Displayed on screen or use \`123456\`
