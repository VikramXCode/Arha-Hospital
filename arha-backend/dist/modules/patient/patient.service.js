"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shareAccessService = exports.getMyPatientsService = exports.createPatientService = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = require("../../lib/prisma");
const isRelationValue = (value) => Object.values(client_1.Relation).includes(value);
const generatePatientCode = () => `ARHA-${Date.now()}`;
const createPatientService = async (userId, data) => {
    const userPatientCount = await prisma_1.prisma.userPatient.count({
        where: { userId },
    });
    const computedRelation = userPatientCount === 0 ? client_1.Relation.SELF : data.relation?.trim();
    if (userPatientCount > 0) {
        if (!computedRelation) {
            throw new Error("Relation is required");
        }
        if (!isRelationValue(computedRelation)) {
            throw new Error("Invalid relation");
        }
        if (computedRelation === client_1.Relation.SELF) {
            throw new Error("SELF relation is not allowed");
        }
    }
    const relation = userPatientCount === 0 ? client_1.Relation.SELF : computedRelation;
    const dob = data.dob ? new Date(data.dob) : undefined;
    if (dob && Number.isNaN(dob.getTime())) {
        throw new Error("Invalid date of birth");
    }
    const patient = await prisma_1.prisma.$transaction(async (transaction) => {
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
                role: client_1.UserPatientRole.OWNER,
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
exports.createPatientService = createPatientService;
const getMyPatientsService = async (userId) => {
    const userPatients = await prisma_1.prisma.userPatient.findMany({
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
        isOwner: role === client_1.UserPatientRole.OWNER,
        isSelf: relation === client_1.Relation.SELF,
    }))
        .sort((left, right) => {
        if (left.isSelf === right.isSelf) {
            return 0;
        }
        return left.isSelf ? -1 : 1;
    });
};
exports.getMyPatientsService = getMyPatientsService;
const shareAccessService = async (userId, patientId, phone) => {
    const ownerLink = await prisma_1.prisma.userPatient.findFirst({
        where: {
            userId,
            patientId,
            role: client_1.UserPatientRole.OWNER,
        },
    });
    if (!ownerLink) {
        throw new Error("Only owner can share access");
    }
    const targetUser = await prisma_1.prisma.user.findUnique({
        where: { phone },
    });
    if (!targetUser) {
        throw new Error("User not found");
    }
    if (targetUser.id === userId) {
        throw new Error("Cannot share access with yourself");
    }
    const existingLink = await prisma_1.prisma.userPatient.findUnique({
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
    await prisma_1.prisma.userPatient.create({
        data: {
            userId: targetUser.id,
            patientId,
            role: client_1.UserPatientRole.GUARDIAN,
            relation: client_1.Relation.OTHER,
        },
    });
    return {
        success: true,
    };
};
exports.shareAccessService = shareAccessService;
