// app/profile/page.tsx
'use client';

import { ProfileHeader } from "@/components/profile-header";
import ProfileTabs from "@/components/profile-tabs"; // ← Changé de { ProfileTabs } à ProfileTabs
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import ProtectedRoute from "@/components/protected-route";
import { EntrepriseProvider } from "@/app/context/EntrepriseContext";

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <EntrepriseProvider>
        <div className="min-h-screen bg-background">
         <Header />
          <main>
           <ProfileHeader />
            <ProfileTabs /> {/* ← Maintenant c'est un import par défaut */}
          </main>
          <Footer />
        </div>
      </EntrepriseProvider>
    </ProtectedRoute>
  );
}