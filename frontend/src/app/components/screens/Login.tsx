import { useState } from "react";
import { API_BASE_URL } from "@/config/api";
import {
  Eye,
  EyeOff,
  Zap,
  BarChart3,
  Shield,
  Cloud,
  ChevronRight,
  CloudRain,
  Wind,
  Droplets,
  Sun,
  CloudDrizzle,
  Thermometer,
  Loader2,
} from "lucide-react";

interface LoginProps {
  onLogin: (data: { token: string; user: any }) => void;
}

const BRAND_COLOR = "#BE185D";

export function Login({ onLogin }: LoginProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Validation states
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loginError, setLoginError] = useState("");

  const currentDate = new Date();
  const dateStr = currentDate.toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Real-time validation
  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (value.trim() !== "") {
      setEmailError("");
    }
    setLoginError("");
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (value.trim() !== "") {
      setPasswordError("");
    }
    setLoginError("");
  };

  const validateForm = (): boolean => {
    let isValid = true;

    if (email.trim() === "") {
      setEmailError("Vui lòng nhập email.");
      isValid = false;
    } else {
      setEmailError("");
    }

    if (password.trim() === "") {
      setPasswordError("Vui lòng nhập mật khẩu.");
      isValid = false;
    } else {
      setPasswordError("");
    }

    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    if (isLoading) return;

    setIsLoading(true);
    setLoginError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setLoginError("Tài khoản hoặc mật khẩu không chính xác.");
        setIsLoading(false);
        return;
      }

      // Login successful
      onLogin({ token: data.token, user: data.user });
    } catch (err) {
      setLoginError("Không thể kết nối đến máy chủ. Vui lòng thử lại.");
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}>
      {/* Left Side */}
      <div
        className="flex-1 flex flex-col justify-center items-center p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(145deg, #831843 0%, #BE185D 45%, #EC4899 80%, #F9A8D4 100%)" }}
      >
        {/* Soft background orbs */}
        <div style={{
          position: "absolute", top: "-80px", right: "-80px",
          width: 320, height: 320, borderRadius: "50%",
          background: "rgba(255,255,255,0.08)",
        }} />
        <div style={{
          position: "absolute", top: "40%", left: "-60px",
          width: 200, height: 200, borderRadius: "50%",
          background: "rgba(255,255,255,0.06)",
        }} />
        <div style={{
          position: "absolute", bottom: "15%", right: "10%",
          width: 150, height: 150, borderRadius: "50%",
          background: "rgba(255,255,255,0.05)",
        }} />

        {/* Tulip decorations */}
        <svg
          style={{ position: "absolute", bottom: 0, left: 0, width: "100%", pointerEvents: "none" }}
          viewBox="0 0 600 180"
          preserveAspectRatio="xMidYMax meet"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Tulip 1 */}
          <g transform="translate(40, 0)">
            <rect x="28" y="100" width="4" height="70" rx="2" fill="rgba(255,255,255,0.25)" />
            <ellipse cx="22" cy="110" rx="8" ry="18" fill="rgba(255,255,255,0.18)" transform="rotate(-15 22 110)" />
            <ellipse cx="36" cy="108" rx="8" ry="18" fill="rgba(255,255,255,0.18)" transform="rotate(15 36 108)" />
            <ellipse cx="30" cy="95" rx="12" ry="22" fill="rgba(255,255,255,0.28)" />
          </g>
          {/* Tulip 2 */}
          <g transform="translate(110, 10)">
            <rect x="28" y="95" width="4" height="75" rx="2" fill="rgba(255,255,255,0.22)" />
            <ellipse cx="22" cy="105" rx="7" ry="16" fill="rgba(255,255,255,0.15)" transform="rotate(-12 22 105)" />
            <ellipse cx="36" cy="103" rx="7" ry="16" fill="rgba(255,255,255,0.15)" transform="rotate(12 36 103)" />
            <ellipse cx="30" cy="90" rx="11" ry="20" fill="rgba(255,255,255,0.25)" />
          </g>
          {/* Tulip 3 */}
          <g transform="translate(180, -10)">
            <rect x="28" y="110" width="4" height="65" rx="2" fill="rgba(255,255,255,0.2)" />
            <ellipse cx="21" cy="118" rx="9" ry="20" fill="rgba(255,255,255,0.16)" transform="rotate(-18 21 118)" />
            <ellipse cx="38" cy="116" rx="9" ry="20" fill="rgba(255,255,255,0.16)" transform="rotate(18 38 116)" />
            <ellipse cx="30" cy="100" rx="13" ry="24" fill="rgba(255,255,255,0.27)" />
          </g>
          {/* Tulip 4 - small */}
          <g transform="translate(255, 5)">
            <rect x="24" y="105" width="3" height="68" rx="1.5" fill="rgba(255,255,255,0.18)" />
            <ellipse cx="19" cy="113" rx="6" ry="14" fill="rgba(255,255,255,0.12)" transform="rotate(-10 19 113)" />
            <ellipse cx="31" cy="111" rx="6" ry="14" fill="rgba(255,255,255,0.12)" transform="rotate(10 31 111)" />
            <ellipse cx="25" cy="98" rx="9" ry="18" fill="rgba(255,255,255,0.2)" />
          </g>
          {/* Tulip 5 */}
          <g transform="translate(320, -5)">
            <rect x="28" y="100" width="4" height="75" rx="2" fill="rgba(255,255,255,0.22)" />
            <ellipse cx="22" cy="108" rx="8" ry="18" fill="rgba(255,255,255,0.16)" transform="rotate(-14 22 108)" />
            <ellipse cx="36" cy="106" rx="8" ry="18" fill="rgba(255,255,255,0.16)" transform="rotate(14 36 106)" />
            <ellipse cx="30" cy="92" rx="12" ry="22" fill="rgba(255,255,255,0.26)" />
          </g>
          {/* Tulip 6 */}
          <g transform="translate(395, 0)">
            <rect x="28" y="98" width="4" height="78" rx="2" fill="rgba(255,255,255,0.2)" />
            <ellipse cx="21" cy="107" rx="7" ry="17" fill="rgba(255,255,255,0.14)" transform="rotate(-16 21 107)" />
            <ellipse cx="37" cy="105" rx="7" ry="17" fill="rgba(255,255,255,0.14)" transform="rotate(16 37 105)" />
            <ellipse cx="29" cy="91" rx="11" ry="21" fill="rgba(255,255,255,0.23)" />
          </g>
          {/* Tulip 7 */}
          <g transform="translate(462, 8)">
            <rect x="28" y="103" width="3" height="70" rx="1.5" fill="rgba(255,255,255,0.18)" />
            <ellipse cx="22" cy="111" rx="7" ry="15" fill="rgba(255,255,255,0.13)" transform="rotate(-10 22 111)" />
            <ellipse cx="35" cy="109" rx="7" ry="15" fill="rgba(255,255,255,0.13)" transform="rotate(10 35 109)" />
            <ellipse cx="28" cy="96" rx="10" ry="19" fill="rgba(255,255,255,0.21)" />
          </g>
          {/* Tulip 8 */}
          <g transform="translate(530, -8)">
            <rect x="28" y="108" width="4" height="68" rx="2" fill="rgba(255,255,255,0.2)" />
            <ellipse cx="22" cy="116" rx="8" ry="19" fill="rgba(255,255,255,0.16)" transform="rotate(-13 22 116)" />
            <ellipse cx="36" cy="114" rx="8" ry="19" fill="rgba(255,255,255,0.16)" transform="rotate(13 36 114)" />
            <ellipse cx="30" cy="100" rx="12" ry="23" fill="rgba(255,255,255,0.26)" />
          </g>
          {/* Ground line */}
          <rect x="0" y="168" width="600" height="12" rx="0" fill="rgba(255,255,255,0.08)" />
        </svg>

        {/* Logo */}
        <div className="flex items-center gap-3 mb-10 relative z-10">
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: "rgba(255,255,255,0.22)", backdropFilter: "blur(8px)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Zap size={24} style={{ color: "white" }} />
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 700, fontSize: "20px" }}>Ba Na SmartLink</div>
            <div style={{ color: "rgba(255,255,255,0.75)", fontSize: "13px" }}>AI Digital Workspace</div>
          </div>
        </div>

        {/* Greeting */}
        <div className="text-center max-w-md mb-8 relative z-10">
          <h1 style={{ color: "white", fontWeight: 700, fontSize: "32px", marginBottom: 8 }}>Xin chào!</h1>
          <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "16px", lineHeight: 1.6, marginBottom: 6 }}>
            Chào mừng đến với nền tảng quản lý số của Xã Bà Nà
          </p>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>{dateStr}</p>
        </div>

        {/* Weather Card */}
        <div
          className="rounded-2xl p-6 w-full max-w-md mb-5 relative z-10"
          style={{
            background: "rgba(255,255,255,0.14)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(255,255,255,0.25)",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <CloudRain size={18} style={{ color: "white" }} />
            <span style={{ color: "white", fontWeight: 600, fontSize: "14px" }}>Thông tin thời tiết</span>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sun size={38} style={{ color: "#FDE68A" }} />
                <div>
                  <div style={{ color: "white", fontWeight: 700, fontSize: "36px" }}>28°C</div>
                  <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "13px" }}>Trời nắng, ít mây</div>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "12px" }}>Xã Bà Nà</div>
                <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px" }}>Đà Nẵng</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: Droplets, label: "Độ ẩm", value: "65%" },
                { icon: Wind, label: "Gió", value: "12 km/h" },
                { icon: CloudRain, label: "Mưa", value: "20%" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} style={{
                  background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 10px", textAlign: "center",
                }}>
                  <Icon size={16} style={{ color: "rgba(255,255,255,0.8)", margin: "0 auto 4px" }} />
                  <div style={{ color: "white", fontWeight: 600, fontSize: "13px" }}>{value}</div>
                  <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "11px" }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
              Dự báo 3 ngày tới
            </div>
            {[
              { day: "Thứ Tư", icon: Sun, high: "30°", low: "24°", desc: "Nắng" },
              { day: "Thứ Năm", icon: CloudDrizzle, high: "29°", low: "23°", desc: "Mưa nhẹ" },
              { day: "Thứ Sáu", icon: Cloud, high: "28°", low: "22°", desc: "Nhiều mây" },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.day} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "8px 10px", borderRadius: 8, background: "rgba(255,255,255,0.08)", marginBottom: 4,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon size={16} style={{ color: "rgba(255,255,255,0.8)" }} />
                    <span style={{ color: "white", fontSize: "13px", fontWeight: 500 }}>{f.day}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "12px" }}>{f.desc}</span>
                    <span style={{ color: "white", fontSize: "13px", fontWeight: 600 }}>{f.high}</span>
                    <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>/{f.low}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Agricultural Alert */}
        <div style={{
          borderRadius: 12, padding: "12px 16px", width: "100%", maxWidth: 440,
          background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)",
          display: "flex", alignItems: "flex-start", gap: 12, position: "relative", zIndex: 10,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <Thermometer size={16} style={{ color: "rgba(255,255,255,0.9)" }} />
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 600, fontSize: "13px", marginBottom: 3 }}>Khuyến cáo vụ mùa</div>
            <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "12px", lineHeight: 1.6 }}>
              Thời tiết thuận lợi cho việc chăm sóc cây trồng. Khuyến nghị tưới nước buổi sáng sớm hoặc chiều mát.
            </div>
          </div>
        </div>

        <div style={{
          position: "absolute", bottom: 20, left: 0, right: 0, textAlign: "center",
          color: "rgba(255,255,255,0.45)", fontSize: "11px", zIndex: 10,
        }}>
          Powered by Ba Na SmartLink v2.4.1 • © 2026 UBND Xã Bà Nà
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-[480px] flex flex-col justify-center px-12 py-8" style={{ background: "#F7F9FC" }}>
        <div className="max-w-sm mx-auto w-full">
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ color: "#111827", fontWeight: 700, fontSize: "24px", marginBottom: 6 }}>
              Đăng nhập
            </h2>
            <p style={{ color: "#6B7280", fontSize: "14px" }}>
              Nhập thông tin tài khoản để tiếp tục.
            </p>
          </div>

          {/* Login Error */}
          {loginError && (
            <div style={{
              marginBottom: 16, padding: "12px 14px", borderRadius: 12,
              background: "#FEF2F2", border: "1px solid #FECACA",
              color: "#DC2626", fontSize: "13px", fontWeight: 500,
            }}>
              {loginError}
            </div>
          )}

          {/* Form */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Email Field */}
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: 6 }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập email của bạn"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none bg-white"
                style={{
                  border: emailError ? "1.5px solid #DC2626" : "1.5px solid #E5E7EB",
                  color: "#374151",
                }}
                onFocus={(e) => {
                  if (!emailError) (e.target as HTMLInputElement).style.border = `1.5px solid ${BRAND_COLOR}`;
                }}
                onBlur={(e) => {
                  if (!emailError) (e.target as HTMLInputElement).style.border = "1.5px solid #E5E7EB";
                }}
                disabled={isLoading}
              />
              {emailError && (
                <p style={{ color: "#DC2626", fontSize: "12px", marginTop: 4, fontWeight: 500 }}>
                  {emailError}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: 6 }}>
                Mật khẩu
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 pr-12 rounded-xl text-sm outline-none bg-white"
                  style={{
                    border: passwordError ? "1.5px solid #DC2626" : "1.5px solid #E5E7EB",
                    color: "#374151",
                  }}
                  onFocus={(e) => {
                    if (!passwordError) (e.target as HTMLInputElement).style.border = `1.5px solid ${BRAND_COLOR}`;
                  }}
                  onBlur={(e) => {
                    if (!passwordError) (e.target as HTMLInputElement).style.border = "1.5px solid #E5E7EB";
                  }}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer" }}
                >
                  {showPassword
                    ? <EyeOff size={17} style={{ color: "#9CA3AF" }} />
                    : <Eye size={17} style={{ color: "#9CA3AF" }} />
                  }
                </button>
              </div>
              {passwordError && (
                <p style={{ color: "#DC2626", fontSize: "12px", marginTop: 4, fontWeight: 500 }}>
                  {passwordError}
                </p>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: "13px", color: "#374151" }}>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  style={{ accentColor: BRAND_COLOR }}
                />
                Ghi nhớ đăng nhập
              </label>
              <button style={{ color: BRAND_COLOR, fontSize: "13px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                Quên mật khẩu?
              </button>
            </div>

            {/* Login Button */}
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              style={{
                width: "100%", padding: "12px 16px",
                borderRadius: 12, fontWeight: 600, color: "white",
                background: isLoading
                  ? "#9CA3AF"
                  : `linear-gradient(135deg, ${BRAND_COLOR}, ${BRAND_COLOR}cc)`,
                boxShadow: isLoading ? "none" : `0 4px 16px ${BRAND_COLOR}44`,
                border: "none", cursor: isLoading ? "not-allowed" : "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                fontSize: "15px", transition: "all 0.2s",
                opacity: isLoading ? 0.7 : 1,
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 8px 20px ${BRAND_COLOR}55`;
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 4px 16px ${BRAND_COLOR}44`;
                }
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Đang đăng nhập...
                </>
              ) : (
                <>
                  Đăng nhập
                  <ChevronRight size={18} />
                </>
              )}
            </button>
          </div>

          <div style={{ marginTop: 24, textAlign: "center", color: "#9CA3AF", fontSize: "12px" }}>
            Ba Na SmartLink — Nền tảng quản lý số Xã Bà Nà, Đà Nẵng
          </div>

          {/* Feature badges */}
          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 16 }}>
            {[
              { icon: BarChart3, label: "AI Phân tích" },
              { icon: Shield, label: "Bảo mật cao" },
              { icon: Cloud, label: "Đám mây" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 5, color: "#9CA3AF", fontSize: "11px" }}>
                <Icon size={13} />
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
