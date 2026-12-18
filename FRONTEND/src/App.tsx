import { BrowserRouter, Route, Routes } from "react-router-dom"
import { SessionProvider } from "./contexts/Session.tsx"
import { ToastProvider } from "./contexts/Toast.tsx"
import { AccountLayout } from "./layouts/AccountLayout.tsx"
import { MarketingLayout } from "./layouts/MarketingLayout.tsx"
import { FavoritesPage } from "./pages/account/FavoritesPage.tsx"
import { FamilyPage } from "./pages/account/FamilyPage.tsx"
import { MyJobsPage } from "./pages/account/MyJobsPage.tsx"
import { OverviewPage } from "./pages/account/OverviewPage.tsx"
import { ProfilePage } from "./pages/account/ProfilePage.tsx"
import { CategoriesPage } from "./pages/CategoriesPage.tsx"
import { CategoryPage } from "./pages/CategoryPage.tsx"
import { HomePage } from "./pages/HomePage.tsx"
import { JobDetailPage } from "./pages/JobDetailPage.tsx"
import { JobsPage } from "./pages/JobsPage.tsx"
import { LoginPage } from "./pages/LoginPage.tsx"
import { ProfessionalProfilePage } from "./pages/ProfessionalProfilePage.tsx"
import { ProfessionalsPage } from "./pages/ProfessionalsPage.tsx"
import { PublishJobPage } from "./pages/PublishJobPage.tsx"
import { RegisterPage } from "./pages/RegisterPage.tsx"

export default function App() {
  return (
    <ToastProvider>
      <SessionProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MarketingLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/profissionais" element={<ProfessionalsPage />} />
              <Route path="/profissionais/:id" element={<ProfessionalProfilePage />} />
              <Route path="/categorias" element={<CategoriesPage />} />
              <Route path="/categorias/:slug" element={<CategoryPage />} />
              <Route path="/vagas" element={<JobsPage />} />
              <Route path="/vagas/:id" element={<JobDetailPage />} />
              <Route path="/publicar-vaga" element={<PublishJobPage />} />
              <Route path="/minha-conta/vagas/:id/editar" element={<PublishJobPage />} />
              <Route path="/entrar" element={<LoginPage />} />
              <Route path="/cadastrar" element={<RegisterPage />} />
              <Route path="/minha-conta" element={<AccountLayout />}>
                <Route index element={<OverviewPage />} />
                <Route path="perfil" element={<ProfilePage />} />
                <Route path="familia" element={<FamilyPage />} />
                <Route path="vagas" element={<MyJobsPage />} />
                <Route path="favoritos" element={<FavoritesPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </SessionProvider>
    </ToastProvider>
  )
}
