# Web-based Public Market Stall Rental and Payment Monitoring System for Basista, Pangasinan

An enterprise-grade, web-based management information system engineered for the **Local Government Unit of Basista, Pangasinan**, specifically for the **Municipal Economic Enterprise Development Office (MEEDO)** and the **Office of the Municipal Treasurer**.

---

## 👥 Capstone Project Team (Team A2)

- **Leader:** DUMO, BERMARIE DE GUZMAN
- **Member:** CABUANG, JOHN PAUL BACANI
- **Member:** DELA CRUZ, JIM BOY TOMAS
- **Member:** FLOR, JOANNA CARLA MISLANG

---

## 🏛️ System Overview

The system automates and modernizes market stall operations and revenue collection for the Municipality of Basista, Pangasinan:

1. **Interactive Market Stall Inventory & Visual Floor Map**: Real-time stall matrix colored by occupancy status (Available, Occupied, Under Maintenance, Reserved).
2. **Public Rental Applications & Document Evaluation**: Public portal where aspiring vendors can browse stalls and apply online with requirement uploads (Valid ID, Barangay Clearance, DTI/Mayor's permit, 2x2 photo).
3. **Automated Lease Contracts**: Official printable Municipal Lease Agreement contracts generated upon stall turnover.
4. **Billing Statements & Delinquency Monitoring**: Automated monthly rental and utility statements of account (SOA) with statutory surcharge penalties for overdue accounts.
5. **Municipal Treasury Collection Terminal**: Official Receipt (Accountable Form No. 51) issuance for in-person cash payments and verification queue for online GCash / Maya proof of payments.
6. **Regulatory Notices & Delinquency Warnings**: Formal printable Notices of Delinquency and Sanitary/Weighing scale inspection directives.
7. **Stallholder Portal & Maintenance Ticketing**: Dedicated tenant portal for stallholders to view statements, pay online, acknowledge notices, and file repair requests.
8. **Financial Reports & Analytics**: Monthly collection journals, revenue by section, payment channel breakdown, and CSV data export.

---

## 🔑 Demo User Credentials

For demonstration and defense evaluation, convenient 1-click quick login buttons are provided on the login page (`/login`):

| Role | Email Address | Default Password | Access Scope |
|---|---|---|---|
| **Market Admin (MEEDO)** | `admin@basista.gov.ph` | `password` | Full administration, stall inventory, applications review, lease contracts, notices, reports. |
| **Municipal Treasury Collector** | `collector@basista.gov.ph` | `password` | Cashier terminal, cash collections, verify GCash/Maya payments, issue Official Receipts (OR). |
| **Market Vendor (Team Leader)** | `bermarie.dumo@gmail.com` | `password` | Leased stalls (Meat Section), view bills (SOA), submit online payment proofs, request maintenance. |
| **Vendor Member 2** | `johnpaul.cabuang@gmail.com` | `password` | Leased stall (Fish Section), view statements. |
| **Vendor Member 3** | `jimboy.delacruz@gmail.com` | `password` | Leased stall (Vegetable Section), delinquency alerts. |
| **Vendor Member 4** | `joanna.flor@gmail.com` | `password` | Leased stall (Dry Goods), pending online verification. |

---

## 🚀 How to Run the Project

### Option A: Using Built-in PHP Server
Open terminal in `C:\laragon\www\basista-market-stall` and run:
```bash
php artisan serve
```
Then visit: **[http://localhost:8000](http://localhost:8000)**

### Option B: Using Laragon Virtual Host
1. Start **Apache** and **MySQL** in the Laragon Control Panel.
2. Visit: **[http://basista-market-stall.test](http://basista-market-stall.test)**

---

## 🗄️ Database Setup & Reseeding

The system is configured with pre-populated demo records. If you ever need to reset the database to a fresh state:
```bash
php artisan migrate:fresh --seed
```

---

## 📂 Key Architecture & Routes

- **Public Home:** `http://localhost:8000/`
- **Stalls Directory & Live Map:** `http://localhost:8000/stalls`
- **Online Stall Application:** `http://localhost:8000/apply`
- **Application Status Tracker:** `http://localhost:8000/track`
- **Login Portal:** `http://localhost:8000/login`
- **Admin Dashboard:** `http://localhost:8000/admin/dashboard`
- **Treasury Terminal:** `http://localhost:8000/collector/dashboard`
- **Vendor Portal:** `http://localhost:8000/vendor/dashboard`
