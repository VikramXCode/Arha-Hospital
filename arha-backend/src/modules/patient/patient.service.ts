import { Relation, UserPatientRole } from "@prisma/client";
import { prisma } from "../../lib/prisma";

type CreatePatientInput = {
  name: string;
  dob?: string;
  gender?: string;
  relation?: string;
};

const isRelationValue = (value: string): value is Relation =>
  Object.values(Relation).includes(value as Relation);

const generatePatientCode = () => `ARHA-${Date.now()}`;

export const createPatientService = async (userId: string, data: CreatePatientInput) => {
  const userPatientCount = await prisma.userPatient.count({
    where: { userId },
  });

  const computedRelation =
    userPatientCount === 0 ? Relation.SELF : data.relation?.trim();

  if (userPatientCount > 0) {
    if (!computedRelation) {
      throw new Error("Relation is required");
    }

    if (!isRelationValue(computedRelation)) {
      throw new Error("Invalid relation");
    }

    if (computedRelation === Relation.SELF) {
      throw new Error("SELF relation is not allowed");
    }
  }

  const relation = userPatientCount === 0 ? Relation.SELF : (computedRelation as Relation);
  const dob = data.dob ? new Date(data.dob) : undefined;

  if (dob && Number.isNaN(dob.getTime())) {
    throw new Error("Invalid date of birth");
  }

  const patient = await prisma.$transaction(async (transaction) => {
    const createdPatient = await transaction.patient.create({
      data: {
        patientCode: generatePatientCode(),
        name: data.name.trim(),
        dob,
        gender: data.gender?.trim() || undefined,
      },
    });

    await transaction.userPatient.create({
      data: {
        userId,
        patientId: createdPatient.id,
        role: UserPatientRole.OWNER,
        relation,
      },
    });

    return createdPatient;
  });

  return {
    patientId: patient.id,
    patientCode: patient.patientCode,
    name: patient.name,
    relation,
  };
};

export const getMyPatientsService = async (userId: string) => {
  const userPatients = await prisma.userPatient.findMany({
    where: { userId },
    include: {
      patient: true,
    },
  });

  return userPatients
    .filter(({ patient }) => !patient.isDeleted)
    .map(({ role, relation, patient }) => ({
      patientId: patient.id,
      patientCode: patient.patientCode,
      name: patient.name,
      role,
      relation,
      isOwner: role === UserPatientRole.OWNER,
      isSelf: relation === Relation.SELF,
    }))
    .sort((left, right) => {
      if (left.isSelf === right.isSelf) {
        return 0;
      }

      return left.isSelf ? -1 : 1;
    });
};

export const shareAccessService = async (userId: string, patientId: string, phone: string) => {
  const ownerLink = await prisma.userPatient.findFirst({
    where: {
      userId,
      patientId,
      role: UserPatientRole.OWNER,
    },
  });

  if (!ownerLink) {
    throw new Error("Only owner can share access");
  }

  const targetUser = await prisma.user.findUnique({
    where: { phone },
  });

  if (!targetUser) {
    throw new Error("User not found");
  }

  if (targetUser.id === userId) {
    throw new Error("Cannot share access with yourself");
  }

  const existingLink = await prisma.userPatient.findUnique({
    where: {
      userId_patientId: {
        userId: targetUser.id,
        patientId,
      },
    },
  });

  if (existingLink) {
    throw new Error("User already has access");
  }

  await prisma.userPatient.create({
    data: {
      userId: targetUser.id,
      patientId,
      role: UserPatientRole.GUARDIAN,
      relation: Relation.OTHER,
    },
  });

  return {
    success: true,
  };
};