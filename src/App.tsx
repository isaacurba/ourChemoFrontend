import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AppDataProvider } from './context/AppDataContext'
import { ToastProvider } from './context/ToastContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { DashboardLayout } from './layouts/DashboardLayout'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { DashboardPage } from './pages/DashboardPage'
import { MedicinesPage } from './pages/MedicinesPage'
import { AddMedicinePage } from './pages/AddMedicinePage'
import { MedicineDetailsPage } from './pages/MedicineDetailsPage'
import { PosPage } from './pages/PosPage'
import { SalesPage } from './pages/SalesPage'
import { SaleReceiptPage } from './pages/SaleReceiptPage'
import { SettingsPage } from './pages/SettingsPage'
import { NotFoundPage } from './pages/NotFoundPage'

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }
  return children
}

function HomeRoute() {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) {
    return <LandingPage />
  }
  return <DashboardLayout />
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppDataProvider>
            <Routes>
              {/* Public marketing landing page (always accessible) */}
              <Route path="/welcome" element={<LandingPage />} />

              {/* Public auth routes */}
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />

              {/* Smart root: landing page when signed out, dashboard when signed in */}
              <Route path="/" element={<HomeRoute />}>
                <Route index element={<DashboardPage />} />
              </Route>

              {/* Protected workspace routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/medicines" element={<MedicinesPage />} />
                  <Route path="/medicines/new" element={<AddMedicinePage />} />
                  <Route path="/medicines/:id" element={<MedicineDetailsPage />} />
                  <Route path="/sales" element={<SalesPage />} />
                  <Route path="/sales/new" element={<PosPage />} />
                  <Route path="/sales/:id" element={<SaleReceiptPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppDataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
