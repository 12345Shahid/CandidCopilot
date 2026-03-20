-- 1. Create Insurance Rules Table
CREATE TABLE IF NOT EXISTS public.insurance_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_code TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    requirement_description TEXT NOT NULL
);

-- 2. Create Medical Encounters Table
CREATE TABLE IF NOT EXISTS public.medical_encounters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_name TEXT NOT NULL,
    doctor_notes TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending Review',
    ai_confidence_score FLOAT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Create Billing Submissions Table
CREATE TABLE IF NOT EXISTS public.billing_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    encounter_id UUID NOT NULL REFERENCES public.medical_encounters(id) ON DELETE CASCADE,
    generated_icd10_codes TEXT,
    ai_reasoning TEXT,
    is_approved BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS (Row Level Security) but allow anonymous access for demo
ALTER TABLE public.insurance_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_encounters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all select access to insurance_rules" ON public.insurance_rules FOR SELECT USING (true);
CREATE POLICY "Allow all insert access to insurance_rules" ON public.insurance_rules FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all update access to insurance_rules" ON public.insurance_rules FOR UPDATE USING (true);

CREATE POLICY "Allow all select access to medical_encounters" ON public.medical_encounters FOR SELECT USING (true);
CREATE POLICY "Allow all insert access to medical_encounters" ON public.medical_encounters FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all update access to medical_encounters" ON public.medical_encounters FOR UPDATE USING (true);

CREATE POLICY "Allow all select access to billing_submissions" ON public.billing_submissions FOR SELECT USING (true);
CREATE POLICY "Allow all insert access to billing_submissions" ON public.billing_submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all update access to billing_submissions" ON public.billing_submissions FOR UPDATE USING (true);


-- 4. Seed Medical Data
INSERT INTO public.insurance_rules (rule_code, requirement_description, category) VALUES
('MIG-001', 'Migraine with aura (G43.109) requires documentation of visual disturbances or sensory symptoms preceding the organic headache.', 'Neurology'),
('MIG-002', 'Chronic migraine (G43.709) requires evidence of headache occurring on 15 or more days per month for more than 3 months.', 'Neurology'),
('NAV-001', 'Nausea and vomiting (R11.2) must be documented separately if not a standard symptom of the primary diagnosis.', 'Symptomatic')
ON CONFLICT (rule_code) DO NOTHING;
