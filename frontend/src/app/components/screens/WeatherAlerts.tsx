import { CloudRain, Wind, Droplets, Sun, CloudDrizzle, Cloud, AlertTriangle, Thermometer, Calendar, MapPin } from "lucide-react";

export function WeatherAlerts() {
  const currentWeather = {
    temp: 28,
    condition: "Trời nắng, ít mây",
    humidity: 65,
    wind: 12,
    rain: 20,
  };

  const alerts = [
    {
      id: 1,
      type: "warning",
      title: "Cảnh báo mưa lớn",
      desc: "Dự báo có mưa vừa đến mưa to trong 2-3 ngày tới. Người dân cần chuẩn bị phương án thoát nước cho ruộng lúa.",
      time: "2 giờ trước",
      priority: "high",
    },
    {
      id: 2,
      type: "info",
      title: "Khuyến cáo vụ mùa",
      desc: "Thời tiết thuận lợi cho việc chăm sóc cây trồng. Khuyến nghị tưới nước buổi sáng sớm hoặc chiều mát.",
      time: "5 giờ trước",
      priority: "medium",
    },
    {
      id: 3,
      type: "success",
      title: "Cập nhật thời tiết",
      desc: "Thời tiết tốt cho các hoạt động nông nghiệp trong tuần này. Nhiệt độ ổn định, ít mưa.",
      time: "1 ngày trước",
      priority: "low",
    },
  ];

  const forecast = [
    { day: "Thứ Hai", date: "10/07", icon: Sun, high: 30, low: 24, desc: "Nắng", rain: 10 },
    { day: "Thứ Ba", date: "11/07", icon: CloudDrizzle, high: 29, low: 23, desc: "Mưa nhẹ", rain: 60 },
    { day: "Thứ Tư", date: "12/07", icon: CloudRain, high: 27, low: 22, desc: "Mưa vừa", rain: 80 },
    { day: "Thứ Năm", date: "13/07", icon: Cloud, high: 28, low: 22, desc: "Nhiều mây", rain: 40 },
    { day: "Thứ Sáu", date: "14/07", icon: Sun, high: 30, low: 24, desc: "Nắng", rain: 20 },
    { day: "Thứ Bảy", date: "15/07", icon: Sun, high: 31, low: 25, desc: "Nắng nóng", rain: 10 },
    { day: "Chủ Nhật", date: "16/07", icon: CloudDrizzle, high: 29, low: 23, desc: "Mưa rải rác", rain: 50 },
  ];

  const agriculturalTips = [
    {
      title: "Canh tác lúa",
      desc: "Thời điểm thuận lợi để bón phân. Tránh tưới nước vào giữa trưa.",
      icon: "🌾",
    },
    {
      title: "Chăn nuôi",
      desc: "Chuẩn bị chuồng trại tránh mưa lũ. Theo dõi sức khỏe gia súc.",
      icon: "🐄",
    },
    {
      title: "Rau màu",
      desc: "Chú ý thoát nước cho luống rau. Phun thuốc trừ sâu vào buổi chiều.",
      icon: "🥬",
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <CloudRain size={28} style={{ color: "#7C3AED" }} />
          <h1 style={{ color: "#111827", fontWeight: 700, fontSize: "28px" }}>
            Thông tin thời tiết & Khí tượng
          </h1>
        </div>
        <div className="flex items-center gap-2" style={{ color: "#6B7280", fontSize: "14px" }}>
          <MapPin size={16} />
          <span>Xã Ba Na, Huyện Hoà Vang, Thành phố Đà Nẵng</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        {/* Current Weather */}
        <div
          className="col-span-2 rounded-2xl p-6"
          style={{
            background: "linear-gradient(135deg, #7C3AED 0%, #6B21A8 100%)",
            boxShadow: "0 8px 24px rgba(124, 58, 237, 0.25)",
          }}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="text-white opacity-80 text-sm mb-1">Thời tiết hiện tại</div>
              <div className="flex items-center gap-3">
                <Sun size={48} className="text-yellow-300" />
                <div className="text-white font-bold text-5xl">{currentWeather.temp}°C</div>
              </div>
              <div className="text-white opacity-90 text-base mt-2">{currentWeather.condition}</div>
            </div>
            <div className="text-right">
              <div className="text-white opacity-70 text-xs mb-1">Cập nhật lúc</div>
              <div className="text-white text-sm font-medium">14:30, 09/07/2026</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div
              className="rounded-xl p-4 text-center"
              style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)" }}
            >
              <Droplets size={24} className="text-white mx-auto mb-2 opacity-80" />
              <div className="text-white font-semibold text-lg">{currentWeather.humidity}%</div>
              <div className="text-white opacity-70 text-xs mt-1">Độ ẩm</div>
            </div>
            <div
              className="rounded-xl p-4 text-center"
              style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)" }}
            >
              <Wind size={24} className="text-white mx-auto mb-2 opacity-80" />
              <div className="text-white font-semibold text-lg">{currentWeather.wind} km/h</div>
              <div className="text-white opacity-70 text-xs mt-1">Gió</div>
            </div>
            <div
              className="rounded-xl p-4 text-center"
              style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)" }}
            >
              <CloudRain size={24} className="text-white mx-auto mb-2 opacity-80" />
              <div className="text-white font-semibold text-lg">{currentWeather.rain}%</div>
              <div className="text-white opacity-70 text-xs mt-1">Mưa</div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="space-y-3">
          {alerts.slice(0, 2).map((alert) => {
            const bgColor = alert.priority === "high" ? "#FEF2F2" : "#F0F9FF";
            const borderColor = alert.priority === "high" ? "#FCA5A5" : "#93C5FD";
            const textColor = alert.priority === "high" ? "#991B1B" : "#1E40AF";

            return (
              <div
                key={alert.id}
                className="rounded-xl p-4"
                style={{ background: bgColor, border: `1px solid ${borderColor}` }}
              >
                <div className="flex items-start gap-2 mb-2">
                  <AlertTriangle size={16} style={{ color: textColor, flexShrink: 0, marginTop: "2px" }} />
                  <div style={{ color: textColor, fontWeight: 600, fontSize: "13px" }}>
                    {alert.title}
                  </div>
                </div>
                <div style={{ color: "#6B7280", fontSize: "12px", lineHeight: 1.5, marginBottom: "8px" }}>
                  {alert.desc}
                </div>
                <div style={{ color: "#9CA3AF", fontSize: "11px" }}>{alert.time}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 7-Day Forecast */}
      <div
        className="rounded-2xl p-6 mb-6"
        style={{ background: "white", border: "1px solid #E5E7EB" }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={20} style={{ color: "#7C3AED" }} />
          <h2 style={{ color: "#111827", fontWeight: 600, fontSize: "18px" }}>
            Dự báo 7 ngày tới
          </h2>
        </div>

        <div className="grid grid-cols-7 gap-3">
          {forecast.map((day) => {
            const Icon = day.icon;
            return (
              <div
                key={day.day}
                className="rounded-xl p-4 text-center transition-all cursor-pointer"
                style={{ background: "#F9FAFB", border: "1px solid #E5E7EB" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = "#F5F3FF";
                  (e.currentTarget as HTMLDivElement).style.borderColor = "#7C3AED";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = "#F9FAFB";
                  (e.currentTarget as HTMLDivElement).style.borderColor = "#E5E7EB";
                }}
              >
                <div style={{ color: "#6B7280", fontSize: "12px", fontWeight: 500, marginBottom: "4px" }}>
                  {day.day}
                </div>
                <div style={{ color: "#9CA3AF", fontSize: "11px", marginBottom: "8px" }}>
                  {day.date}
                </div>
                <Icon size={32} className="mx-auto mb-2" style={{ color: "#7C3AED" }} />
                <div style={{ color: "#111827", fontWeight: 600, fontSize: "16px", marginBottom: "4px" }}>
                  {day.high}°
                </div>
                <div style={{ color: "#9CA3AF", fontSize: "12px", marginBottom: "8px" }}>
                  {day.low}°
                </div>
                <div style={{ color: "#6B7280", fontSize: "11px", marginBottom: "6px" }}>
                  {day.desc}
                </div>
                <div className="flex items-center justify-center gap-1">
                  <Droplets size={12} style={{ color: "#3B82F6" }} />
                  <span style={{ color: "#3B82F6", fontSize: "11px", fontWeight: 500 }}>
                    {day.rain}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Agricultural Tips */}
      <div
        className="rounded-2xl p-6"
        style={{ background: "white", border: "1px solid #E5E7EB" }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Thermometer size={20} style={{ color: "#059669" }} />
          <h2 style={{ color: "#111827", fontWeight: 600, fontSize: "18px" }}>
            Khuyến cáo nông nghiệp
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {agriculturalTips.map((tip, index) => (
            <div
              key={index}
              className="rounded-xl p-5"
              style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}
            >
              <div className="text-3xl mb-3">{tip.icon}</div>
              <div style={{ color: "#065F46", fontWeight: 600, fontSize: "15px", marginBottom: "6px" }}>
                {tip.title}
              </div>
              <div style={{ color: "#047857", fontSize: "13px", lineHeight: 1.6 }}>
                {tip.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
