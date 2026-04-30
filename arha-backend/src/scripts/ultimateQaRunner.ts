import { execSync } from "child_process";
import { writeFileSync } from "fs";
import { PrismaClient, AppointmentStatus } from "@prisma/client";

type RoleSession = "PATIENT" | "RECEPTIONIST" | "NURSE" | "DOCTOR" | "ADMIN";
type TestCategory = "functional" | "security" | "concurrency" | "edge" | "db" | "idempotency";

type ApiResult = {
  status: number;
  body: any;
};

type TestResult = {
  name: string;
  category: TestCategory;
  passed: boolean;
  expected: string;
  actual: string;
  details?: string;
};

type RunnerState = {
  baseUrl: string;
  hospitalId: string;
  doctorProfileId: string;
  patientPhone: string;
  patientPassword: string;
  patientName: string;
  patientId: string;
  sessions: Record<RoleSession, string>;
  tests: TestResult[];
  weaknesses: string[];
};

const prisma = new PrismaClient();

const VALID_STATUSES = new Set<AppointmentStatus>([
  "REQUESTED",
  "CONFIRMED",
  "ARRIVED",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
  "RESCHEDULE_REQUESTED",
]);

const nowIso = () => new Date().toISOString();

const plusMinutesIso = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();

const parseJsonSafe = (text: string) => {
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
};

const normalizeJson = (value: any): any => {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeJson(item));
  }

  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((acc: Record<string, any>, key) => {
        acc[key] = normalizeJson(value[key]);
        return acc;
      }, {});
  }

  return value;
};

const expectStatus = (status: number, accepted: number[]) => accepted.includes(status);

const summarizeBody = (body: any) => {
  if (!body) return "<empty>";
  if (typeof body === "string") return body.slice(0, 180);
  if (body.message) return String(body.message);
  return JSON.stringify(body).slice(0, 180);
};

const addTest = (
  state: RunnerState,
  name: string,
  category: TestCategory,
  passed: boolean,
  expected: string,
  actual: string,
  details?: string
) => {
  state.tests.push({ name, category, passed, expected, actual, details });
};

const resetQaState = async () => {
  await prisma.$transaction([
    prisma.medicine.deleteMany(),
    prisma.test.deleteMany(),
    prisma.billing.deleteMany(),
    prisma.prescription.deleteMany(),
    prisma.appointment.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.idempotencyRequest.deleteMany(),
    prisma.otp.deleteMany(),
  ]);
};

