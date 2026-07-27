/**
 * Rule Engine - Trái tim của AI Validation
 * Kiểm tra dữ liệu báo cáo dựa trên 10 rule và Cross Report Validation.
 * Nguồn dữ liệu: form_data.json (mảng FieldValue[])
 */

/**
 * Lấy giá trị số từ một field theo tên.
 */
function getNumericValue(formData, fieldName) {
  const field = formData.find(f => f.name === fieldName);
  if (!field || !field.value || field.value.toString().trim() === '') return null;
  const num = Number(field.value.toString().replace(/,/g, ''));
  return isNaN(num) ? null : num;
}

/**
 * Kiểm tra 1 báo cáo với 10 rules.
 * @param {Array} formData - Mảng FieldValue[] từ form_data.json
 * @param {Array|null} previousFormData - Dữ liệu kỳ trước (để so sánh)
 * @returns {{ errors: Array, warnings: Array, ruleResults: Array }}
 */
function validateReport(formData, previousFormData = null) {
  const errors = [];
  const warnings = [];
  const ruleResults = [];

  if (!formData || !Array.isArray(formData) || formData.length === 0) {
    errors.push({ rule: 0, field: 'formData', message: 'Dữ liệu báo cáo trống hoặc không hợp lệ.' });
    return { errors, warnings, ruleResults: [{ label: 'Dữ liệu hợp lệ', status: 'fail' }] };
  }

  // ========================
  // Rule 1: Nam + Nữ = Tổng dân số
  // ========================
  const tongDanSo = getNumericValue(formData, 'Tổng dân số');
  const nam = getNumericValue(formData, 'Nam');
  const nu = getNumericValue(formData, 'Nữ');

  if (tongDanSo !== null && nam !== null && nu !== null) {
    if (nam + nu !== tongDanSo) {
      errors.push({
        rule: 1,
        field: 'Tổng dân số',
        message: `Nam (${nam}) + Nữ (${nu}) = ${nam + nu} ≠ Tổng dân số (${tongDanSo}). Sai lệch ${Math.abs(tongDanSo - (nam + nu))} người.`
      });
      ruleResults.push({ label: 'Nam + Nữ = Tổng dân số', status: 'fail' });
    } else {
      ruleResults.push({ label: 'Nam + Nữ = Tổng dân số', status: 'pass' });
    }
  } else {
    ruleResults.push({ label: 'Nam + Nữ = Tổng dân số', status: 'pass' });
  }

  // ========================
  // Rule 2: Hộ nghèo <= Tổng hộ (Tổng dân số)
  // ========================
  const hoNgheo = getNumericValue(formData, 'Hộ nghèo');
  if (hoNgheo !== null && tongDanSo !== null) {
    if (hoNgheo > tongDanSo) {
      errors.push({
        rule: 2,
        field: 'Hộ nghèo',
        message: `Hộ nghèo (${hoNgheo}) > Tổng dân số (${tongDanSo}). Không hợp lệ.`
      });
      ruleResults.push({ label: 'Hộ nghèo ≤ Tổng dân số', status: 'fail' });
    } else {
      ruleResults.push({ label: 'Hộ nghèo ≤ Tổng dân số', status: 'pass' });
    }
  } else {
    ruleResults.push({ label: 'Hộ nghèo ≤ Tổng dân số', status: 'pass' });
  }

  // ========================
  // Rule 3: Không có giá trị âm
  // ========================
  let hasNegative = false;
  for (const field of formData) {
    if (field.value && field.value.toString().trim() !== '') {
      const num = Number(field.value.toString().replace(/,/g, ''));
      if (!isNaN(num) && num < 0) {
        errors.push({
          rule: 3,
          field: field.name,
          message: `Trường "${field.name}" có giá trị âm (${num}). Không hợp lệ.`
        });
        hasNegative = true;
      }
    }
  }
  ruleResults.push({ label: 'Không có giá trị âm', status: hasNegative ? 'fail' : 'pass' });

  // ========================
  // Rule 4: Trường bắt buộc không được Null
  // ========================
  let hasMissingRequired = false;
  for (const field of formData) {
    if (field.required && (!field.value || field.value.toString().trim() === '')) {
      warnings.push({
        rule: 4,
        field: field.name,
        message: `Trường bắt buộc "${field.name}" bị bỏ trống.`
      });
      hasMissingRequired = true;
    }
  }
  ruleResults.push({ label: 'Đầy đủ trường bắt buộc', status: hasMissingRequired ? 'warning' : 'pass' });

  // ========================
  // Rule 5: Kiểm tra đúng kiểu dữ liệu (Number)
  // ========================
  let hasTypeError = false;
  for (const field of formData) {
    if (field.value && field.value.toString().trim() !== '' && field.unit) {
      const num = Number(field.value.toString().replace(/,/g, ''));
      if (isNaN(num)) {
        errors.push({
          rule: 5,
          field: field.name,
          message: `Trường "${field.name}" phải là số nhưng giá trị hiện tại là "${field.value}".`
        });
        hasTypeError = true;
      }
    }
  }
  ruleResults.push({ label: 'Định dạng dữ liệu đúng', status: hasTypeError ? 'fail' : 'pass' });

  // ========================
  // Rules 6-9: So sánh với kỳ trước
  // ========================
  let hasHistoryWarning = false;
  let hasHistoryError = false;
  if (previousFormData && Array.isArray(previousFormData)) {
    for (const field of formData) {
      if (!field.value || field.value.toString().trim() === '') continue;
      const currentVal = Number(field.value.toString().replace(/,/g, ''));
      if (isNaN(currentVal)) continue;

      const prevField = previousFormData.find(f => f.name === field.name);
      if (!prevField || !prevField.value || prevField.value.toString().trim() === '') continue;
      const prevVal = Number(prevField.value.toString().replace(/,/g, ''));
      if (isNaN(prevVal) || prevVal === 0) continue;

      const changePercent = ((currentVal - prevVal) / prevVal) * 100;

      if (changePercent > 80) {
        // Rule 8
        errors.push({
          rule: 8,
          field: field.name,
          message: `"${field.name}" tăng ${changePercent.toFixed(0)}% so với kỳ trước (từ ${prevVal} lên ${currentVal}). Bất thường nghiêm trọng.`
        });
        hasHistoryError = true;
      } else if (changePercent > 30) {
        // Rule 6
        warnings.push({
          rule: 6,
          field: field.name,
          message: `"${field.name}" tăng ${changePercent.toFixed(0)}% so với kỳ trước (từ ${prevVal} lên ${currentVal}).`
        });
        hasHistoryWarning = true;
      } else if (changePercent < -80) {
        // Rule 9
        errors.push({
          rule: 9,
          field: field.name,
          message: `"${field.name}" giảm ${Math.abs(changePercent).toFixed(0)}% so với kỳ trước (từ ${prevVal} xuống ${currentVal}). Bất thường nghiêm trọng.`
        });
        hasHistoryError = true;
      } else if (changePercent < -30) {
        // Rule 7
        warnings.push({
          rule: 7,
          field: field.name,
          message: `"${field.name}" giảm ${Math.abs(changePercent).toFixed(0)}% so với kỳ trước (từ ${prevVal} xuống ${currentVal}).`
        });
        hasHistoryWarning = true;
      }
    }
  }
  const historyStatus = hasHistoryError ? 'fail' : hasHistoryWarning ? 'warning' : 'pass';
  ruleResults.push({ label: 'So sánh với dữ liệu lịch sử', status: historyStatus });

  // ========================
  // Rule 10: Giá trị vượt ngưỡng cấu hình
  // ========================
  const thresholds = {
    'Tổng dân số': 50000,
    'Hộ nghèo': 5000,
    'Trẻ em dưới 6 tuổi': 10000,
    'Người cao tuổi (trên 60)': 15000,
  };
  let hasThresholdWarning = false;
  for (const field of formData) {
    if (thresholds[field.name] && field.value) {
      const val = Number(field.value.toString().replace(/,/g, ''));
      if (!isNaN(val) && val > thresholds[field.name]) {
        warnings.push({
          rule: 10,
          field: field.name,
          message: `"${field.name}" có giá trị ${val} vượt ngưỡng cấu hình (${thresholds[field.name]}).`
        });
        hasThresholdWarning = true;
      }
    }
  }
  ruleResults.push({ label: 'Giá trị trong ngưỡng cho phép', status: hasThresholdWarning ? 'warning' : 'pass' });

  return { errors, warnings, ruleResults };
}

