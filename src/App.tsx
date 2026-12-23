import { lazy, Suspense } from 'react'
import { Loader2 } from 'lucide-react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/admin/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import { PortfolioDataProvider } from './contexts/PortfolioDataContext'
import { PublicPortfolioPage } from './pages/PublicPortfolioPage'

// Lazy-load the entire Admin CMS so public visitors never download admin code
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
)
const AdminLayout = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
)
const DashboardOverviewPage = lazy(() =>
  import('./pages/admin/DashboardOverviewPage').then((m) => ({ default: m.DashboardOverviewPage })),
)
const ProfileAdminPage = lazy(() =>
  import('./pages/admin/ProfileAdminPage').then((m) => ({ default: m.ProfileAdminPage })),
)
const SkillsAdminPage = lazy(() =>
  import('./pages/admin/SkillsAdminPage').then((m) => ({ default: m.SkillsAdminPage })),
)
const ProjectsAdminPage = lazy(() =>
  import('./pages/admin/ProjectsAdminPage').then((m) => ({ default: m.ProjectsAdminPage })),
)
const ExperienceAdminPage = lazy(() =>
  import('./pages/admin/ExperienceAdminPage').then((m) => ({ default: m.ExperienceAdminPage })),
)
const EducationAdminPage = lazy(() =>
  import('./pages/admin/EducationAdminPage').then((m) => ({ default: m.EducationAdminPage })),
)
const ResearchAdminPage = lazy(() =>
  import('./pages/admin/ResearchAdminPage').then((m) => ({ default: m.ResearchAdminPage })),
)
const AchievementsAdminPage = lazy(() =>
  import('./pages/admin/AchievementsAdminPage').then((m) => ({ default: m.AchievementsAdminPage })),
)
const CertificatesAdminPage = lazy(() =>
  import('./pages/admin/CertificatesAdminPage').then((m) => ({ default: m.CertificatesAdminPage })),
)
const ResumeAdminPage = lazy(() =>
  import('./pages/admin/ResumeAdminPage').then((m) => ({ default: m.ResumeAdminPage })),
)
const MediaLibraryPage = lazy(() =>
  import('./pages/admin/MediaLibraryPage').then((m) => ({ default: m.MediaLibraryPage })),
)
const SiteSettingsPage = lazy(() =>
  import('./pages/admin/SiteSettingsPage').then((m) => ({ default: m.SiteSettingsPage })),
)

function AdminLoading() {
  return (
    <div className="dark flex min-h-screen items-center justify-center bg-[#0B0912] text-[#F8FAFC]">
      <div className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-card px-5 py-3 text-sm">
        <Loader2 className="h-4 w-4 animate-spin text-accent-secondary" aria-hidden="true" />
        Loading Admin CMS...
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PortfolioDataProvider>
          <Suspense fallback={<AdminLoading />}>
            <Routes>
              {/* Public Portfolio */}
              <Route path="/" element={<PublicPortfolioPage />} />

              {/* Private Admin Auth */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Admin Dashboard */}
              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<DashboardOverviewPage />} />
                  <Route path="profile" element={<ProfileAdminPage mode="profile" />} />
                  <Route path="about" element={<ProfileAdminPage mode="about" />} />
                  <Route path="skills" element={<SkillsAdminPage />} />
                  <Route path="projects" element={<ProjectsAdminPage />} />
                  <Route path="experience" element={<ExperienceAdminPage />} />
                  <Route path="education" element={<EducationAdminPage />} />
                  <Route path="research" element={<ResearchAdminPage />} />
                  <Route path="achievements" element={<AchievementsAdminPage />} />
                  <Route path="certificates" element={<CertificatesAdminPage />} />
                  <Route path="resume" element={<ResumeAdminPage />} />
                  <Route path="contact" element={<ProfileAdminPage mode="contact" />} />
                  <Route path="media" element={<MediaLibraryPage />} />
                  <Route path="settings" element={<SiteSettingsPage />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </PortfolioDataProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
