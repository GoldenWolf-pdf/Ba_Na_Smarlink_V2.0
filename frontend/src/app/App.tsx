import { useState, useEffect } from "react";
import { Bot } from "lucide-react";
import { Sidebar } from "./components/Sidebar";
import { TopNav } from "./components/TopNav";
import { Breadcrumb } from "./components/Breadcrumb";

import { OnboardingTour } from "./components/OnboardingTour";
import { ToastProvider } from "./components/Toast";
import { Login } from "./components/screens/Login";
import { Dashboard } from "./components/screens/Dashboard";
import { TaskManagement } from "./components/screens/TaskManagement";
import { AIValidation } from "./components/screens/AIValidation";
import { ProgressTracking } from "./components/screens/ProgressTracking";
import { Analytics } from "./components/screens/Analytics";
import { AICommandCenter } from "./components/screens/AICommandCenter";
import { DataRepository } from "./components/screens/DataRepository";
import { AIChatbot } from "./components/screens/AIChatbot";
import { Notifications } from "./components/screens/Notifications";
import { UserManagement } from "./components/screens/UserManagement";
import { Administration } from "./components/screens/Administration";
import { ActivityHistory } from "./components/screens/ActivityHistory";
import { ReportGenerator } from "./components/screens/ReportGenerator";
import { CitizenDeclaration } from "./components/screens/CitizenDeclaration";
import { WeatherAlerts } from "./components/screens/WeatherAlerts";
import { ServiceRating } from "./components/screens/ServiceRating";
import { StaffRating } from "./components/screens/StaffRating";
import { DataEntryPage } from "./components/screens/DataEntryPage";
import { AccountProfile } from "./components/screens/AccountProfile";

type Screen =
  | "login" | "dashboard" | "tasks" | "reports" | "progress"
  | "ai-validation" | "analytics" | "data-repository" | "ai-assistant"
  | "notifications" | "administration" | "profile" | "village-dashboard"
  | "ai-command-center" | "ai-chatbot" | "report-details" | "report-generator"
  | "user-management" | "activity-history" | "citizen-declaration"
  | "weather-alerts" | "service-rating" | "staff-rating" | "data-entry";

type UserRole = "official" | "village-head" | "citizen";

const mapRole = (code: string): UserRole => {
  if (code === "HAMLET_OFFICER") return "village-head";
  return "official"; // For ADMIN, COMMUNE_OFFICER
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [userRole, setUserRole] = useState<UserRole>("official");
  const [showTour, setShowTour] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/me`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setIsLoggedIn(true);
          setUserRole(mapRole(data.user.role.code));
          setCurrentScreen("dashboard");
        } else {
          localStorage.removeItem("access_token");
        }
      })
      .catch(() => {})
      .finally(() => setIsInitializing(false));
    } else {
      setIsInitializing(false);
    }
  }, []);

  const handleLogin = (data: { token: string; user: any }) => {
    localStorage.setItem("access_token", data.token);
    setIsLoggedIn(true);
    setUserRole(mapRole(data.user.role.code));
    setCurrentScreen("dashboard");
    // Show tour for first login (demo: always show)
    setTimeout(() => setShowTour(true), 500);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setIsLoggedIn(false);
    setCurrentScreen("login");
    setUserRole("official");
    // Call backend logout
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/logout`, { method: "POST" }).catch(() => {});
  };

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const handleNavigate = (screen: Screen, params?: any) => {
    setCurrentScreen(screen);
    if (params?.taskId) {
      setSelectedTaskId(params.taskId);
    }
  };

  if (isInitializing) {
    return (
      <div style={{ fontFamily: "'Be Vietnam Pro', sans-serif", background: "#F7F9FC", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <p style={{ color: "#6B7280" }}>Đang tải...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <ToastProvider>
        <div style={{ fontFamily: "'Be Vietnam Pro', sans-serif", background: "#F7F9FC", minHeight: "100vh" }}>
          <Login onLogin={handleLogin} />
        </div>
      </ToastProvider>
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case "dashboard":
        return <Dashboard onNavigate={handleNavigate} />;
      case "tasks":
        return <TaskManagement onNavigate={handleNavigate} userRole={userRole} />;
      case "ai-validation":
        return <AIValidation onNavigate={handleNavigate} />;
      case "progress":
        return <ProgressTracking onNavigate={handleNavigate} />;
      case "analytics":
        return <Analytics />;
      case "ai-command-center":
        return <AICommandCenter onNavigate={handleNavigate} />;
      case "data-repository":
        return <DataRepository />;
      case "ai-chatbot":
        return <AIChatbot />;
      case "notifications":
        return <Notifications userRole={userRole} />;
      case "user-management":
        return <UserManagement onNavigate={handleNavigate} />;
      case "administration":
        return <Administration onNavigate={handleNavigate} />;
      case "activity-history":
        return <ActivityHistory />;
      case "report-generator":
      case "reports":
        return <ReportGenerator />;
      case "village-dashboard":
        return <Dashboard onNavigate={handleNavigate} />;
      case "profile":
        return <AccountProfile />;
      case "data-entry":
        return <DataEntryPage onNavigate={handleNavigate} />;
      case "citizen-declaration":
        return <CitizenDeclaration />;
      case "weather-alerts":
        return <WeatherAlerts />;
      case "service-rating":
        return <ServiceRating />;
      case "staff-rating":
        return <StaffRating />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <ToastProvider>
      <div
        className="min-h-screen"
        style={{ fontFamily: "'Be Vietnam Pro', sans-serif", background: "#F7F9FC" }}
      >
        <Sidebar
          currentScreen={currentScreen}
          onNavigate={handleNavigate}
          userRole={userRole}
          onLogout={handleLogout}
        />

        <TopNav onNavigate={handleNavigate} userRole={userRole} onLogout={handleLogout} />

        <main
          className={currentScreen === "ai-chatbot" ? "flex flex-col overflow-hidden" : "min-h-screen"}
          style={{
            marginLeft: "256px",
            marginTop: "64px",
            minHeight: "calc(100vh - 64px)",
            height: currentScreen === "ai-chatbot" ? "calc(100vh - 64px)" : "auto"
          }}
        >
          <Breadcrumb currentScreen={currentScreen} onNavigate={handleNavigate} />

          {currentScreen === "ai-chatbot" ? (
            <div className="flex-1 flex flex-col min-h-0">
              {renderScreen()}
            </div>
          ) : (
            renderScreen()
          )}
        </main>

        {/* Floating AI Button */}
        {currentScreen !== "ai-chatbot" && currentScreen !== "ai-command-center" && userRole !== "citizen" && (
          <button
            onClick={() => handleNavigate("ai-chatbot")}
            className="fixed bottom-6 right-6 w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-200 z-40"
            style={{
              background: "linear-gradient(135deg, #BE185D, #EC4899)",
              boxShadow: "0 8px 24px rgba(190,24,93,0.4)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px) scale(1.05)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 32px rgba(190,24,93,0.55)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0) scale(1)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 24px rgba(190,24,93,0.4)";
            }}
            title="Mở AI Trợ lý"
          >
            <Bot size={24} className="text-white" />
            <span
              className="absolute top-0 right-0 w-3 h-3 rounded-full border-2 border-white"
              style={{ background: "#10B981", transform: "translate(20%, -20%)" }}
            />
          </button>
        )}



        {showTour && userRole !== "citizen" && (
          <OnboardingTour onFinish={() => setShowTour(false)} />
        )}
      </div>
    </ToastProvider>
  );
}
