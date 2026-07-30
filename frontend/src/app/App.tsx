import { useState, useEffect } from "react";
import { Bot } from "lucide-react";
import { Sidebar } from "./components/Sidebar";
import { TopNav } from "./components/TopNav";
import { Breadcrumb } from "./components/Breadcrumb";

import { OnboardingTour } from "./components/OnboardingTour";
import { ToastProvider } from "./components/Toast";
import { Login } from "./components/screens/Login";
import { API_BASE_URL } from "@/config/api";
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
import { DataReviewWorkspace } from "./components/screens/DataReviewWorkspace";
import { AccountProfile } from "./components/screens/AccountProfile";

import { Screen, UserRole } from "@/app/types";

const mapRole = (code: string): UserRole => {
  if (code === "HAMLET_OFFICER") return "village-head";
  return "official"; // For ADMIN, COMMUNE_OFFICER
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [userRole, setUserRole] = useState<UserRole>("official");
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showTour, setShowTour] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const cached = localStorage.getItem("user_info");
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        setCurrentUser(parsed);
        setUserRole(mapRole(parsed.role?.code));
      } catch (e) {}
    }

    const token = localStorage.getItem("access_token");
    if (token) {
      fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setIsLoggedIn(true);
          setCurrentUser(data.user);
          localStorage.setItem("user_info", JSON.stringify(data.user));
          setUserRole(mapRole(data.user.role.code));
          setCurrentScreen("dashboard");
        } else {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user_info");
          setCurrentUser(null);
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
    if (data.user) {
      localStorage.setItem("user_info", JSON.stringify(data.user));
      setCurrentUser(data.user);
      setUserRole(mapRole(data.user.role?.code));
    }
    setIsLoggedIn(true);
    setCurrentScreen("dashboard");
    // Show tour for first login (demo: always show)
    setTimeout(() => setShowTour(true), 500);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_info");
    setCurrentUser(null);
    setIsLoggedIn(false);
    setCurrentScreen("login");
    setUserRole("official");
    // Call backend logout
    fetch(`${API_BASE_URL}/api/auth/logout`, { method: "POST" }).catch(() => {});
  };

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const handleNavigate = (screen: string | Screen, params?: any) => {
    setCurrentScreen(screen as Screen);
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
        return <ProgressTracking onNavigate={handleNavigate} userRole={userRole} />;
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
        return <DataEntryPage onNavigate={handleNavigate} taskId={selectedTaskId} />;
      case "data-review-workspace":
        return <DataReviewWorkspace onNavigate={handleNavigate} taskId={selectedTaskId} />;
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
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        <TopNav onNavigate={handleNavigate} userRole={userRole} currentUser={currentUser} onLogout={handleLogout} />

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
          <div
            className="fixed z-40"
            style={{ 
              right: '24px', 
              top: localStorage.getItem('ai_btn_top') || 'auto',
              bottom: localStorage.getItem('ai_btn_top') ? 'auto' : '24px', 
              cursor: 'grab', 
              touchAction: 'none',
            }}
            onMouseDown={(e) => {
              const el = e.currentTarget;
              el.style.cursor = 'grabbing';
              let startY = e.clientY;
              const rect = el.getBoundingClientRect();
              const startTop = rect.top;
              let hasDragged = false;
              
              const onMouseMove = (moveEvent: MouseEvent) => {
                const dy = moveEvent.clientY - startY;
                if (Math.abs(dy) > 3) {
                  hasDragged = true;
                  // Set a global window flag that we are dragging
                  (window as any).isAiBtnDragging = true;
                }
                
                let newTop = startTop + dy;
                // Constraints
                if (newTop < 80) newTop = 80;
                if (newTop > window.innerHeight - 80) newTop = window.innerHeight - 80;
                
                el.style.bottom = 'auto';
                el.style.top = `${newTop}px`;
              };
              
              const onMouseUp = () => {
                el.style.cursor = 'grab';
                if (hasDragged) {
                  localStorage.setItem('ai_btn_top', el.style.top);
                  // clear the drag flag after a short delay so onClick is blocked
                  setTimeout(() => {
                    (window as any).isAiBtnDragging = false;
                  }, 50);
                }
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
              };
              
              window.addEventListener('mousemove', onMouseMove);
              window.addEventListener('mouseup', onMouseUp);
            }}
            onClickCapture={(e) => {
              if ((window as any).isAiBtnDragging) {
                e.stopPropagation();
                e.preventDefault();
              }
            }}
          >
            <button
              onClick={() => {
                if (!(window as any).isAiBtnDragging) {
                  handleNavigate("ai-chatbot");
                }
              }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-200"
              style={{
                background: "linear-gradient(135deg, #BE185D, #EC4899)",
                boxShadow: "0 8px 24px rgba(190,24,93,0.4)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.05)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 32px rgba(190,24,93,0.55)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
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
          </div>
        )}



        {showTour && userRole !== "citizen" && (
          <OnboardingTour onFinish={() => setShowTour(false)} />
        )}
      </div>
    </ToastProvider>
  );
}
