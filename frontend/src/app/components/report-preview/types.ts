export interface TableDataRow {
  indicator: string;
  value: string;
}

export interface ReportHeaderData {
  issuingAuthority: string; // e.g. UBND XÃ BA NA
  docNumber: string; // e.g. Số: 12/BC-UBND
  nationalTitle: string; // CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
  motto: string; // Độc lập - Tự do - Hạnh phúc
  locationAndDate: string; // Bà Nà, ngày 30 tháng 7 năm 2026
  title: string; // BÁO CÁO
  subtitle: string; // Tình hình nhân khẩu xã Ba Na năm 2026
  recipient: string; // Ủy ban nhân dân huyện Hòa Vang.
}

export interface DemographicFluctuation {
  label: string; // e.g. Số người sinh
  count: string; // e.g. 128 người
}

export interface ReportData {
  header: ReportHeaderData;
  statistics: TableDataRow[];
  demographics: DemographicFluctuation[];
  assessments: string[];
  recommendations: string[];
  signatory: {
    onBehalfOf: string; // TM. ỦY BAN NHÂN DÂN XÃ BA NA
    title: string; // CHỦ TỊCH
    note: string; // (Ký, ghi rõ họ tên và đóng dấu)
  };
}