const request = async (
  state: RunnerState,
  method: string,
  path: string,
  options?: { body?: unknown; cookie?: string; idempotencyKey?: string }
): Promise<ApiResult> => {
  const headers: Record<string, string> = {};
  if (options?.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options?.cookie) {
    headers.Cookie = options.cookie;
  }
  if (options?.idempotencyKey) {
    headers["Idempotency-Key"] = options.idempotencyKey;
  }

  const response = await fetch(`${state.baseUrl}${path}`, {
    method,
    headers,
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  return {
    status: response.status,
    body: parseJsonSafe(text),
  };
};

const getLatestOtp = async (phone: string) => {
  const otp = await prisma.otp.findFirst({
    where: { phone },
    orderBy: { createdAt: "desc" },
  });

  return otp?.otp ?? "";
};

const getDoctorProfileId = async () => {
  const doctorUser = await prisma.user.findUnique({ where: { phone: "9000000002" } });
  if (!doctorUser) return "";
  const doctor = await prisma.doctor.findUnique({ where: { userId: doctorUser.id } });
  return doctor?.id ?? "";
};

const loginAndGetCookie = async (state: RunnerState, phone: string, password: string) => {
  const response = await fetch(`${state.baseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, password }),
  });

  const setCookie = response.headers.get("set-cookie") ?? "";
  const tokenCookie = setCookie.split(";")[0] ?? "";
  return tokenCookie;
};

const createRequestedAppointment = async (
  state: RunnerState,
  dateIso: string,
  preferredTime: "MORNING" | "AFTERNOON" | "EVENING" = "MORNING"
) => {
  const res = await request(state, "POST", "/appointments", {
    cookie: state.sessions.PATIENT,
    body: {
      patientId: state.patientId,
      hospitalId: state.hospitalId,
      preferredTime,
      date: dateIso,
      description: `qa-${Date.now()}`,
    },
  });

  if (res.status !== 201 || !res.body?.data?.appointmentId) {
    throw new Error(`Unable to create appointment: ${res.status} ${summarizeBody(res.body)}`);
  }

  return String(res.body.data.appointmentId);
};

const confirmAppointment = async (state: RunnerState, appointmentId: string, startTimeIso: string) => {
  return request(state, "POST", `/appointments/${appointmentId}/confirm`, {
    cookie: state.sessions.RECEPTIONIST,
    body: {
      doctorId: state.doctorProfileId,
      startTime: startTimeIso,
    },
  });
};

const runFullLifecycle = async (state: RunnerState) => {
  const appointmentId = await createRequestedAppointment(state, plusMinutesIso(240), "MORNING");

  const confirm = await confirmAppointment(state, appointmentId, plusMinutesIso(240));
  addTest(
    state,
    "lifecycle: confirm appointment",
    "functional",
    expectStatus(confirm.status, [200]),
    "HTTP 200",
    `HTTP ${confirm.status} ${summarizeBody(confirm.body)}`
  );

  const arrive = await request(state, "PATCH", `/appointments/${appointmentId}/arrive`, {
    cookie: state.sessions.NURSE,
  });
  addTest(
    state,
    "lifecycle: arrive appointment",
    "functional",
    expectStatus(arrive.status, [200]),
    "HTTP 200",
    `HTTP ${arrive.status} ${summarizeBody(arrive.body)}`
  );

  const start = await request(state, "PATCH", `/appointments/${appointmentId}/start`, {
    cookie: state.sessions.NURSE,
  });
  addTest(
    state,
    "lifecycle: start appointment",
    "functional",
    expectStatus(start.status, [200]),
    "HTTP 200",
    `HTTP ${start.status} ${summarizeBody(start.body)}`
  );

  const hold = await request(state, "PATCH", `/appointments/${appointmentId}/hold`, {
    cookie: state.sessions.DOCTOR,
  });
  addTest(
    state,
    "lifecycle: hold appointment",
    "functional",
    expectStatus(hold.status, [200]),
    "HTTP 200",
    `HTTP ${hold.status} ${summarizeBody(hold.body)}`
  );

  const returnArrive = await request(state, "PATCH", `/appointments/${appointmentId}/arrive`, {
    cookie: state.sessions.NURSE,
  });
  addTest(
    state,
    "lifecycle: arrive return patient",
    "functional",
    expectStatus(returnArrive.status, [200]),
    "HTTP 200",
    `HTTP ${returnArrive.status} ${summarizeBody(returnArrive.body)}`
  );

  const resume = await request(state, "PATCH", `/appointments/${appointmentId}/resume`, {
    cookie: state.sessions.DOCTOR,
  });
  addTest(
    state,
    "lifecycle: resume appointment",
    "functional",
    expectStatus(resume.status, [200]),
    "HTTP 200",
    `HTTP ${resume.status} ${summarizeBody(resume.body)}`
  );

  const reportReady = await request(state, "PATCH", `/appointments/${appointmentId}/report-ready`, {
    cookie: state.sessions.DOCTOR,
  });
  addTest(
    state,
    "lifecycle: report ready",
    "functional",
    expectStatus(reportReady.status, [200]),
    "HTTP 200",
    `HTTP ${reportReady.status} ${summarizeBody(reportReady.body)}`
  );

  const complete = await request(state, "PATCH", `/appointments/${appointmentId}/complete`, {
    cookie: state.sessions.DOCTOR,
  });
  addTest(
    state,
    "lifecycle: complete appointment",
    "functional",
    expectStatus(complete.status, [200]),
    "HTTP 200",
    `HTTP ${complete.status} ${summarizeBody(complete.body)}`
  );

  const status = await request(state, "GET", `/appointments/${appointmentId}/status`, {
    cookie: state.sessions.PATIENT,
  });
  const finalStatus = String(status.body?.data?.status ?? "");
  addTest(
    state,
    "lifecycle: final state completed",
    "functional",
    status.status === 200 && finalStatus === "COMPLETED",
    "HTTP 200 and status COMPLETED",
    `HTTP ${status.status} and status ${finalStatus || "<missing>"}`
  );

  return appointmentId;
};

const runEdgeCases = async (state: RunnerState) => {
  const resumeNoHoldId = await createRequestedAppointment(state, plusMinutesIso(320));
  await confirmAppointment(state, resumeNoHoldId, plusMinutesIso(320));
  await request(state, "PATCH", `/appointments/${resumeNoHoldId}/arrive`, { cookie: state.sessions.NURSE });
  await request(state, "PATCH", `/appointments/${resumeNoHoldId}/start`, { cookie: state.sessions.NURSE });
  const resumeNoHold = await request(state, "PATCH", `/appointments/${resumeNoHoldId}/resume`, {
    cookie: state.sessions.DOCTOR,
  });
  addTest(
    state,
    "edge: resume without hold",
    "edge",
    resumeNoHold.status === 400,
    "HTTP 400",
    `HTTP ${resumeNoHold.status} ${summarizeBody(resumeNoHold.body)}`
  );

  const completeNoStartId = await createRequestedAppointment(state, plusMinutesIso(380));
  await confirmAppointment(state, completeNoStartId, plusMinutesIso(380));
  await request(state, "PATCH", `/appointments/${completeNoStartId}/arrive`, { cookie: state.sessions.NURSE });
  const completeNoStart = await request(state, "PATCH", `/appointments/${completeNoStartId}/complete`, {
    cookie: state.sessions.DOCTOR,
  });
  addTest(
    state,
    "edge: complete without start",
    "edge",
    completeNoStart.status === 400,
    "HTTP 400",
    `HTTP ${completeNoStart.status} ${summarizeBody(completeNoStart.body)}`
  );

  const confirmTwiceId = await createRequestedAppointment(state, plusMinutesIso(440));
  const confirmFirst = await confirmAppointment(state, confirmTwiceId, plusMinutesIso(440));
  const confirmSecond = await confirmAppointment(state, confirmTwiceId, plusMinutesIso(441));
  addTest(
    state,
    "edge: confirm twice first success",
    "edge",
    confirmFirst.status === 200,
    "HTTP 200",
    `HTTP ${confirmFirst.status} ${summarizeBody(confirmFirst.body)}`
  );
  addTest(
    state,
    "edge: confirm twice second rejected",
    "edge",
    confirmSecond.status === 400 || confirmSecond.status === 409,
    "HTTP 400 or 409",
    `HTTP ${confirmSecond.status} ${summarizeBody(confirmSecond.body)}`
  );

  const invalidInput = await request(state, "POST", "/appointments", {
    cookie: state.sessions.PATIENT,
    body: { patientId: "", hospitalId: state.hospitalId },
  });
  addTest(
    state,
    "edge: invalid appointment input",
    "edge",
    invalidInput.status === 400,
    "HTTP 400",
    `HTTP ${invalidInput.status} ${summarizeBody(invalidInput.body)}`
  );

  const missingParams = await request(state, "POST", `/appointments/${confirmTwiceId}/confirm`, {
    cookie: state.sessions.RECEPTIONIST,
    body: {},
  });
  addTest(
    state,
    "edge: confirm missing params",
    "edge",
    missingParams.status === 400,
    "HTTP 400",
    `HTTP ${missingParams.status} ${summarizeBody(missingParams.body)}`
  );
};

const runConcurrencyTests = async (state: RunnerState) => {
  const baseMinute = 520;
  const appointmentId = await createRequestedAppointment(state, plusMinutesIso(baseMinute));

  const [confirmRes, startRes, completeRes, priorityRes] = await Promise.all([
    confirmAppointment(state, appointmentId, plusMinutesIso(baseMinute)),
    request(state, "PATCH", `/appointments/${appointmentId}/start`, { cookie: state.sessions.NURSE }),
    request(state, "PATCH", `/appointments/${appointmentId}/complete`, { cookie: state.sessions.DOCTOR }),
    request(state, "PATCH", `/appointments/${appointmentId}/priority`, {
      cookie: state.sessions.NURSE,
      body: { priority: 2 },
    }),
  ]);

  const concurrentPass =
    confirmRes.status === 200 &&
    startRes.status === 400 &&
    completeRes.status === 400 &&
    priorityRes.status === 200;

  addTest(
    state,
    "concurrency: mixed transition race",
    "concurrency",
    concurrentPass,
    "confirm=200 start=400 complete=400 priority=200",
    `confirm=${confirmRes.status}, start=${startRes.status}, complete=${completeRes.status}, priority=${priorityRes.status}`
  );

  const statusAfterRace = await request(state, "GET", `/appointments/${appointmentId}/status`, {
    cookie: state.sessions.PATIENT,
  });
  const raceStatus = String(statusAfterRace.body?.data?.status ?? "");
  addTest(
    state,
    "concurrency: final state valid after race",
    "concurrency",
    statusAfterRace.status === 200 && VALID_STATUSES.has(raceStatus as AppointmentStatus),
    "HTTP 200 and valid status enum",
    `HTTP ${statusAfterRace.status} status=${raceStatus || "<missing>"}`
  );

  const duplicateConfirmId = await createRequestedAppointment(state, plusMinutesIso(560));
  const [dupA, dupB] = await Promise.all([
    confirmAppointment(state, duplicateConfirmId, plusMinutesIso(560)),
    confirmAppointment(state, duplicateConfirmId, plusMinutesIso(561)),
  ]);

  const successCount = [dupA.status, dupB.status].filter((x) => x === 200).length;
  const failureCount = [dupA.status, dupB.status].filter((x) => x === 400 || x === 409).length;

  addTest(
    state,
    "concurrency: duplicate confirm race guarded",
    "concurrency",
    successCount === 1 && failureCount === 1,
    "exactly one 200 and one 400/409",
    `statuses=[${dupA.status}, ${dupB.status}]`
  );

  const confirmAuditCount = await prisma.auditLog.count({
    where: {
      entity: "APPOINTMENT",
      entityId: duplicateConfirmId,
      action: "appointment_confirm",
    },
  });

  addTest(
    state,
    "db: duplicate confirm writes single confirm audit",
    "db",
    confirmAuditCount === 1,
    "confirm audit count = 1",
    `confirm audit count = ${confirmAuditCount}`
  );

  const dbState = await prisma.appointment.findUnique({ where: { id: appointmentId } });
  addTest(
    state,
    "db: race appointment status consistent",
    "db",
    Boolean(dbState && VALID_STATUSES.has(dbState.status)),
    "status exists and is valid enum",
    dbState ? `status=${dbState.status}` : "appointment not found"
  );

  const invalidTransitionCount = await prisma.appointment.count({
    where: {
      status: "COMPLETED",
      doctorId: null,
    },
  });

  addTest(
    state,
    "db: no completed appointments without doctor",
    "db",
    invalidTransitionCount === 0,
    "count = 0",
    `count = ${invalidTransitionCount}`
  );
};

const runSecurityChecks = async (state: RunnerState) => {
  const unauth = await request(state, "GET", "/patients/my");
  addTest(
    state,
    "security: missing token blocked",
    "security",
    unauth.status === 401,
    "HTTP 401",
    `HTTP ${unauth.status} ${summarizeBody(unauth.body)}`
  );

  const appointmentId = await createRequestedAppointment(state, plusMinutesIso(610));
  const wrongRoleConfirm = await request(state, "POST", `/appointments/${appointmentId}/confirm`, {
    cookie: state.sessions.PATIENT,
    body: {
      doctorId: state.doctorProfileId,
      startTime: plusMinutesIso(610),
    },
  });

  addTest(
    state,
    "security: wrong role blocked",
    "security",
    wrongRoleConfirm.status === 403,
    "HTTP 403",
    `HTTP ${wrongRoleConfirm.status} ${summarizeBody(wrongRoleConfirm.body)}`
  );
};

const runIdempotencyTests = async (state: RunnerState) => {
  const idempotencyKey = `idempotent-${Date.now()}`;
  const appointmentId = await createRequestedAppointment(state, plusMinutesIso(650));

  const firstConfirm = await request(state, "POST", `/appointments/${appointmentId}/confirm`, {
    cookie: state.sessions.RECEPTIONIST,
    body: {
      doctorId: state.doctorProfileId,
      startTime: plusMinutesIso(650),
    },
    idempotencyKey,
  });

  const secondConfirm = await request(state, "POST", `/appointments/${appointmentId}/confirm`, {
    cookie: state.sessions.RECEPTIONIST,
    body: {
      doctorId: state.doctorProfileId,
      startTime: plusMinutesIso(650),
    },
    idempotencyKey,
  });

  const idempotentMatch =
    firstConfirm.status === secondConfirm.status &&
    JSON.stringify(normalizeJson(firstConfirm.body?.data)) ===
      JSON.stringify(normalizeJson(secondConfirm.body?.data));

  addTest(
    state,
    "idempotency: same key returns cached response",
    "idempotency",
    idempotentMatch,
    "first and second response identical",
    `first=${firstConfirm.status} second=${secondConfirm.status} match=${idempotentMatch}`
  );

  const confirmAuditForIdempotent = await prisma.auditLog.count({
    where: {
      entity: "APPOINTMENT",
      entityId: appointmentId,
      action: "appointment_confirm",
    },
  });

  addTest(
    state,
    "idempotency: single audit entry on repeat",
    "idempotency",
    confirmAuditForIdempotent === 1,
    "confirm audit count = 1",
    `confirm audit count = ${confirmAuditForIdempotent}`
  );

  const retryAppointmentId = await createRequestedAppointment(state, plusMinutesIso(700));
  const createKey = `create-${Date.now()}`;

  const firstCreate = await request(state, "POST", "/appointments", {
    cookie: state.sessions.PATIENT,
    body: {
      patientId: state.patientId,
      hospitalId: state.hospitalId,
      preferredTime: "AFTERNOON",
      date: plusMinutesIso(700),
    },
    idempotencyKey: createKey,
  });

  const secondCreate = await request(state, "POST", "/appointments", {
    cookie: state.sessions.PATIENT,
    body: {
      patientId: state.patientId,
      hospitalId: state.hospitalId,
      preferredTime: "AFTERNOON",
      date: plusMinutesIso(700),
    },
    idempotencyKey: createKey,
  });

  const createIdempotentMatch =
    firstCreate.status === secondCreate.status &&
    firstCreate.body?.data?.appointmentId === secondCreate.body?.data?.appointmentId;

  addTest(
    state,
    "idempotency: create endpoint prevents duplicates",
    "idempotency",
    createIdempotentMatch,
    "both requests return same appointment ID",
    `first=${firstCreate.status} second=${secondCreate.status} match=${createIdempotentMatch}`
  );
};

const detectWeaknesses = (state: RunnerState) => {
  const failedConcurrency = state.tests.filter((t) => t.category === "concurrency" && !t.passed).length;
  const failedEdge = state.tests.filter((t) => t.category === "edge" && !t.passed).length;
  const failedDb = state.tests.filter((t) => t.category === "db" && !t.passed).length;
  const failedIdempotency = state.tests.filter((t) => t.category === "idempotency" && !t.passed).length;

  if (failedConcurrency > 0) {
    state.weaknesses.push("Concurrency control needs hardening: at least one parallel transition check failed.");
  }
  if (failedEdge > 0) {
    state.weaknesses.push("Edge-case guards are incomplete: at least one invalid action was not rejected as expected.");
  }
  if (failedDb > 0) {
    state.weaknesses.push("State consistency risk detected: DB-level invariant check failed.");
  }
  if (failedIdempotency > 0) {
    state.weaknesses.push("Idempotency implementation needs review: retry safety not fully guaranteed.");
  }
  if (state.weaknesses.length === 0) {
    state.weaknesses.push("No critical weaknesses detected in executed lifecycle, concurrency, edge-case, and idempotency scenarios.");
  }
};

const writeReport = (state: RunnerState) => {
  const total = state.tests.length;
  const passed = state.tests.filter((t) => t.passed).length;
  const failed = total - passed;

  const concurrencyIssues = state.tests.filter((t) => t.category === "concurrency" && !t.passed).length;
  const edgeCaseFailures = state.tests.filter((t) => t.category === "edge" && !t.passed).length;
  const idempotencyFailures = state.tests.filter((t) => t.category === "idempotency" && !t.passed).length;

  const functionalCount = state.tests.filter((t) => t.category === "functional").length;
  const securityCount = state.tests.filter((t) => t.category === "security").length;
  const concurrencyCount = state.tests.filter((t) => t.category === "concurrency").length;
  const edgeCount = state.tests.filter((t) => t.category === "edge").length;
  const dbCount = state.tests.filter((t) => t.category === "db").length;
  const idempotencyCount = state.tests.filter((t) => t.category === "idempotency").length;

  const rawScore = total === 0 ? 0 : Math.round((passed / total) * 100);
  const adjustedScore = Math.max(
    0,
    Math.min(100, rawScore - concurrencyIssues * 5 - edgeCaseFailures * 3 - idempotencyFailures * 5)
  );

  const failedRows = state.tests
    .filter((t) => !t.passed)
    .map(
      (t) =>
        `| ${t.category} | ${t.name} | ${t.expected.replace(/\|/g, "\\|")} | ${t.actual
          .replace(/\|/g, "\\|")
          .slice(0, 180)} |`
    )
    .join("\n");

  const report = `# ENTERPRISE PRO QA REPORT\n\nGenerated at: ${nowIso()}\n\n## Summary\n- Total tests: ${total}\n- Passed: ${passed}\n- Failed: ${failed}\n- Functional checks: ${functionalCount}\n- Security checks: ${securityCount}\n- Concurrency checks: ${concurrencyCount}\n- Edge-case checks: ${edgeCount}\n- DB/state checks: ${dbCount}\n- Idempotency/Retry checks: ${idempotencyCount}\n\n## Enterprise Reliability Findings\n- Concurrency issues: ${concurrencyIssues}\n- Edge-case failures: ${edgeCaseFailures}\n- Idempotency failures: ${idempotencyFailures}\n\n## System Weaknesses\n${state.weaknesses.map((w) => `- ${w}`).join("\n")}\n\n## Final Reliability Score\n- Raw score: ${rawScore}/100\n- Final score: **${adjustedScore}/100**\n\n## Failed Tests\n${failedRows || "No failed tests."}\n\n## Full Test Matrix\n| Category | Test | Result |\n|---|---|---|\n${state.tests
    .map((t) => `| ${t.category} | ${t.name} | ${t.passed ? "PASS" : "FAIL"} |`)
    .join("\n")}\n`;

  writeFileSync("ENTERPRISE_PRO_QA_REPORT.md", report, "utf8");
  writeFileSync("qa_enterprise_results.json", JSON.stringify(state.tests, null, 2), "utf8");

  console.log(`ENTERPRISE_PRO_QA_REPORT.md generated. Final score: ${adjustedScore}/100`);
};

const setupState = async (): Promise<RunnerState> => {
  const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";

  const state: RunnerState = {
    baseUrl,
    hospitalId: "00000000-0000-4000-8000-000000000001",
    doctorProfileId: "",
    patientPhone: `7${String(Date.now()).slice(-9)}`,
    patientPassword: "Patient@123",
    patientName: "Ultimate QA Patient",
    patientId: "",
    sessions: {
      PATIENT: "",
      RECEPTIONIST: "",
      NURSE: "",
      DOCTOR: "",
      ADMIN: "",
    },
    tests: [],
    weaknesses: [],
  };

  const health = await request(state, "GET", "/health");
  if (health.status !== 200) {
    throw new Error(`Backend not reachable at ${baseUrl}. /health -> ${health.status}`);
  }

  await resetQaState();

  execSync("npm run seed:roles", { stdio: "inherit" });
  execSync("npm run seed:test-data", { stdio: "inherit" });

  state.doctorProfileId = await getDoctorProfileId();
  if (!state.doctorProfileId) {
    throw new Error("Doctor profile not found for seeded doctor phone 9000000002");
  }

  await request(state, "POST", "/auth/check-phone", { body: { phone: state.patientPhone } });
  await request(state, "POST", "/auth/send-otp", { body: { phone: state.patientPhone } });
  const otpCode = await getLatestOtp(state.patientPhone);

  if (!otpCode) {
    throw new Error("Unable to retrieve OTP from database.");
  }

  const verifyOtp = await request(state, "POST", "/auth/verify-otp", {
    body: { phone: state.patientPhone, otp: otpCode },
  });
  if (verifyOtp.status !== 200) {
    throw new Error(`OTP verification failed: ${verifyOtp.status} ${summarizeBody(verifyOtp.body)}`);
  }

  const signup = await request(state, "POST", "/auth/signup", {
    body: {
      phone: state.patientPhone,
      name: state.patientName,
      password: state.patientPassword,
    },
  });
  if (signup.status !== 200) {
    throw new Error(`Signup failed: ${signup.status} ${summarizeBody(signup.body)}`);
  }

  state.sessions.PATIENT = await loginAndGetCookie(state, state.patientPhone, state.patientPassword);
  state.sessions.RECEPTIONIST = await loginAndGetCookie(state, "9000000004", "Recep@123");
  state.sessions.NURSE = await loginAndGetCookie(state, "9000000003", "Nurse@123");
  state.sessions.DOCTOR = await loginAndGetCookie(state, "9000000002", "Doctor@123");
  state.sessions.ADMIN = await loginAndGetCookie(state, "9000000001", "Admin@123");

  for (const [role, cookie] of Object.entries(state.sessions)) {
    if (!cookie) {
      throw new Error(`Missing auth cookie for role ${role}`);
    }
  }

  const createPatient = await request(state, "POST", "/patients", {
    cookie: state.sessions.PATIENT,
    body: {
      name: "Ultimate QA Subject",
      dob: "1991-01-01",
      gender: "OTHER",
    },
  });

  const patientId = String(createPatient.body?.data?.patientId ?? "");
  if (createPatient.status !== 200 || !patientId) {
    throw new Error(`Unable to create patient: ${createPatient.status} ${summarizeBody(createPatient.body)}`);
  }

  state.patientId = patientId;
  return state;
};

const main = async () => {
  try {
    const state = await setupState();

    await runFullLifecycle(state);
    await runSecurityChecks(state);
    await runConcurrencyTests(state);
    await runEdgeCases(state);
    await runIdempotencyTests(state);

    detectWeaknesses(state);
    writeReport(state);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`ultimateQaRunner failed: ${message}`);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

void main();
