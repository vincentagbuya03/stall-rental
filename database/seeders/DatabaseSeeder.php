<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\MarketSection;
use App\Models\Stall;
use App\Models\RentalApplication;
use App\Models\LeaseContract;
use App\Models\Billing;
use App\Models\Payment;
use App\Models\Notice;
use App\Models\MaintenanceRequest;
use App\Models\ActivityLog;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Users (Roles: Admin, Collector/Treasury, Vendors/Tenants)
        $admin = User::create([
            'name' => 'MEEDO Admin Basista',
            'email' => 'admin@basista.gov.ph',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'phone' => '0917-123-4567',
            'address' => 'Municipal Hall, Poblacion, Basista, Pangasinan',
            'business_name' => 'Market Administration Office',
            'status' => 'active',
        ]);

        $collector = User::create([
            'name' => 'Treasury Officer / Collector',
            'email' => 'collector@basista.gov.ph',
            'password' => Hash::make('password'),
            'role' => 'collector',
            'phone' => '0920-987-6543',
            'address' => 'Municipal Treasury Office, Basista, Pangasinan',
            'business_name' => 'Municipal Treasury Office',
            'status' => 'active',
        ]);

        // Student Project Team as Stallholder Vendors
        $vendor1 = User::create([
            'name' => 'Bermarie De Guzman Dumo',
            'email' => 'bermarie.dumo@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'vendor',
            'phone' => '0918-555-0101',
            'address' => 'Brgy. Anambongan, Basista, Pangasinan',
            'business_name' => 'Dumo Fresh Pork & Beef Meat Shop',
            'emergency_contact' => '0918-555-0199',
            'status' => 'active',
        ]);

        $vendor2 = User::create([
            'name' => 'John Paul Bacani Cabuang',
            'email' => 'johnpaul.cabuang@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'vendor',
            'phone' => '0919-555-0102',
            'address' => 'Brgy. Bayambang, Basista, Pangasinan',
            'business_name' => 'JP Bangus & Seafood Supply',
            'emergency_contact' => '0919-555-0198',
            'status' => 'active',
        ]);

        $vendor3 = User::create([
            'name' => 'Jim Boy Tomas Dela Cruz',
            'email' => 'jimboy.delacruz@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'vendor',
            'phone' => '0928-555-0103',
            'address' => 'Brgy. Palma, Basista, Pangasinan',
            'business_name' => 'Dela Cruz Farm Fresh Vegetables',
            'emergency_contact' => '0928-555-0197',
            'status' => 'active',
        ]);

        $vendor4 = User::create([
            'name' => 'Joanna Carla Mislang Flor',
            'email' => 'joanna.flor@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'vendor',
            'phone' => '0929-555-0104',
            'address' => 'Brgy. Malimpec, Basista, Pangasinan',
            'business_name' => 'Carla RTW & Native Textiles Boutique',
            'emergency_contact' => '0929-555-0196',
            'status' => 'active',
        ]);

        // 2. Seed Market Sections
        $sections = [
            [
                'name' => 'Wet Section - Meat & Poultry',
                'code' => 'WET-MEAT',
                'description' => 'Fresh pork, beef, dressed chicken, and meat processing stalls with cold water facilities and ceramic tiled counters.',
                'floor' => 'Ground Floor - Wing A',
                'base_rate_per_sqm' => 250.00,
                'default_monthly_rate' => 2500.00,
                'icon' => 'fa-drumstick-bite',
                'color' => '#ef4444',
            ],
            [
                'name' => 'Wet Section - Fish & Seafood',
                'code' => 'WET-FISH',
                'description' => 'Freshwater fish, Dagupan bangus, saltwater fish, shellfish, and seafood with high-grade drainage.',
                'floor' => 'Ground Floor - Wing A',
                'base_rate_per_sqm' => 250.00,
                'default_monthly_rate' => 2400.00,
                'icon' => 'fa-fish',
                'color' => '#0284c7',
            ],
            [
                'name' => 'Vegetables, Spices & Fruits',
                'code' => 'VEG-FRUIT',
                'description' => 'Local Pangasinan farm produce, highland vegetables, fruits, onions, garlic, and fresh root crops.',
                'floor' => 'Ground Floor - Wing B',
                'base_rate_per_sqm' => 180.00,
                'default_monthly_rate' => 1800.00,
                'icon' => 'fa-carrot',
                'color' => '#16a34a',
            ],
            [
                'name' => 'Dry Goods, RTW & Footwear',
                'code' => 'DRY-GOODS',
                'description' => 'Ready-to-wear apparel, school uniforms, footwear, bags, accessories, and plasticware products.',
                'floor' => 'Ground Floor - Wing C',
                'base_rate_per_sqm' => 200.00,
                'default_monthly_rate' => 2200.00,
                'icon' => 'fa-shirt',
                'color' => '#8b5cf6',
            ],
            [
                'name' => 'Rice, Grains & Grocery Supply',
                'code' => 'GROCERY',
                'description' => 'Milled rice, agricultural feed, canned goods, cooking condiments, dried fish, and wholesale items.',
                'floor' => 'Ground Floor - Wing D',
                'base_rate_per_sqm' => 220.00,
                'default_monthly_rate' => 2300.00,
                'icon' => 'fa-wheat-awn',
                'color' => '#d97706',
            ],
            [
                'name' => 'Food Court, Carinderia & Snacks',
                'code' => 'FOOD-COURT',
                'description' => 'Cooked meals, pang-ulam, lugaw, puto calasiao, native delicacies, shakes, and refreshment kiosks.',
                'floor' => 'Ground Floor - Wing E (Courtyard)',
                'base_rate_per_sqm' => 300.00,
                'default_monthly_rate' => 3000.00,
                'icon' => 'fa-utensils',
                'color' => '#ea580c',
            ],
        ];

        $secModels = [];
        foreach ($sections as $sec) {
            $secModels[$sec['code']] = MarketSection::create($sec);
        }

        // 3. Seed Stalls
        $stallsData = [
            // Meat stalls
            ['stall_number' => 'WET-M01', 'market_section_id' => $secModels['WET-MEAT']->id, 'size_sqm' => 8.5, 'monthly_rate' => 2500, 'daily_rate' => 85, 'status' => 'occupied', 'current_vendor_id' => $vendor1->id, 'location_notes' => 'Near Central Meat Cold Storage', 'grid_x' => 1, 'grid_y' => 1],
            ['stall_number' => 'WET-M02', 'market_section_id' => $secModels['WET-MEAT']->id, 'size_sqm' => 8.5, 'monthly_rate' => 2500, 'daily_rate' => 85, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Beside Stall M01', 'grid_x' => 1, 'grid_y' => 2],
            ['stall_number' => 'WET-M03', 'market_section_id' => $secModels['WET-MEAT']->id, 'size_sqm' => 9.0, 'monthly_rate' => 2700, 'daily_rate' => 90, 'status' => 'occupied', 'current_vendor_id' => null, 'location_notes' => 'Corner stall with front meat rail', 'grid_x' => 1, 'grid_y' => 3],
            ['stall_number' => 'WET-M04', 'market_section_id' => $secModels['WET-MEAT']->id, 'size_sqm' => 8.0, 'monthly_rate' => 2400, 'daily_rate' => 80, 'status' => 'under_maintenance', 'current_vendor_id' => null, 'location_notes' => 'Drainage repair in progress', 'grid_x' => 1, 'grid_y' => 4],

            // Fish stalls
            ['stall_number' => 'WET-F01', 'market_section_id' => $secModels['WET-FISH']->id, 'size_sqm' => 8.0, 'monthly_rate' => 2400, 'daily_rate' => 80, 'status' => 'occupied', 'current_vendor_id' => $vendor2->id, 'location_notes' => 'Direct access to water cleaning bay', 'grid_x' => 2, 'grid_y' => 1],
            ['stall_number' => 'WET-F02', 'market_section_id' => $secModels['WET-FISH']->id, 'size_sqm' => 8.0, 'monthly_rate' => 2400, 'daily_rate' => 80, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Equipped with stainless display', 'grid_x' => 2, 'grid_y' => 2],
            ['stall_number' => 'WET-F03', 'market_section_id' => $secModels['WET-FISH']->id, 'size_sqm' => 8.0, 'monthly_rate' => 2400, 'daily_rate' => 80, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Next to Ice Crushing Stall', 'grid_x' => 2, 'grid_y' => 3],
            ['stall_number' => 'WET-F04', 'market_section_id' => $secModels['WET-FISH']->id, 'size_sqm' => 7.5, 'monthly_rate' => 2250, 'daily_rate' => 75, 'status' => 'reserved', 'current_vendor_id' => null, 'location_notes' => 'Reserved for Cooperative Vendor', 'grid_x' => 2, 'grid_y' => 4],

            // Vegetables stalls
            ['stall_number' => 'VEG-01', 'market_section_id' => $secModels['VEG-FRUIT']->id, 'size_sqm' => 6.0, 'monthly_rate' => 1800, 'daily_rate' => 60, 'status' => 'occupied', 'current_vendor_id' => $vendor3->id, 'location_notes' => 'Front entrance Wing B', 'grid_x' => 3, 'grid_y' => 1],
            ['stall_number' => 'VEG-02', 'market_section_id' => $secModels['VEG-FRUIT']->id, 'size_sqm' => 6.0, 'monthly_rate' => 1800, 'daily_rate' => 60, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Includes 3-tier wooden vegetable rack', 'grid_x' => 3, 'grid_y' => 2],
            ['stall_number' => 'VEG-03', 'market_section_id' => $secModels['VEG-FRUIT']->id, 'size_sqm' => 6.0, 'monthly_rate' => 1800, 'daily_rate' => 60, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Facing pedestrian walkway', 'grid_x' => 3, 'grid_y' => 3],
            ['stall_number' => 'VEG-04', 'market_section_id' => $secModels['VEG-FRUIT']->id, 'size_sqm' => 7.0, 'monthly_rate' => 2000, 'daily_rate' => 70, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Wide corner stall for root crops', 'grid_x' => 3, 'grid_y' => 4],

            // Dry Goods stalls
            ['stall_number' => 'DRY-01', 'market_section_id' => $secModels['DRY-GOODS']->id, 'size_sqm' => 9.0, 'monthly_rate' => 2200, 'daily_rate' => 75, 'status' => 'occupied', 'current_vendor_id' => $vendor4->id, 'location_notes' => 'Main corridor near Basista Municipal Plaza exit', 'grid_x' => 4, 'grid_y' => 1],
            ['stall_number' => 'DRY-02', 'market_section_id' => $secModels['DRY-GOODS']->id, 'size_sqm' => 9.0, 'monthly_rate' => 2200, 'daily_rate' => 75, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Lockable roll-up shutter installed', 'grid_x' => 4, 'grid_y' => 2],
            ['stall_number' => 'DRY-03', 'market_section_id' => $secModels['DRY-GOODS']->id, 'size_sqm' => 10.0, 'monthly_rate' => 2500, 'daily_rate' => 85, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Extra storage overhead loft', 'grid_x' => 4, 'grid_y' => 3],

            // Grocery & Grains
            ['stall_number' => 'GRC-01', 'market_section_id' => $secModels['GROCERY']->id, 'size_sqm' => 10.0, 'monthly_rate' => 2300, 'daily_rate' => 80, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Direct loading dock access at rear', 'grid_x' => 5, 'grid_y' => 1],
            ['stall_number' => 'GRC-02', 'market_section_id' => $secModels['GROCERY']->id, 'size_sqm' => 10.0, 'monthly_rate' => 2300, 'daily_rate' => 80, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Heavy duty concrete flooring', 'grid_x' => 5, 'grid_y' => 2],

            // Food court
            ['stall_number' => 'FOOD-01', 'market_section_id' => $secModels['FOOD-COURT']->id, 'size_sqm' => 12.0, 'monthly_rate' => 3000, 'daily_rate' => 100, 'status' => 'occupied', 'current_vendor_id' => null, 'location_notes' => 'With exhaust hood and grease trap', 'grid_x' => 6, 'grid_y' => 1],
            ['stall_number' => 'FOOD-02', 'market_section_id' => $secModels['FOOD-COURT']->id, 'size_sqm' => 12.0, 'monthly_rate' => 3000, 'daily_rate' => 100, 'status' => 'available', 'current_vendor_id' => null, 'location_notes' => 'Commercial gas pipeline provision', 'grid_x' => 6, 'grid_y' => 2],
        ];

        $createdStalls = [];
        foreach ($stallsData as $s) {
            $stall = Stall::create($s);
            $createdStalls[$stall->stall_number] = $stall;
        }

        // 4. Seed Applications
        $app1 = RentalApplication::create([
            'reference_no' => 'APP-2026-0001',
            'user_id' => $vendor1->id,
            'applicant_name' => 'Bermarie De Guzman Dumo',
            'email' => 'bermarie.dumo@gmail.com',
            'phone' => '0918-555-0101',
            'address' => 'Brgy. Anambongan, Basista, Pangasinan',
            'business_name' => 'Dumo Fresh Pork & Beef Meat Shop',
            'business_type' => 'Meat Retailer & Processing',
            'preferred_section_id' => $secModels['WET-MEAT']->id,
            'preferred_stall_id' => $createdStalls['WET-M01']->id,
            'status' => 'approved',
            'remarks' => 'Application approved. Complete legal documents and sanitary permit submitted.',
            'reviewed_by' => $admin->id,
            'reviewed_at' => Carbon::now()->subMonths(6),
        ]);

        $app2 = RentalApplication::create([
            'reference_no' => 'APP-2026-0002',
            'user_id' => $vendor2->id,
            'applicant_name' => 'John Paul Bacani Cabuang',
            'email' => 'johnpaul.cabuang@gmail.com',
            'phone' => '0919-555-0102',
            'address' => 'Brgy. Bayambang, Basista, Pangasinan',
            'business_name' => 'JP Bangus & Seafood Supply',
            'business_type' => 'Fish & Seafood Retailing',
            'preferred_section_id' => $secModels['WET-FISH']->id,
            'preferred_stall_id' => $createdStalls['WET-F01']->id,
            'status' => 'approved',
            'remarks' => 'Approved by MEEDO committee. Stall turnover scheduled.',
            'reviewed_by' => $admin->id,
            'reviewed_at' => Carbon::now()->subMonths(5),
        ]);

        $app3 = RentalApplication::create([
            'reference_no' => 'APP-2026-0003',
            'user_id' => $vendor3->id,
            'applicant_name' => 'Jim Boy Tomas Dela Cruz',
            'email' => 'jimboy.delacruz@gmail.com',
            'phone' => '0928-555-0103',
            'address' => 'Brgy. Palma, Basista, Pangasinan',
            'business_name' => 'Dela Cruz Farm Fresh Vegetables',
            'business_type' => 'Vegetable & Fruit Wholesaler',
            'preferred_section_id' => $secModels['VEG-FRUIT']->id,
            'preferred_stall_id' => $createdStalls['VEG-01']->id,
            'status' => 'approved',
            'remarks' => 'Approved. Barangay clearance and Mayor’s Permit verified.',
            'reviewed_by' => $admin->id,
            'reviewed_at' => Carbon::now()->subMonths(4),
        ]);

        $app4 = RentalApplication::create([
            'reference_no' => 'APP-2026-0004',
            'user_id' => $vendor4->id,
            'applicant_name' => 'Joanna Carla Mislang Flor',
            'email' => 'joanna.flor@gmail.com',
            'phone' => '0929-555-0104',
            'address' => 'Brgy. Malimpec, Basista, Pangasinan',
            'business_name' => 'Carla RTW & Native Textiles Boutique',
            'business_type' => 'Dry Goods & Garments',
            'preferred_section_id' => $secModels['DRY-GOODS']->id,
            'preferred_stall_id' => $createdStalls['DRY-01']->id,
            'status' => 'approved',
            'remarks' => 'Approved with standard 1-year renewable contract.',
            'reviewed_by' => $admin->id,
            'reviewed_at' => Carbon::now()->subMonths(3),
        ]);

        // Pending Applicant for demo
        RentalApplication::create([
            'reference_no' => 'APP-2026-0005',
            'user_id' => null,
            'applicant_name' => 'Rodrigo Santos Bautista',
            'email' => 'rodrigo.bautista@example.com',
            'phone' => '0930-111-2233',
            'address' => 'Poblacion, Basista, Pangasinan',
            'business_name' => 'Mang Rodrigo Calasiao Delicacies & Kakanin',
            'business_type' => 'Native Rice Cakes & Snacks',
            'preferred_section_id' => $secModels['FOOD-COURT']->id,
            'preferred_stall_id' => $createdStalls['FOOD-02']->id,
            'status' => 'pending',
            'remarks' => 'Awaiting schedule for food safety and health inspection.',
        ]);

        RentalApplication::create([
            'reference_no' => 'APP-2026-0006',
            'user_id' => null,
            'applicant_name' => 'Elena Villanueva Gomez',
            'email' => 'elena.gomez@example.com',
            'phone' => '0945-888-9900',
            'address' => 'Brgy. Dumpay, Basista, Pangasinan',
            'business_name' => 'Elena Organic Vegetables & Herbs',
            'business_type' => 'Fresh Vegetables',
            'preferred_section_id' => $secModels['VEG-FRUIT']->id,
            'preferred_stall_id' => $createdStalls['VEG-02']->id,
            'status' => 'under_review',
            'remarks' => 'Documents endorsed to Sanitary Inspector.',
        ]);

        // 5. Seed Lease Contracts
        $contract1 = LeaseContract::create([
            'contract_number' => 'LC-BAS-2026-001',
            'vendor_id' => $vendor1->id,
            'stall_id' => $createdStalls['WET-M01']->id,
            'application_id' => $app1->id,
            'start_date' => Carbon::now()->subMonths(6)->startOfMonth(),
            'end_date' => Carbon::now()->addMonths(6)->endOfMonth(),
            'monthly_rental' => 2500.00,
            'security_deposit' => 5000.00,
            'advance_payment' => 2500.00,
            'payment_due_day' => 5,
            'status' => 'active',
            'terms_and_conditions' => 'Standard Basista Public Market Ordinance No. 2024-03 rules apply. Proper sanitation and daily garbage segregation required.',
            'notes' => 'Contract executed between LGU Basista and Bermarie Dumo.',
        ]);

        $contract2 = LeaseContract::create([
            'contract_number' => 'LC-BAS-2026-002',
            'vendor_id' => $vendor2->id,
            'stall_id' => $createdStalls['WET-F01']->id,
            'application_id' => $app2->id,
            'start_date' => Carbon::now()->subMonths(5)->startOfMonth(),
            'end_date' => Carbon::now()->addMonths(7)->endOfMonth(),
            'monthly_rental' => 2400.00,
            'security_deposit' => 4800.00,
            'advance_payment' => 2400.00,
            'payment_due_day' => 5,
            'status' => 'active',
            'terms_and_conditions' => 'Standard Basista Public Market Ordinance rules apply.',
            'notes' => 'Regular compliant vendor.',
        ]);

        $contract3 = LeaseContract::create([
            'contract_number' => 'LC-BAS-2026-003',
            'vendor_id' => $vendor3->id,
            'stall_id' => $createdStalls['VEG-01']->id,
            'application_id' => $app3->id,
            'start_date' => Carbon::now()->subMonths(4)->startOfMonth(),
            'end_date' => Carbon::now()->addMonths(8)->endOfMonth(),
            'monthly_rental' => 1800.00,
            'security_deposit' => 3600.00,
            'advance_payment' => 1800.00,
            'payment_due_day' => 5,
            'status' => 'active',
            'terms_and_conditions' => 'Cleanliness of stall and aisle must be maintained at all times.',
            'notes' => 'Vegetables delivered fresh daily.',
        ]);

        $contract4 = LeaseContract::create([
            'contract_number' => 'LC-BAS-2026-004',
            'vendor_id' => $vendor4->id,
            'stall_id' => $createdStalls['DRY-01']->id,
            'application_id' => $app4->id,
            'start_date' => Carbon::now()->subMonths(3)->startOfMonth(),
            'end_date' => Carbon::now()->addMonths(9)->endOfMonth(),
            'monthly_rental' => 2200.00,
            'security_deposit' => 4400.00,
            'advance_payment' => 2200.00,
            'payment_due_day' => 5,
            'status' => 'active',
            'terms_and_conditions' => 'No cooking inside dry goods area; fire extinguisher must be maintained.',
            'notes' => 'Boutique and clothing.',
        ]);

        // 6. Seed Billings and Payments
        // Vendor 1: Paid up to last month, current month paid!
        $bill1_prev = Billing::create([
            'bill_number' => 'BILL-202610-001',
            'lease_contract_id' => $contract1->id,
            'vendor_id' => $vendor1->id,
            'stall_id' => $createdStalls['WET-M01']->id,
            'billing_month' => Carbon::now()->subMonth()->format('F Y'),
            'due_date' => Carbon::now()->subMonth()->startOfMonth()->addDays(4),
            'rental_fee' => 2500.00,
            'electricity_fee' => 350.00,
            'water_fee' => 280.00,
            'maintenance_fee' => 100.00,
            'penalty_fee' => 0.00,
            'total_amount' => 3230.00,
            'paid_amount' => 3230.00,
            'balance' => 0.00,
            'status' => 'paid',
        ]);

        Payment::create([
            'payment_reference' => 'PAY-202610-0089',
            'billing_id' => $bill1_prev->id,
            'vendor_id' => $vendor1->id,
            'official_receipt_no' => 'OR-BAS-2026-10492',
            'amount_paid' => 3230.00,
            'payment_method' => 'cash',
            'transaction_reference' => 'CASH-T-0982',
            'payment_date' => Carbon::now()->subMonth()->startOfMonth()->addDays(3),
            'status' => 'verified',
            'collected_by' => $collector->id,
            'notes' => 'Paid in full at Municipal Treasury Window 2.',
        ]);

        $bill1_curr = Billing::create([
            'bill_number' => 'BILL-202611-001',
            'lease_contract_id' => $contract1->id,
            'vendor_id' => $vendor1->id,
            'stall_id' => $createdStalls['WET-M01']->id,
            'billing_month' => Carbon::now()->format('F Y'),
            'due_date' => Carbon::now()->startOfMonth()->addDays(4),
            'rental_fee' => 2500.00,
            'electricity_fee' => 380.00,
            'water_fee' => 310.00,
            'maintenance_fee' => 100.00,
            'penalty_fee' => 0.00,
            'total_amount' => 3290.00,
            'paid_amount' => 3290.00,
            'balance' => 0.00,
            'status' => 'paid',
        ]);

        Payment::create([
            'payment_reference' => 'PAY-202611-0112',
            'billing_id' => $bill1_curr->id,
            'vendor_id' => $vendor1->id,
            'official_receipt_no' => 'OR-BAS-2026-11843',
            'amount_paid' => 3290.00,
            'payment_method' => 'gcash',
            'transaction_reference' => 'GCASH-902381290312',
            'payment_date' => Carbon::now()->startOfMonth()->addDays(2),
            'status' => 'verified',
            'collected_by' => $collector->id,
            'notes' => 'GCash payment confirmed and Official Receipt generated.',
        ]);

        // Vendor 2: Current month partially paid / pending verification
        $bill2_curr = Billing::create([
            'bill_number' => 'BILL-202611-002',
            'lease_contract_id' => $contract2->id,
            'vendor_id' => $vendor2->id,
            'stall_id' => $createdStalls['WET-F01']->id,
            'billing_month' => Carbon::now()->format('F Y'),
            'due_date' => Carbon::now()->startOfMonth()->addDays(4),
            'rental_fee' => 2400.00,
            'electricity_fee' => 220.00,
            'water_fee' => 450.00,
            'maintenance_fee' => 100.00,
            'penalty_fee' => 0.00,
            'total_amount' => 3170.00,
            'paid_amount' => 2000.00,
            'balance' => 1170.00,
            'status' => 'partially_paid',
        ]);

        Payment::create([
            'payment_reference' => 'PAY-202611-0115',
            'billing_id' => $bill2_curr->id,
            'vendor_id' => $vendor2->id,
            'official_receipt_no' => 'OR-BAS-2026-11850',
            'amount_paid' => 2000.00,
            'payment_method' => 'cash',
            'transaction_reference' => 'CASH-T-1004',
            'payment_date' => Carbon::now()->startOfMonth()->addDays(4),
            'status' => 'verified',
            'collected_by' => $collector->id,
            'notes' => 'Partial cash payment accepted. Remaining balance due before month end.',
        ]);

        // Vendor 3: Has an overdue billing with penalty
        $bill3_prev = Billing::create([
            'bill_number' => 'BILL-202610-003',
            'lease_contract_id' => $contract3->id,
            'vendor_id' => $vendor3->id,
            'stall_id' => $createdStalls['VEG-01']->id,
            'billing_month' => Carbon::now()->subMonth()->format('F Y'),
            'due_date' => Carbon::now()->subMonth()->startOfMonth()->addDays(4),
            'rental_fee' => 1800.00,
            'electricity_fee' => 150.00,
            'water_fee' => 120.00,
            'maintenance_fee' => 100.00,
            'penalty_fee' => 200.00,
            'total_amount' => 2370.00,
            'paid_amount' => 0.00,
            'balance' => 2370.00,
            'status' => 'overdue',
        ]);

        $bill3_curr = Billing::create([
            'bill_number' => 'BILL-202611-003',
            'lease_contract_id' => $contract3->id,
            'vendor_id' => $vendor3->id,
            'stall_id' => $createdStalls['VEG-01']->id,
            'billing_month' => Carbon::now()->format('F Y'),
            'due_date' => Carbon::now()->startOfMonth()->addDays(4),
            'rental_fee' => 1800.00,
            'electricity_fee' => 140.00,
            'water_fee' => 110.00,
            'maintenance_fee' => 100.00,
            'penalty_fee' => 0.00,
            'total_amount' => 2150.00,
            'paid_amount' => 0.00,
            'balance' => 2150.00,
            'status' => 'unpaid',
        ]);

        // Vendor 4: Submitted online payment awaiting verification by Collector
        $bill4_curr = Billing::create([
            'bill_number' => 'BILL-202611-004',
            'lease_contract_id' => $contract4->id,
            'vendor_id' => $vendor4->id,
            'stall_id' => $createdStalls['DRY-01']->id,
            'billing_month' => Carbon::now()->format('F Y'),
            'due_date' => Carbon::now()->startOfMonth()->addDays(4),
            'rental_fee' => 2200.00,
            'electricity_fee' => 180.00,
            'water_fee' => 0.00,
            'maintenance_fee' => 100.00,
            'penalty_fee' => 0.00,
            'total_amount' => 2480.00,
            'paid_amount' => 0.00,
            'balance' => 2480.00,
            'status' => 'unpaid',
        ]);

        Payment::create([
            'payment_reference' => 'PAY-202611-0201',
            'billing_id' => $bill4_curr->id,
            'vendor_id' => $vendor4->id,
            'official_receipt_no' => null,
            'amount_paid' => 2480.00,
            'payment_method' => 'maya',
            'transaction_reference' => 'MAYA-TXN-881928471',
            'payment_date' => Carbon::now()->subDays(1),
            'status' => 'pending_verification',
            'collected_by' => null,
            'notes' => 'Vendor uploaded Maya transfer confirmation screenshot. Awaiting Treasury verification.',
        ]);

        // 7. Seed Notices
        Notice::create([
            'notice_number' => 'NOT-2026-001',
            'vendor_id' => $vendor3->id,
            'stall_id' => $createdStalls['VEG-01']->id,
            'lease_contract_id' => $contract3->id,
            'billing_id' => $bill3_prev->id,
            'type' => 'notice_of_delinquency',
            'title' => 'First Notice of Delinquency - Overdue Market Stall Rental',
            'message' => 'Please settle your overdue balance for the month of ' . Carbon::now()->subMonth()->format('F Y') . ' totaling ₱2,370.00 (inclusive of surcharge) within 5 working days to avoid stall closure per Municipal Market Ordinance.',
            'deadline_date' => Carbon::now()->addDays(5),
            'status' => 'issued',
            'issued_by' => $admin->id,
        ]);

        Notice::create([
            'notice_number' => 'NOT-2026-002',
            'vendor_id' => $vendor1->id,
            'stall_id' => $createdStalls['WET-M01']->id,
            'lease_contract_id' => $contract1->id,
            'billing_id' => null,
            'type' => 'stall_inspection',
            'title' => 'Quarterly Sanitary and Weighing Scale Calibration Notice',
            'message' => 'All meat section stallholders are advised to present digital/spring scales for calibration this Friday at 9:00 AM by the Municipal Weighing Inspector.',
            'deadline_date' => Carbon::now()->addDays(3),
            'status' => 'acknowledged',
            'issued_by' => $admin->id,
        ]);

        // 8. Seed Maintenance Requests
        MaintenanceRequest::create([
            'request_code' => 'REQ-2026-001',
            'vendor_id' => $vendor1->id,
            'stall_id' => $createdStalls['WET-M01']->id,
            'title' => 'Water faucet leak and low water pressure',
            'category' => 'Plumbing',
            'description' => 'The preparation sink faucet has a steady leak and requires Teflon re-sealing or replacement.',
            'urgency' => 'medium',
            'status' => 'in_progress',
            'admin_notes' => 'Assigned to Municipal Engineering maintenance crew for inspection.',
        ]);

        MaintenanceRequest::create([
            'request_code' => 'REQ-2026-002',
            'vendor_id' => $vendor4->id,
            'stall_id' => $createdStalls['DRY-01']->id,
            'title' => 'Overhead LED tube light flickering',
            'category' => 'Electrical',
            'description' => 'T8 LED bulb replacement needed for inner corridor lighting.',
            'urgency' => 'low',
            'status' => 'completed',
            'admin_notes' => 'Bulb replaced by LGU maintenance team on Nov 15.',
            'resolved_at' => Carbon::now()->subDays(4),
        ]);

        // 9. Activity Logs
        ActivityLog::log('SYSTEM_INIT', 'System database initialized with Basista Public Market demo datasets.', $admin->id);
        ActivityLog::log('CONTRACT_GENERATED', 'Lease Contract LC-BAS-2026-001 registered for Bermarie De Guzman Dumo.', $admin->id);
        ActivityLog::log('PAYMENT_VERIFIED', 'Official Receipt OR-BAS-2026-11843 issued for ₱3,290.00.', $collector->id);
    }
}
