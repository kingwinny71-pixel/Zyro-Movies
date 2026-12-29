import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { WatchlistProvider } from './context/WatchlistContext';
import { MainLayout } from './layouts/MainLayout';
import { AdminPage } from './pages/AdminPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ContactPage } from './pages/ContactPage';
import { CopyrightPage } from './pages/CopyrightPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { MovieDetailsPage } from './pages/MovieDetailsPage';
import { MoviesPage } from './pages/MoviesPage';
import { MyListPage } from './pages/MyListPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { ProfilePage } from './pages/ProfilePage';
import { SetupGuidePage } from './pages/SetupGuidePage';
import { TermsPage } from './pages/TermsPage';
import { WatchPage } from './pages/WatchPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CatalogProvider>
          <WatchlistProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/movies" element={<MoviesPage />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/movie/:movieId" element={<MovieDetailsPage />} />
                  <Route path="/watch/:movieId" element={<WatchPage />} />
                  <Route path="/setup" element={<SetupGuidePage />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/copyright" element={<CopyrightPage />} />
                  <Route
                    path="/my-list"
                    element={
                      <ProtectedRoute>
                        <MyListPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute requireAdmin>
                        <AdminPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
                <Route path="/login" element={<LoginPage />} />
              </Routes>
            </BrowserRouter>
          </WatchlistProvider>
        </CatalogProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
