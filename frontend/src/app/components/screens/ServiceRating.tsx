import { Star, Send, ThumbsUp, MessageCircle, TrendingUp } from "lucide-react";
import { useState } from "react";

export function ServiceRating() {
  const [ratings, setRatings] = useState({
    overall: 0,
    speed: 0,
    quality: 0,
    attitude: 0,
  });
  const [feedback, setFeedback] = useState("");

  const services = [
    {
      name: "Cấp giấy xác nhận",
      rating: 4.5,
      reviews: 48,
      improvement: "+0.3",
    },
    {
      name: "Đăng ký hộ tịch",
      rating: 4.8,
      reviews: 35,
      improvement: "+0.5",
    },
    {
      name: "Cấp phép xây dựng",
      rating: 4.2,
      reviews: 27,
      improvement: "+0.2",
    },
    {
      name: "Hỗ trợ chính sách",
      rating: 4.6,
      reviews: 52,
      improvement: "+0.4",
    },
  ];

  const handleStarClick = (category: keyof typeof ratings, value: number) => {
    setRatings({ ...ratings, [category]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Cảm ơn bạn đã đánh giá!");
    // Reset form
    setRatings({ overall: 0, speed: 0, quality: 0, attitude: 0 });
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
              size={32}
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
          <Star size={28} style={{ color: "#7C3AED" }} />
          <h1 style={{ color: "#111827", fontWeight: 700, fontSize: "28px" }}>
            Đánh giá dịch vụ hành chính
          </h1>
        </div>
        <p style={{ color: "#6B7280", fontSize: "14px" }}>
          Ý kiến đóng góp của bạn giúp chúng tôi cải thiện chất lượng phục vụ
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
              Đánh giá của bạn
            </h2>

            {/* Overall Rating */}
            <div className="mb-6 pb-6 border-b" style={{ borderColor: "#E5E7EB" }}>
              <label className="block mb-3" style={{ color: "#374151", fontSize: "15px", fontWeight: 500 }}>
                Đánh giá chung
              </label>
              {renderStars("overall", ratings.overall)}
            </div>

            {/* Detailed Ratings */}
            <div className="space-y-5 mb-6 pb-6 border-b" style={{ borderColor: "#E5E7EB" }}>
              <div>
                <label className="block mb-3" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                  Tốc độ giải quyết
                </label>
                {renderStars("speed", ratings.speed)}
              </div>

              <div>
                <label className="block mb-3" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                  Chất lượng dịch vụ
                </label>
                {renderStars("quality", ratings.quality)}
              </div>

              <div>
                <label className="block mb-3" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                  Thái độ phục vụ
                </label>
                {renderStars("attitude", ratings.attitude)}
              </div>
            </div>

            {/* Feedback Text */}
            <div className="mb-6">
              <label className="block mb-3" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                Ý kiến đóng góp
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Chia sẻ trải nghiệm của bạn về dịch vụ hành chính tại xã..."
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

        {/* Service Stats */}
        <div className="space-y-4">
          {/* Overall Stats */}
          <div
            className="rounded-2xl p-6 text-center"
            style={{
              background: "linear-gradient(135deg, #7C3AED 0%, #6B21A8 100%)",
              boxShadow: "0 8px 24px rgba(124, 58, 237, 0.25)",
            }}
          >
            <ThumbsUp size={32} className="text-white mx-auto mb-3 opacity-90" />
            <div className="text-white text-4xl font-bold mb-2">94%</div>
            <div className="text-white opacity-80 text-sm">Hài lòng</div>
            <div className="text-white opacity-60 text-xs mt-1">162 đánh giá</div>
          </div>

          {/* Quick Stats */}
          <div
            className="rounded-xl p-4"
            style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} style={{ color: "#059669" }} />
              <span style={{ color: "#065F46", fontWeight: 600, fontSize: "13px" }}>
                Cải thiện
              </span>
            </div>
            <div style={{ color: "#047857", fontSize: "12px", lineHeight: 1.6 }}>
              Chất lượng dịch vụ đã được cải thiện đáng kể trong tháng qua.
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
              Thời gian phản hồi trung bình: 2 ngày làm việc.
            </div>
          </div>
        </div>
      </div>

      {/* Service Ratings Overview */}
      <div
        className="rounded-2xl p-6"
        style={{ background: "white", border: "1px solid #E5E7EB" }}
      >
        <h2 style={{ color: "#111827", fontWeight: 600, fontSize: "18px", marginBottom: "20px" }}>
          Đánh giá các dịch vụ
        </h2>

        <div className="grid grid-cols-2 gap-4">
          {services.map((service, index) => (
            <div
              key={index}
              className="rounded-xl p-5 transition-all"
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
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div style={{ color: "#111827", fontWeight: 600, fontSize: "15px", marginBottom: "4px" }}>
                    {service.name}
                  </div>
                  <div style={{ color: "#6B7280", fontSize: "12px" }}>
                    {service.reviews} đánh giá
                  </div>
                </div>
                <div
                  className="px-2 py-1 rounded-lg flex items-center gap-1"
                  style={{ background: "#ECFDF5" }}
                >
                  <TrendingUp size={12} style={{ color: "#059669" }} />
                  <span style={{ color: "#059669", fontSize: "11px", fontWeight: 600 }}>
                    {service.improvement}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={16}
                      fill={star <= Math.floor(service.rating) ? "#FBBF24" : "none"}
                      style={{ color: star <= Math.floor(service.rating) ? "#FBBF24" : "#D1D5DB" }}
                    />
                  ))}
                </div>
                <span style={{ color: "#111827", fontWeight: 600, fontSize: "18px" }}>
                  {service.rating.toFixed(1)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
