-- Reception mock seed for development
-- Inserts hospitals, users (doctor), patients, and appointments

-- Hospital
INSERT INTO "Hospital" (id, name, "createdAt") VALUES
('00000000-0000-4000-8000-000000000001', 'QA General Hospital', now())
ON CONFLICT (id) DO NOTHING;

-- Doctor user
-- Doctor user
INSERT INTO "User" (id, name, phone, role, "createdAt", "updatedAt") VALUES
('doc-0001', 'Dr QA', '9000000002', 'DOCTOR', now(), now())
ON CONFLICT (phone) DO NOTHING;

-- Doctor profile
INSERT INTO "Doctor" (id, "userId", "hospitalId", specialty, fee) VALUES
('doctor-0001', 'doc-0001', '00000000-0000-4000-8000-000000000001', 'General Medicine', 700)
ON CONFLICT (id) DO NOTHING;

-- Patients and appointments
-- We'll create 12 sample patients and appointments with varied statuses
DO $$
BEGIN
  -- Only run when table exists
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = '"Patient"') THEN
    -- Insert patients
    INSERT INTO "Patient" (id, "patientCode", name, "createdAt", "updatedAt") VALUES
      ('p-1', 'ARHA-MOCK-1', 'Sarah Smith', now(), now()),
      ('p-2', 'ARHA-MOCK-2', 'John Doe', now(), now()),
      ('p-3', 'ARHA-MOCK-3', 'Elena Patel', now(), now()),
      ('p-4', 'ARHA-MOCK-4', 'Michael Chang', now(), now()),
      ('p-5', 'ARHA-MOCK-5', 'Olivia Reyes', now(), now()),
      ('p-6', 'ARHA-MOCK-6', 'David Kim', now(), now()),
      ('p-7', 'ARHA-MOCK-7', 'Emma Wilson', now(), now()),
      ('p-8', 'ARHA-MOCK-8', 'Robert Taylor', now(), now()),
      ('p-9', 'ARHA-MOCK-9', 'Asha Rao', now(), now()),
      ('p-10', 'ARHA-MOCK-10', 'Liam Brown', now(), now()),
      ('p-11', 'ARHA-MOCK-11', 'Noah Lee', now(), now()),
      ('p-12', 'ARHA-MOCK-12', 'Sophia Gupta', now(), now())
    ON CONFLICT ("patientCode") DO NOTHING;

    -- Insert appointments
    INSERT INTO "Appointment" (id, "patientId", "hospitalId", date, "preferredTime", "bookingSource", "bookedByName", "bookedByPhone", status, "createdAt", "updatedAt")
    VALUES
      ('a-1','p-1','00000000-0000-4000-8000-000000000001', now() + interval '10 minutes', 'MORNING','WEBSITE','Sarah Smith','9000000101','REQUESTED', now(), now()),
      ('a-2','p-2','00000000-0000-4000-8000-000000000001', now() + interval '20 minutes', 'MORNING','WEBSITE','John Doe','9000000102','CONFIRMED', now(), now()),
      ('a-3','p-3','00000000-0000-4000-8000-000000000001', now() + interval '30 minutes', 'MORNING','WEBSITE','Elena Patel','9000000103','IN_PROGRESS', now(), now()),
      ('a-4','p-4','00000000-0000-4000-8000-000000000001', now() - interval '1 hour', 'MORNING','WEBSITE','Michael Chang','9000000104','COMPLETED', now(), now()),
      ('a-5','p-5','00000000-0000-4000-8000-000000000001', now() + interval '40 minutes', 'MORNING','WEBSITE','Olivia Reyes','9000000105','REQUESTED', now(), now()),
      ('a-6','p-6','00000000-0000-4000-8000-000000000001', now() + interval '50 minutes', 'MORNING','WEBSITE','David Kim','9000000106','CONFIRMED', now(), now()),
      ('a-7','p-7','00000000-0000-4000-8000-000000000001', now() + interval '60 minutes', 'MORNING','WEBSITE','Emma Wilson','9000000107','IN_PROGRESS', now(), now()),
      ('a-8','p-8','00000000-0000-4000-8000-000000000001', now() - interval '2 hours', 'MORNING','WEBSITE','Robert Taylor','9000000108','COMPLETED', now(), now()),
      ('a-9','p-9','00000000-0000-4000-8000-000000000001', now() + interval '70 minutes', 'MORNING','WEBSITE','Asha Rao','9000000109','REQUESTED', now(), now()),
      ('a-10','p-10','00000000-0000-4000-8000-000000000001', now() + interval '80 minutes', 'MORNING','WEBSITE','Liam Brown','9000000110','CONFIRMED', now(), now()),
      ('a-11','p-11','00000000-0000-4000-8000-000000000001', now() + interval '90 minutes', 'MORNING','WEBSITE','Noah Lee','9000000111','IN_PROGRESS', now(), now()),
      ('a-12','p-12','00000000-0000-4000-8000-000000000001', now() - interval '3 hours', 'MORNING','WEBSITE','Sophia Gupta','9000000112','COMPLETED', now(), now())
    ON CONFLICT (id) DO NOTHING;
  END IF;
END$$;

-- Recent activity entries (optional) could be stored in AuditLog; add sample entries
INSERT INTO "AuditLog" (id, "action", "entity", "entityId", metadata)
VALUES ('al-1','Checked In','Appointment','a-2', '{"note":"Checked in at reception"}'),
       ('al-2','Completed','Appointment','a-4', '{"note":"Visit completed"}'),
       ('al-3','Created','Appointment','a-5', '{"note":"Online token created"}')
ON CONFLICT (id) DO NOTHING;
