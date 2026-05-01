import { prisma } from "../lib/prisma";
import { SystemRole } from "@prisma/client";

const QA_HOSPITAL_ID = "00000000-0000-4000-8000-000000000001";

async function seed() {
  // ensure hospital
  const hospital = await prisma.hospital.upsert({
    where: { id: QA_HOSPITAL_ID },
    update: { name: "QA General Hospital" },
    create: { id: QA_HOSPITAL_ID, name: "QA General Hospital" },
  });

  // ensure a doctor
  let doctor = await prisma.user.findFirst({ where: { role: SystemRole.DOCTOR } });
  if (!doctor) {
    const u = await prisma.user.create({ data: { name: "Dr QA", phone: "9000000002", role: SystemRole.DOCTOR } });
    doctor = u;
    await prisma.doctor.create({ data: { userId: u.id, hospitalId: hospital.id, specialty: "General" } });
  }

  // create sample patients and appointments
  const names = [
    "Sarah Smith",
    "John Doe",
    "Elena Patel",
    "Michael Chang",
    "Olivia Reyes",
    "David Kim",
    "Emma Wilson",
    "Robert Taylor",
    "Asha Rao",
    "Liam Brown",
    "Noah Lee",
    "Sophia Gupta",
  ];

  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    const patientCode = `ARHA-MOCK-${i + 1}`;
    const patient = await prisma.patient.upsert({
      where: { patientCode },
      update: { name },
      create: { patientCode, name },
    });

    const date = new Date();
    date.setHours(9 + (i % 8), 0, 0, 0);

    await prisma.appointment.upsert({
      where: { id: `mock-${i + 1}` },
      update: { description: "Mock appointment", patientId: patient.id, hospitalId: hospital.id },
      create: {
        id: `mock-${i + 1}`,
        patientId: patient.id,
        hospitalId: hospital.id,
        date,
        preferredTime: "MORNING",
        bookingSource: "WEBSITE",
        bookedByName: name,
        bookedByPhone: `9000000${100 + i}`,
        status: i % 4 === 0 ? "REQUESTED" : i % 4 === 1 ? "CONFIRMED" : i % 4 === 2 ? "IN_PROGRESS" : "COMPLETED",
      },
    });
  }

  console.log("Seeded reception mock data");
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
