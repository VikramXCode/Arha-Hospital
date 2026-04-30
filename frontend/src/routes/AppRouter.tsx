import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from '../pages/Landing'
import Login from '../pages/Login'
import Signup from '../pages/Signup'
import DevelopmentLanding from '../pages/DevelopmentLanding'
import PatientHome from '../pages/patient/Home'
import Appointments from '../pages/patient/Appointments'
import Book from '../pages/patient/Book'
import Reports from '../pages/patient/Reports'
import Prescription from '../pages/patient/Prescription'
import ReceptionistDashboard from '../pages/receptionist/Dashboard'
import DoctorDashboard from '../pages/doctor/Dashboard'
import NurseDashboard from '../pages/nurse/Dashboard'
import AdminDashboard from '../pages/admin/Dashboard'
import PharmacyDashboard from '../pages/pharmacy/Dashboard'
import MedicalTeamDashboard from '../pages/medical-team/Dashboard'
import ProtectedRoute from '../components/ProtectedRoute'
import { DEV_BYPASS_AUTH } from '../context/AuthContext'

export default function AppRouter() {
  return (
    <Routes>
      {/* Development Mode Root */}
      {DEV_BYPASS_AUTH ? (
        <Route path="/" element={<DevelopmentLanding />} />
      ) : (
        <Route path="/" element={<Landing />} />
      )}

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Patient Routes */}
      <Route
        path="/patient/*"
        element={
          <ProtectedRoute role="PATIENT">
            <Routes>
              <Route path="home" element={<PatientHome />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="book" element={<Book />} />
              <Route path="reports" element={<Reports />} />
              <Route path="prescription" element={<Prescription />} />
              <Route path="*" element={<Navigate to="home" />} />
            </Routes>
          </ProtectedRoute>
        }
      />

      {/* Receptionist Routes */}
      <Route
        path="/receptionist/*"
        element={
          <ProtectedRoute role="RECEPTIONIST">
            <Routes>
              <Route path="dashboard" element={<ReceptionistDashboard />} />
              <Route path="*" element={<Navigate to="dashboard" />} />
            </Routes>
          </ProtectedRoute>
        }
      />

      {/* Doctor Routes */}
      <Route
        path="/doctor/*"
        element={
          <ProtectedRoute role="DOCTOR">
            <Routes>
              <Route path="dashboard" element={<DoctorDashboard />} />
              <Route path="*" element={<Navigate to="dashboard" />} />
            </Routes>
          </ProtectedRoute>
        }
      />

      {/* Nurse Routes */}
      <Route
        path="/nurse/*"
        element={
          <ProtectedRoute role="NURSE">
            <Routes>
              <Route path="dashboard" element={<NurseDashboard />} />
              <Route path="*" element={<Navigate to="dashboard" />} />
            </Routes>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute role="ADMIN">
            <Routes>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="*" element={<Navigate to="dashboard" />} />
            </Routes>
          </ProtectedRoute>
        }
      />

      {/* Pharmacy Routes */}
      <Route
        path="/pharmacy/*"
        element={
          <ProtectedRoute role="PHARMACY">
            <Routes>
              <Route path="dashboard" element={<PharmacyDashboard />} />
              <Route path="*" element={<Navigate to="dashboard" />} />
            </Routes>
          </ProtectedRoute>
        }
      />

      {/* Medical Team Routes */}
      <Route
        path="/medical-team/*"
        element={
          <ProtectedRoute role="MEDICAL_TEAM">
            <Routes>
              <Route path="dashboard" element={<MedicalTeamDashboard />} />
              <Route path="*" element={<Navigate to="dashboard" />} />
            </Routes>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
