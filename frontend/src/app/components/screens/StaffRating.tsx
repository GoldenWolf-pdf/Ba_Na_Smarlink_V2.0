import { Star, Send, User, Users, Award, TrendingUp, MessageCircle } from "lucide-react";
import { useState } from "react";

export function StaffRating() {
  const [selectedStaff, setSelectedStaff] = useState("");
  const [ratings, setRatings] = useState({
    professional: 0,
    helpful: 0,
    friendly: 0,
    knowledgeable: 0,
  });
  const [feedback, setFeedback] = useState("");

  const staff = [
    {
      id: "1",
      name: "Nguyễn Văn A",
      position: "Chuyên viên văn phòng",
      department: "Văn phòng UBND",
      rating: 4.8,
      reviews: 45,
      avatar: "NVA",
    },
    {
      id: "2",
      name: "Trần Thị B",
      position: "Chuyên viên địa chính",
      department: "Phòng Tài nguyên",
      rating: 4.6,
      reviews: 38,
      avatar: "TTB",
    },
    {
      id: "3",
      name: "Lê Văn C",
      position: "Chuyên viên hộ tịch",
      department: "Phòng Tư pháp",
      rating: 4.9,
      reviews: 52,
      avatar: "LVC",
    },
    {
      id: "4",
      name: "Phạm Thị D",
      position: "Chuyên viên xã hội",
      department: "Phòng Lao động",
      rating: 4.7,
      reviews: 41,
      avatar: "PTD",
    },
  ];

  const topPerformers = [
    {
      name: "Lê Văn C",
      position: "Chuyên viên hộ tịch",
      rating: 4.9,
      avatar: "LVC",
      badge: "🏆",
    },
    {
      name: "Nguyễn Văn A",
      position: "Chuyên viên văn phòng",
      rating: 4.8,
      avatar: "NVA",
      badge: "🥈",
    },
    {
      name: "Phạm Thị D",
      position: "Chuyên viên xã hội",
      rating: 4.7,
      avatar: "PTD",
      badge: "🥉",
    },
  ];

  const handleStarClick = (category: keyof typeof ratings, value: number) => {
    setRatings({ ...ratings, [category]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) {
      alert("Vui lòng chọn cán bộ cần đánh giá!");
      return;
    }
    alert("Cảm ơn bạn đã đánh giá!");
    // Reset form
    setSelectedStaff("");
    setRatings({ professional: 0, helpful: 0, friendly: 0, knowledgeable: 0 });
    setFeedback("");
  };

  const renderStars = (category: keyof typeof ratings, value: number) => {
    return (
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleStarClick(category, star)}
            className="transition-all"
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.1)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
            }}
          >
            <Star
              size={28}
              fill={star <= value ? "#FBBF24" : "none"}
              style={{ color: star <= value ? "#FBBF24" : "#D1D5DB" }}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Users size={28} style={{ color: "#7C3AED" }} />
          <h1 style={{ color: "#111827", fontWeight: 700, fontSize: "28px" }}>
            Đánh giá cán bộ xã
          </h1>
        </div>
        <p style={{ color: "#6B7280", fontSize: "14px" }}>
          Đánh giá của bạn giúp cán bộ xã cải thiện chất lượng phục vụ người dân
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        {/* Rating Form */}
        <div
          className="col-span-2 rounded-2xl p-6"
          style={{ background: "white", border: "1px solid #E5E7EB" }}
        >
          <form onSubmit={handleSubmit}>
            <h2 style={{ color: "#111827", fontWeight: 600, fontSize: "18px", marginBottom: "24px" }}>
              Đánh giá cán bộ
            </h2>

            {/* Staff Selection */}
            <div className="mb-6 pb-6 border-b" style={{ borderColor: "#E5E7EB" }}>
              <label className="block mb-3" style={{ color: "#374151", fontSize: "15px", fontWeight: 500 }}>
                Chọn cán bộ cần đánh giá <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <select
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
                required
              >
                <option value="">Chọn cán bộ...</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} - {s.position}
                  </option>
                ))}
              </select>
            </div>

            {/* Detailed Ratings */}
            <div className="space-y-5 mb-6 pb-6 border-b" style={{ borderColor: "#E5E7EB" }}>
              <div>
                <label className="block mb-3" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                  Tính chuyên nghiệp
                </label>
                {renderStars("professional", ratings.professional)}
              </div>

              <div>
                <label className="block mb-3" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                  Nhiệt tình hỗ trợ
                </label>
                {renderStars("helpful", ratings.helpful)}
              </div>

              <div>
                <label className="block mb-3" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                  Thái độ thân thiện
                </label>
                {renderStars("friendly", ratings.friendly)}
              </div>

              <div>
                <label className="block mb-3" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                  Kiến thức chuyên môn
                </label>
                {renderStars("knowledgeable", ratings.knowledgeable)}
              </div>
            </div>

            {/* Feedback Text */}
            <div className="mb-6">
              <label className="block mb-3" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                Nhận xét chi tiết
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Chia sẻ trải nghiệm của bạn khi làm việc với cán bộ..."
                rows={5}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all"
              style={{ background: "#7C3AED", boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 6px 16px rgba(124, 58, 237, 0.4)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.3)";
              }}
            >
              <Send size={18} />
              Gửi đánh giá
            </button>
          </form>
        </div>

        {/* Top Performers */}
        <div className="space-y-4">
          <div
            className="rounded-2xl p-5"
            style={{
              background: "linear-gradient(135deg, #7C3AED 0%, #6B21A8 100%)",
              boxShadow: "0 8px 24px rgba(124, 58, 237, 0.25)",
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Award size={20} className="text-white" />
              <h3 className="text-white font-semibold text-base">Cán bộ xuất sắc</h3>
            </div>

            <div className="space-y-3">
              {topPerformers.map((performer, index) => (
                <div
                  key={index}
                  className="rounded-xl p-3"
                  style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{performer.badge}</div>
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background: "rgba(255,255,255,0.9)", color: "#7C3AED" }}
                    >
                      {performer.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-medium text-sm truncate">
                        {performer.name}
                      </div>
                      <div className="text-white opacity-70 text-xs truncate">
                        {performer.position}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star size={14} fill="#FBBF24" style={{ color: "#FBBF24" }} />
                      <span className="text-white font-semibold text-sm">
                        {performer.rating}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div
            className="rounded-xl p-4"
            style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} style={{ color: "#059669" }} />
              <span style={{ color: "#065F46", fontWeight: 600, fontSize: "13px" }}>
                Chất lượng
              </span>
            </div>
            <div style={{ color: "#047857", fontSize: "12px", lineHeight: 1.6 }}>
              Mức độ hài lòng với cán bộ xã đạt 92% trong tháng qua.
            </div>
          </div>

          <div
            className="rounded-xl p-4"
            style={{ background: "#FEF3C7", border: "1px solid #FDE68A" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <MessageCircle size={16} style={{ color: "#D97706" }} />
              <span style={{ color: "#92400E", fontWeight: 600, fontSize: "13px" }}>
                Phản hồi
              </span>
            </div>
            <div style={{ color: "#B45309", fontSize: "12px", lineHeight: 1.6 }}>
              176 đánh giá trong tháng này.
            </div>
          </div>
        </div>
      </div>

      {/* Staff List */}
      <div
        className="rounded-2xl p-6"
        style={{ background: "white", border: "1px solid #E5E7EB" }}
      >
        <h2 style={{ color: "#111827", fontWeight: 600, fontSize: "18px", marginBottom: "20px" }}>
          Danh sách cán bộ
        </h2>

        <div className="grid grid-cols-2 gap-4">
          {staff.map((member) => (
            <div
              key={member.id}
              className="rounded-xl p-5 transition-all cursor-pointer"
              style={{ background: "#F9FAFB", border: "1px solid #E5E7EB" }}
              onClick={() => setSelectedStaff(member.id)}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.background = "#F5F3FF";
                (e.currentTarget as HTMLDivElement).style.borderColor = "#7C3AED";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.background = "#F9FAFB";
                (e.currentTarget as HTMLDivElement).style.borderColor = "#E5E7EB";
              }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ background: "#7C3AED", color: "white" }}
                >
                  {member.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div style={{ color: "#111827", fontWeight: 600, fontSize: "15px", marginBottom: "2px" }}>
                    {member.name}
                  </div>
                  <div style={{ color: "#6B7280", fontSize: "13px", marginBottom: "1px" }}>
                    {member.position}
                  </div>
                  <div style={{ color: "#9CA3AF", fontSize: "12px", marginBottom: "8px" }}>
                    {member.department}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          fill={star <= Math.floor(member.rating) ? "#FBBF24" : "none"}
                          style={{ color: star <= Math.floor(member.rating) ? "#FBBF24" : "#D1D5DB" }}
                        />
                      ))}
                    </div>
                    <span style={{ color: "#111827", fontWeight: 600, fontSize: "15px" }}>
                      {member.rating.toFixed(1)}
                    </span>
                    <span style={{ color: "#6B7280", fontSize: "12px" }}>
                      ({member.reviews} đánh giá)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
