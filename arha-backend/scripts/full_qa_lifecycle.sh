#!/usr/bin/env bash

set -u

BASE_URL="${BASE_URL:-http://localhost:3000}"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

cd "$ROOT_DIR" || exit 1

LOG_FILE="qa_full_results.log"
rm -f "$LOG_FILE" patient.cookies receptionist.cookies nurse.cookies doctor.cookies admin.cookies cookies.txt

print_step() {
  echo "\n=== $1 ===" | tee -a "$LOG_FILE"
}

call_api() {
  local name="$1"
  local method="$2"
  local url="$3"
  local cookie_file="${4:-}"
  local body="${5:-}"

  local curl_cmd=(curl --globoff -s -X "$method" "$url" -w "\nHTTP_STATUS:%{http_code}")

  if [[ -n "$cookie_file" ]]; then
    curl_cmd+=( -b "$cookie_file" )
  fi

  if [[ -n "$body" ]]; then
    curl_cmd+=( -H "Content-Type: application/json" -d "$body" )
  fi

  local response
  response="$("${curl_cmd[@]}")"

  local code
  code="$(printf '%s' "$response" | sed -n 's/.*HTTP_STATUS://p')"
  local raw_body
  raw_body="$(printf '%s' "$response" | sed '/HTTP_STATUS:/d')"

  {
    echo "===== $name ====="
    echo "METHOD:$method"
    echo "URL:$url"
    echo "CODE:$code"
    echo "BODY:$raw_body"
  } >> "$LOG_FILE"

  printf '%s' "$raw_body"
}

extract_json_field() {
  local json="$1"
  local path="$2"
  node -e "const obj=JSON.parse(process.argv[1]); const keys=process.argv[2].split('.'); let cur=obj; for(const k of keys){ if(cur==null){ cur=''; break;} cur=cur[k]; } process.stdout.write(cur==null ? '' : String(cur));" "$json" "$path"
}

print_step "Seed roles and test data"
npm run seed:roles | tee -a "$LOG_FILE"
npm run seed:test-data | tee -a "$LOG_FILE"

doctor_profile_id="$(node - <<'NODE'
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
(async () => {
  const doctorUser = await prisma.user.findUnique({ where: { phone: '9000000002' } });
  if (!doctorUser) {
    process.stdout.write('');
    await prisma.$disconnect();
    return;
  }
  const doc = await prisma.doctor.findUnique({ where: { userId: doctorUser.id } });
  process.stdout.write(doc ? doc.id : '');
  await prisma.$disconnect();
})().catch(async () => {
  await prisma.$disconnect();
  process.stdout.write('');
});
NODE
)"

if [[ -z "$doctor_profile_id" ]]; then
  echo "Doctor profile not found. Exiting." | tee -a "$LOG_FILE"
  exit 1
fi

hospital_id="00000000-0000-4000-8000-000000000001"

print_step "PATIENT auth flow (OTP + signup + login)"
patient_phone="7$(date +%s | tail -c 10)"
patient_password="Patient@123"
patient_name="Lifecycle Patient"

call_api "health" "GET" "$BASE_URL/health" "" "" >/dev/null
call_api "check-phone" "POST" "$BASE_URL/auth/check-phone" "" "{\"phone\":\"$patient_phone\"}" >/dev/null
call_api "send-otp" "POST" "$BASE_URL/auth/send-otp" "" "{\"phone\":\"$patient_phone\"}" >/dev/null

otp_code="$(PHONE="$patient_phone" node - <<'NODE'
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
(async () => {
  const phone = process.env.PHONE;
  const otp = await prisma.otp.findFirst({ where: { phone }, orderBy: { createdAt: 'desc' } });
  process.stdout.write(otp ? otp.otp : '');
  await prisma.$disconnect();
})().catch(async () => { await prisma.$disconnect(); process.stdout.write(''); });
NODE
)"

if [[ -z "$otp_code" ]]; then
  echo "OTP not found. Exiting." | tee -a "$LOG_FILE"
  exit 1
fi

call_api "verify-otp" "POST" "$BASE_URL/auth/verify-otp" "" "{\"phone\":\"$patient_phone\",\"otp\":\"$otp_code\"}" >/dev/null
call_api "signup" "POST" "$BASE_URL/auth/signup" "" "{\"phone\":\"$patient_phone\",\"name\":\"$patient_name\",\"password\":\"$patient_password\"}" >/dev/null

curl --globoff -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"phone\":\"$patient_phone\",\"password\":\"$patient_password\"}" \
  -c patient.cookies \
  -w "\nHTTP_STATUS:%{http_code}" | awk '{print}' | tee -a "$LOG_FILE" >/dev/null

