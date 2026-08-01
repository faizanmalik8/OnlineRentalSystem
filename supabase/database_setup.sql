-- Add new columns to 'cars' table
ALTER TABLE public.cars
ADD COLUMN IF NOT EXISTS engine_no TEXT,
ADD COLUMN IF NOT EXISTS chassis_no TEXT;

-- Add new columns to 'settings' table
ALTER TABLE public.settings
ADD COLUMN IF NOT EXISTS company_name TEXT DEFAULT 'RentSys Official',
ADD COLUMN IF NOT EXISTS tagline TEXT DEFAULT 'Your trusted car rental partner',
ADD COLUMN IF NOT EXISTS company_address TEXT DEFAULT '123 Rental Ave, Auto City, AC 12345',
ADD COLUMN IF NOT EXISTS contact_numbers TEXT DEFAULT '+1 234 567 8900',
ADD COLUMN IF NOT EXISTS terms_english TEXT DEFAULT '1. The hirer is responsible for any damage to the vehicle during the rental period. 2. The vehicle must be returned with the same fuel level as when rented.',
ADD COLUMN IF NOT EXISTS terms_urdu TEXT DEFAULT '١. کرایہ دار کرایہ کے دوران گاڑی کو پہنچنے والے کسی بھی نقصان کا ذمہ دار ہے۔ ٢. گاڑی کو اسی ایندھن کی سطح کے ساتھ واپس کیا جانا چاہیے جیسا کہ کرائے پر لیا گیا تھا۔',
ADD COLUMN IF NOT EXISTS whatsapp_number TEXT DEFAULT '+12345678900',
ADD COLUMN IF NOT EXISTS company_email TEXT DEFAULT 'info@balouchrentals.com';

-- Create 'walk_in_bookings' table
CREATE TABLE IF NOT EXISTS public.walk_in_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rental_no TEXT UNIQUE NOT NULL,
    rental_date_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    issued_by TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'confirmed', 'completed', 'cancelled'
    
    -- Hirer details (JSONB for flexibility as requested schema)
    hirer JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Guarantor details (JSONB)
    guarantor JSONB DEFAULT '{}'::jsonb,
    
    -- Vehicle details snapshot (JSONB)
    vehicle JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Rate details (JSONB)
    rate JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Checkout details (JSONB)
    checkout JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Checkin details (JSONB)
    checkin JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for walk_in_bookings
ALTER TABLE public.walk_in_bookings ENABLE ROW LEVEL SECURITY;

-- Create policies (Assuming admin needs full access)
CREATE POLICY "Enable read access for all users" ON public.walk_in_bookings
    FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON public.walk_in_bookings
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update access for all users" ON public.walk_in_bookings
    FOR UPDATE USING (true);

CREATE POLICY "Enable delete access for all users" ON public.walk_in_bookings
    FOR DELETE USING (true);
    
-- Note: Replace true with appropriate role checks in production if needed.
