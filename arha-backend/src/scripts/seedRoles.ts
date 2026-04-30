import bcrypt from "bcrypt";
import { SystemRole } from "@prisma/client";
import { prisma } from "../lib/prisma";

type RoleSeedUser = {
  role: SystemRole;
  name: string;
  phone: string;
  password: string;
};

const roleUsers: RoleSeedUser[] = [
  {
    role: SystemRole.ADMIN,
    name: "Admin QA",
    phone: "9000000001",
    password: "Admin@123",
  },
  {
    role: SystemRole.DOCTOR,
    name: "Doctor QA",
    phone: "9000000002",
    password: "Doctor@123",
  },
  {
    role: SystemRole.NURSE,
    name: "Nurse QA",
    phone: "9000000003",
    password: "Nurse@123",
  },
  {
    role: SystemRole.RECEPTIONIST,
    name: "Reception QA",
    phone: "9000000004",
    password: "Recep@123",
  },
];

const seedRoles = async () => {
  const output: Array<{
    role: SystemRole;
    userId: string;
    phone: string;
    password: string;
    name: string;
  }> = [];

  for (const user of roleUsers) {
    const passwordHash = await bcrypt.hash(user.password, 10);

    const savedUser = await prisma.user.upsert({
      where: { phone: user.phone },
      update: {
        name: user.name,
        role: user.role,
        password: passwordHash,
        isBlocked: false,
      },
      create: {
        name: user.name,
        phone: user.phone,
        role: user.role,
        password: passwordHash,
      },
    });

    output.push({
      role: user.role,
      userId: savedUser.id,
      phone: user.phone,
      password: user.password,
      name: user.name,
    });
  }

  console.log("Role seeding complete");
  console.table(
    output.map((item) => ({
      role: item.role,
      userId: item.userId,
      phone: item.phone,
      password: item.password,
    }))
  );

  console.log(JSON.stringify({ users: output }, null, 2));
};

seedRoles()
  .catch((error) => {
    console.error("Role seeding failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
