import bcrypt from "bcrypt";
import { Relation, SystemRole, UserPatientRole } from "@prisma/client";
import { prisma } from "../lib/prisma";

const TEST_PATIENT_PHONE = "9000000005";
const TEST_PATIENT_PASSWORD = "Patient@123";
const QA_HOSPITAL_ID = "00000000-0000-4000-8000-000000000001";

const seedTestData = async () => {
  const doctorUser = await prisma.user.findUnique({
    where: { phone: "9000000002" },
  });

  if (!doctorUser || doctorUser.role !== SystemRole.DOCTOR) {
    throw new Error("Doctor role user not found. Run seedRoles.ts first.");
  }

  const hospital = await prisma.hospital.upsert({
    where: { id: QA_HOSPITAL_ID },
    update: {
      name: "QA General Hospital",
    },
    create: {
      id: QA_HOSPITAL_ID,
      name: "QA General Hospital",
    },
  });

  const doctorProfile = await prisma.doctor.upsert({
    where: { userId: doctorUser.id },
    update: {
      hospitalId: hospital.id,
      specialty: "General Medicine",
      fee: 700,
    },
    create: {
      userId: doctorUser.id,
      hospitalId: hospital.id,
      specialty: "General Medicine",
      fee: 700,
    },
  });

  const patientPasswordHash = await bcrypt.hash(TEST_PATIENT_PASSWORD, 10);

  const patientUser = await prisma.user.upsert({
    where: { phone: TEST_PATIENT_PHONE },
    update: {
      name: "Patient QA",
      role: SystemRole.PATIENT,
      password: patientPasswordHash,
      isBlocked: false,
    },
    create: {
      name: "Patient QA",
      phone: TEST_PATIENT_PHONE,
      role: SystemRole.PATIENT,
      password: patientPasswordHash,
    },
  });

  const samplePatient = await prisma.patient.upsert({
    where: { patientCode: "ARHA-QA-001" },
    update: {
      name: "Sample QA Patient",
      isDeleted: false,
    },
    create: {
      patientCode: "ARHA-QA-001",
      name: "Sample QA Patient",
      gender: "OTHER",
      dob: new Date("1994-01-15T00:00:00.000Z"),
    },
  });

  await prisma.userPatient.upsert({
    where: {
      userId_patientId: {
        userId: patientUser.id,
        patientId: samplePatient.id,
      },
    },
    update: {
      role: UserPatientRole.OWNER,
      relation: Relation.SELF,
    },
    create: {
      userId: patientUser.id,
      patientId: samplePatient.id,
      role: UserPatientRole.OWNER,
      relation: Relation.SELF,
    },
  });

  const output = {
    hospitalId: hospital.id,
    doctorUserId: doctorUser.id,
    doctorProfileId: doctorProfile.id,
    samplePatientId: samplePatient.id,
    samplePatientCode: samplePatient.patientCode,
    patientUserId: patientUser.id,
    patientLogin: {
      phone: TEST_PATIENT_PHONE,
      password: TEST_PATIENT_PASSWORD,
    },
  };

  console.log("Test data seeding complete");
  console.log(JSON.stringify(output, null, 2));
};

seedTestData()
  .catch((error) => {
    console.error("Test data seeding failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
