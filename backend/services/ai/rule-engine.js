/**
 * Rule Engine - AI Validation Backend
 * Validates data according to deterministic rules.
 */

// Helper: Parse string to number
function parseNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val.toString().replace(/,/g, ''));
  return isNaN(num) ? null : num;
}

// Helper: Validate email
function isEmailValid(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

// Helper: Validate phone (Vietnam format)
function isPhoneValid(phone) {
  const re = /(84|0[3|5|7|8|9])+([0-9]{8})\b/g;
  return re.test(String(phone));
}

// Helper: Parse date
function parseDate(val) {
  if (!val) return null;
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Validate a single report form data array
 * @param {Array} formData - Array of field objects { name, value, required, type, min, max }
 * @param {Array|null} previousFormData - Previous report data for comparison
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

  let hasRequiredError = false;
  let hasTypeError = false;
  let hasValueError = false;
  let hasNegativeError = false;

  const dataMap = {};

  formData.forEach(field => {
    dataMap[field.name] = field.value;
    const value = field.value;
    const valStr = value !== null && value !== undefined ? String(value).trim() : '';

    // 1. Required Check
    if (field.required && valStr === '') {
      errors.push({ rule: 'REQUIRED', field: field.name, message: `Trường bắt buộc "${field.name}" bị bỏ trống.` });
      hasRequiredError = true;
      return; // Skip further checks if empty
    }

    if (valStr !== '') {
      // 2. Data Type Check
      if (field.type === 'integer' || field.type === 'decimal' || field.type === 'number' || field.unit) {
        const num = parseNumber(valStr);
        if (num === null) {
          errors.push({ rule: 'TYPE', field: field.name, message: `Trường "${field.name}" phải là số, giá trị hiện tại: "${value}".` });
          hasTypeError = true;
        } else {
          // Check negative (unless allowed)
          if (num < 0) {
            errors.push({ rule: 'NEGATIVE', field: field.name, message: `Trường "${field.name}" có giá trị âm (${num}).` });
            hasNegativeError = true;
          }
          // Min/Max limits
          if (field.min !== undefined && num < field.min) {
            errors.push({ rule: 'MIN', field: field.name, message: `Trường "${field.name}" (${num}) nhỏ hơn giới hạn cho phép (${field.min}).` });
            hasValueError = true;
          }
          if (field.max !== undefined && num > field.max) {
            errors.push({ rule: 'MAX', field: field.name, message: `Trường "${field.name}" (${num}) lớn hơn giới hạn cho phép (${field.max}).` });
            hasValueError = true;
          }
        }
      } else if (field.type === 'email' && !isEmailValid(valStr)) {
        errors.push({ rule: 'EMAIL', field: field.name, message: `Trường "${field.name}" không đúng định dạng email.` });
        hasTypeError = true;
      } else if (field.type === 'phone' && !isPhoneValid(valStr)) {
        errors.push({ rule: 'PHONE', field: field.name, message: `Trường "${field.name}" không đúng định dạng số điện thoại Việt Nam.` });
        hasTypeError = true;
      } else if (field.type === 'date') {
        const d = parseDate(valStr);
        if (!d) {
          errors.push({ rule: 'DATE', field: field.name, message: `Trường "${field.name}" không đúng định dạng ngày tháng.` });
          hasTypeError = true;
        } else if (d > new Date()) {
          errors.push({ rule: 'DATE_FUTURE', field: field.name, message: `Trường "${field.name}" lớn hơn ngày hiện tại.` });
          hasValueError = true;
        }
      }
    }
  });

  ruleResults.push({ label: 'Đầy đủ trường bắt buộc', status: hasRequiredError ? 'fail' : 'pass' });
  ruleResults.push({ label: 'Đúng định dạng dữ liệu', status: hasTypeError ? 'fail' : 'pass' });
  ruleResults.push({ label: 'Không có giá trị âm', status: hasNegativeError ? 'fail' : 'pass' });
  ruleResults.push({ label: 'Trong giới hạn cho phép', status: hasValueError ? 'fail' : 'pass' });

  // 3. Logic & Cross-field Business Rules
  // Sum Mismatch
  const tong = parseNumber(dataMap['Tổng dân số']);
  const nam = parseNumber(dataMap['Nam']);
  const nu = parseNumber(dataMap['Nữ']);
  
  if (tong !== null && nam !== null && nu !== null) {
    if (nam + nu !== tong) {
      errors.push({ rule: 'LOGIC', field: 'Tổng dân số', message: `Nam (${nam}) + Nữ (${nu}) = ${nam + nu} ≠ Tổng (${tong}).` });
      ruleResults.push({ label: 'Tổng dân số khớp với Nam + Nữ', status: 'fail' });
    } else {
      ruleResults.push({ label: 'Tổng dân số khớp với Nam + Nữ', status: 'pass' });
    }
  }

  // Value boundaries logically
  const ngheo = parseNumber(dataMap['Hộ nghèo']);
  if (ngheo !== null && tong !== null && ngheo > tong) {
    errors.push({ rule: 'LOGIC', field: 'Hộ nghèo', message: `Hộ nghèo (${ngheo}) không thể lớn hơn Tổng dân số (${tong}).` });
  }

  // 4. Historical comparison
  let hasHistoryWarning = false;
  let hasHistoryError = false;
  if (previousFormData && Array.isArray(previousFormData)) {
    formData.forEach(field => {
      const currentVal = parseNumber(field.value);
      if (currentVal !== null && currentVal > 0) {
        const prevField = previousFormData.find(f => f.name === field.name);
        const prevVal = prevField ? parseNumber(prevField.value) : null;
        if (prevVal !== null && prevVal > 0) {
          const change = ((currentVal - prevVal) / prevVal) * 100;
          if (change > 80) {
            warnings.push({ rule: 'HISTORY', field: field.name, message: `Tăng đột biến ${change.toFixed(0)}% (từ ${prevVal} lên ${currentVal}).` });
            hasHistoryWarning = true;
          } else if (change < -80) {
            warnings.push({ rule: 'HISTORY', field: field.name, message: `Giảm đột biến ${Math.abs(change).toFixed(0)}% (từ ${prevVal} xuống ${currentVal}).` });
            hasHistoryWarning = true;
          }
        }
      }
    });
  }
  
  if (previousFormData) {
    ruleResults.push({ label: 'Biến động so với lịch sử', status: hasHistoryWarning ? 'warning' : 'pass' });
  }

  return { errors, warnings, ruleResults };
}

/**
 * Cross Report Validation - Compare between hamlets
 * @param {Array} reportsData - Array of { hamletName, formData }
 */
function crossValidate(reportsData) {
  const crossWarnings = [];
  if (!reportsData || reportsData.length < 2) return crossWarnings;

  const fieldsToCompare = ['Tổng dân số', 'Hộ nghèo', 'Trẻ em dưới 6 tuổi'];

  for (const fieldName of fieldsToCompare) {
    const values = reportsData
      .map(r => ({ hamletName: r.hamletName, val: parseNumber(r.formData.find(f => f.name === fieldName)?.value) }))
      .filter(x => x.val !== null);

    if (values.length < 2) continue;

    const mean = values.reduce((sum, v) => sum + v.val, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v.val - mean, 2), 0) / values.length;
    const stddev = Math.sqrt(variance);

    if (stddev === 0) continue;

    for (const v of values) {
      if (Math.abs(v.val - mean) > 2.5 * stddev) { // Z-score > 2.5
        const direction = v.val > mean ? 'cao' : 'thấp';
        crossWarnings.push({
          hamletName: v.hamletName,
          field: fieldName,
          message: `"${fieldName}" của ${v.hamletName} (${v.val}) ${direction} bất thường so với mức trung bình (${mean.toFixed(0)}).`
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
