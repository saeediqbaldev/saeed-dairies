# 🐄 Saeed Dairies - Production Farm Operating System

A modern, enterprise-grade, multi-lingual **Dairy Farm Management & Production Intelligence System** custom-engineered for **Saeed Dairies**. Built with Next.js 14, React, TypeScript, Tailwind CSS, shadcn-inspired components, GraphQL Yoga API, Prisma ORM, and Recharts.

---

## 🌟 Brand & Appearance Identity
- **Business Name**: Saeed Dairies
- **Primary Color**: Saeed Eco Emerald (`#0B8D74`) with dark/light shades
- **Accent Color**: Sky Blue (`#38BDF8` / `#0284C7`)
- **Theme Palette Customizer**: Real-time CSS variable injector + Dark Mode / Light Mode
- **Typography**: Work Sans, Noto Nastaliq Urdu, and Noto Sans Arabic
- **Languages Supported (i18n)**:
  - 🇬🇧 **English** (Default, LTR)
  - 🇵🇰 **Urdu (اردو)** (Authentic livestock & dairy terminology, RTL)
  - 🇦🇫 **Pashto (پښتو)** (Native agricultural & veterinary translation, RTL)

---

## 🔐 Authentication & Access Management (RBAC)
- **Super Admin Credentials**:
  - **Username**: `Saeeddev`
  - **Password**: `Saeed@@2026`
- **Employee User Accounts**: Registration of veterinarians, supervisors, accountants, and farm hands.
- **Granular Module Access Toggles**: Master toggle panel to grant/revoke access to any of the 11 modules per user with instant enforcement.

---

## 📦 11 Integrated Core Modules

1. **Herd Management**: Animal registration (Tag, Breed, Gender, DOB, Stage, Shed, Sire/Dam, RFID chip #), BCS ratings, and Pedigree lineage history.
2. **Milk Recording**: Morning, Evening, and Afternoon shift yield logs, butterfat %, SNF %, protein %, somatic cell count (SCC), and chilling tank storage monitoring.
3. **Health Management**: Vaccination calendar, disease diagnosis logs, treatment history, vet costs, and **Drug Withdrawal Period countdowns** for milk safety.
4. **Breeding Management**: Heat cycle detection, Artificial Insemination (AI) semen straw tracking, Pregnancy Diagnosis (PD) milestones, and Expected Calving Date (ECD) countdowns.
5. **Feed Management**: Total Mixed Ration (TMR) formulations, dry matter balance, daily cost per head calculator, and silage distribution logs.
6. **Financial Management**: Milk sales revenue, livestock income vs. feed, vet, labor and fuel expenses, monthly P&L statements, and cash flow bar charts.
7. **Employee Management**: Staff directory, role assignments, attendance rates, and **1-Click Official Salary Slip PDF generation**.
8. **Inventory Management**: Feed bags, silage bunkers, liquid nitrogen semen straws, veterinary drugs, and **automated low-stock reorder thresholds**.
9. **Crop Management**: Farm field plot mapping, fodder crops (Lucerne/Alfalfa, Maize Silage, Rhodes Grass, Berseem), sowing/harvest calendars, and biomass tonnage tracking.
10. **Analytics & BI Reports**: Farm intelligence dashboard, breed yield comparison charts, cost of production per liter KPIs, and **Executive PDF Report exporter**.
11. **Animal Scoring**: Body Condition Scoring (BCS 1.0 - 5.0 with visual reference guides), udder attachment score, mobility/locomotion rating, and top performers index.

---

## ⚡ Universal Capabilities Across Every Module
- **Dual View**: 1-click toggle between **Interactive Grid Cards** and **Comprehensive Sortable Table/List View**.
- **Date Range Picker**: Filter records by Today, Yesterday, This Week, This Month, This Year, or Custom Date Pickers.
- **Universal Export Engine**: Export visible datasets into **PDF (Branded Header)**, **Excel (.xlsx)**, and **CSV** files.
- **Notification Drawer**: Actionable alerts (upcoming vaccinations, calving due in 5 days, low feed stock) + Scrollable **Recent 10 Activity Audit Logs**.

---

## 🚀 Coolify & VPS Deployment Guide (Docker Compose)

### 1. Fast Deploy on Coolify
1. In your Coolify dashboard, select **Create New Resource** -> **Application** -> **Docker Compose** (or Git Repository).
2. Connect this repository or copy `docker-compose.yml`.
3. Ensure Environment Variables are configured:
   ```env
   NODE_ENV=production
   DATABASE_URL=file:/app/data/saeed_dairies.db
   ADMIN_USERNAME=Saeeddev
   ADMIN_PASSWORD=Saeed@@2026
   NEXT_PUBLIC_APP_NAME="Saeed Dairies"
   JWT_SECRET="saeed-dairies-jwt-secret-key-2026-super-secure"
   ```
4. Set Domain in Coolify (e.g. `https://farm.saeeddairies.com`).
5. Click **Deploy**. Coolify will build the multi-stage Dockerfile with standalone Next.js output and mount the persistent volume `/app/data` for the SQLite database.

### 2. Manual Docker Compose Run
```bash
docker-compose up -d --build
```
The webapp will be available at `http://your-vps-ip:3000`.

---

## 💻 Local Development

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Access in browser
http://localhost:3000
```