print_step "Create patient and requested appointment"
patient_create_body="$(call_api "patient-create" "POST" "$BASE_URL/patients" "patient.cookies" '{"name":"Flow Patient","dob":"1992-02-02","gender":"OTHER"}')"
patient_id="$(extract_json_field "$patient_create_body" "data.patientId")"

if [[ -z "$patient_id" ]]; then
  echo "patientId missing. Exiting." | tee -a "$LOG_FILE"
  exit 1
fi

appointment_create_body="$(call_api "appointment-create" "POST" "$BASE_URL/appointments" "patient.cookies" "{\"patientId\":\"$patient_id\",\"hospitalId\":\"$hospital_id\",\"preferredTime\":\"MORNING\",\"date\":\"2030-01-01T09:00:00.000Z\"}")"
appointment_id="$(extract_json_field "$appointment_create_body" "data.appointmentId")"

if [[ -z "$appointment_id" ]]; then
  echo "appointmentId missing. Exiting." | tee -a "$LOG_FILE"
  exit 1
fi

print_step "Login staff roles"
curl --globoff -s -X POST "$BASE_URL/auth/login" -H "Content-Type: application/json" -d '{"phone":"9000000004","password":"Recep@123"}' -c receptionist.cookies -w "\nHTTP_STATUS:%{http_code}" | tee -a "$LOG_FILE" >/dev/null
curl --globoff -s -X POST "$BASE_URL/auth/login" -H "Content-Type: application/json" -d '{"phone":"9000000003","password":"Nurse@123"}' -c nurse.cookies -w "\nHTTP_STATUS:%{http_code}" | tee -a "$LOG_FILE" >/dev/null
curl --globoff -s -X POST "$BASE_URL/auth/login" -H "Content-Type: application/json" -d '{"phone":"9000000002","password":"Doctor@123"}' -c doctor.cookies -w "\nHTTP_STATUS:%{http_code}" | tee -a "$LOG_FILE" >/dev/null
curl --globoff -s -X POST "$BASE_URL/auth/login" -H "Content-Type: application/json" -d '{"phone":"9000000001","password":"Admin@123"}' -c admin.cookies -w "\nHTTP_STATUS:%{http_code}" | tee -a "$LOG_FILE" >/dev/null

print_step "Full lifecycle execution"
call_api "confirm-by-receptionist" "POST" "$BASE_URL/appointments/$appointment_id/confirm" "receptionist.cookies" "{\"doctorId\":\"$doctor_profile_id\",\"startTime\":\"2030-01-01T09:00:00.000Z\"}" >/dev/null
call_api "arrive-by-nurse" "PATCH" "$BASE_URL/appointments/$appointment_id/arrive" "nurse.cookies" "" >/dev/null
call_api "start-by-nurse" "PATCH" "$BASE_URL/appointments/$appointment_id/start" "nurse.cookies" "" >/dev/null
call_api "hold-by-doctor" "PATCH" "$BASE_URL/appointments/$appointment_id/hold" "doctor.cookies" "" >/dev/null
call_api "arrive-return-by-nurse" "PATCH" "$BASE_URL/appointments/$appointment_id/arrive" "nurse.cookies" "" >/dev/null
call_api "resume-by-doctor" "PATCH" "$BASE_URL/appointments/$appointment_id/resume" "doctor.cookies" "" >/dev/null
call_api "report-ready-by-doctor" "PATCH" "$BASE_URL/appointments/$appointment_id/report-ready" "doctor.cookies" "" >/dev/null
call_api "complete-by-doctor" "PATCH" "$BASE_URL/appointments/$appointment_id/complete" "doctor.cookies" "" >/dev/null

print_step "Functional verification"
call_api "appointment-status-final" "GET" "$BASE_URL/appointments/$appointment_id/status" "patient.cookies" "" >/dev/null
call_api "queue-view" "GET" "$BASE_URL/appointments/queue?doctorId=$doctor_profile_id&date=2030-01-01" "nurse.cookies" "" >/dev/null
call_api "report-daily-by-admin" "GET" "$BASE_URL/reports/daily" "admin.cookies" "" >/dev/null

print_step "Negative tests"
call_api "missing-token-patients-my" "GET" "$BASE_URL/patients/my" "" "" >/dev/null
call_api "wrong-role-confirm-by-patient" "POST" "$BASE_URL/appointments/$appointment_id/confirm" "patient.cookies" "{\"doctorId\":\"$doctor_profile_id\",\"startTime\":\"2030-01-01T09:30:00.000Z\"}" >/dev/null
call_api "invalid-payload-create-appointment" "POST" "$BASE_URL/appointments" "patient.cookies" '{"patientId":"","hospitalId":"qa-hospital-001"}' >/dev/null

echo "\nQA lifecycle script completed. Raw log: $LOG_FILE"