/**
 * Cross Report Validation - So sánh giữa các thôn.
 * @param {Array} reportsData - Mảng [{ hamletName, formData }]
 * @returns {Array} Các cảnh báo bất thường giữa các thôn
 */
function crossValidate(reportsData) {
  const crossWarnings = [];
  if (!reportsData || reportsData.length < 2) return crossWarnings;

  const fieldsToCompare = ['Tổng dân số', 'Hộ nghèo', 'Trẻ em dưới 6 tuổi'];

  for (const fieldName of fieldsToCompare) {
    const values = [];
    for (const report of reportsData) {
      const val = getNumericValue(report.formData, fieldName);
      if (val !== null) {
        values.push({ hamletName: report.hamletName, value: val });
      }
    }

    if (values.length < 2) continue;

    // Tính mean và stddev
    const mean = values.reduce((sum, v) => sum + v.value, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v.value - mean, 2), 0) / values.length;
    const stddev = Math.sqrt(variance);

    if (stddev === 0) continue;

    for (const v of values) {
      if (Math.abs(v.value - mean) > 2 * stddev) {
        const direction = v.value > mean ? 'cao' : 'thấp';
        crossWarnings.push({
          hamletName: v.hamletName,
          field: fieldName,
          message: `"${fieldName}" của ${v.hamletName} (${v.value}) ${direction} bất thường so với trung bình các thôn (${mean.toFixed(0)}).`
        });
      }
    }
  }

  return crossWarnings;
}

module.exports = {
  validateReport,
  crossValidate
};
