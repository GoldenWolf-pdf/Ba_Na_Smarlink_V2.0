import { ReportData } from "./types";

export const defaultMockReportData: ReportData = {
  header: {
    issuingAuthority: "UBND XÃ BA NA",
    docNumber: "Số: 12/BC-UBND",
    nationalTitle: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
    motto: "Độc lập - Tự do - Hạnh phúc",
    locationAndDate: "Bà Nà, ngày 30 tháng 7 năm 2026",
    title: "BÁO CÁO",
    subtitle: "Tình hình nhân khẩu xã Ba Na năm 2026",
    recipient: "Ủy ban nhân dân huyện Hòa Vang."
  },
  statistics: [
    { indicator: "Tổng số hộ dân", value: "2.486 hộ" },
    { indicator: "Tổng số nhân khẩu", value: "9.842 người" },
    { indicator: "Nam", value: "4.913 người" },
    { indicator: "Nữ", value: "4.929 người" },
    { indicator: "Dưới 15 tuổi", value: "1.865 người" },
    { indicator: "Từ 15 đến 60 tuổi", value: "6.382 người" },
    { indicator: "Trên 60 tuổi", value: "1.595 người" },
    { indicator: "Lao động nông nghiệp", value: "3.215 người" },
    { indicator: "Lao động phi nông nghiệp", value: "2.814 người" },
    { indicator: "Lao động chưa có việc làm", value: "353 người" }
  ],
  demographics: [
    { label: "Số người sinh", count: "128 người" },
    { label: "Số người chết", count: "46 người" },
    { label: "Số người chuyển đến", count: "212 người" },
    { label: "Số người chuyển đi", count: "173 người" }
  ],
  assessments: [
    "Quy mô dân số ổn định, tăng nhẹ khoảng 1,8% so với năm trước.",
    "Lực lượng lao động trong độ tuổi chiếm tỷ lệ cao, đáp ứng nhu cầu phát triển kinh tế địa phương.",
    "Tỷ lệ chuyển đến tăng do mở rộng hoạt động dịch vụ, du lịch và thương mại."
  ],
  recommendations: [
    "Tiếp tục cập nhật, số hóa dữ liệu dân cư.",
    "Tăng cường phối hợp giữa các thôn trong việc rà soát biến động nhân khẩu.",
    "Đề nghị UBND huyện hỗ trợ kinh phí nâng cấp hạ tầng số phục vụ quản lý dân cư."
  ],
  signatory: {
    onBehalfOf: "TM. ỦY BAN NHÂN DÂN XÃ BA NA",
    title: "CHỦ TỊCH",
    note: "(Ký, ghi rõ họ tên và đóng dấu)"
  }
};
