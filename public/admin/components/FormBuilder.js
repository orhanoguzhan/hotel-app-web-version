// components/FormBuilder.js
export const FormBuilder = {
  create(fields, onSubmit) {
    let html = '<form class="form-builder">';

    fields.forEach((field) => {
      const { name, label, type = 'text', required = false, options = [], value = '' } = field;
      const requiredAttr = required ? 'required' : '';
      const requiredMark = required ? '<span class="required">*</span>' : '';

      html += `<div class="form-group">`;
      if (label) {
        html += `<label class="form-label">${label}${requiredMark}</label>`;
      }

      if (type === 'select') {
        html += `<select name="${name}" class="form-input" ${requiredAttr}>`;
        html += `<option value="">Seçiniz...</option>`;
        options.forEach((opt) => {
          html += `<option value="${opt.value}" ${opt.value === value ? 'selected' : ''}>${opt.label}</option>`;
        });
        html += `</select>`;
      } else if (type === 'textarea') {
        html += `<textarea name="${name}" class="form-input" ${requiredAttr}>${value}</textarea>`;
      } else if (type === 'checkbox') {
        html += `<input type="checkbox" name="${name}" class="form-checkbox" ${value ? 'checked' : ''} />`;
      } else if (type === 'date') {
        html += `<input type="date" name="${name}" class="form-input" value="${value}" ${requiredAttr} />`;
      } else if (type === 'email') {
        html += `<input type="email" name="${name}" class="form-input" value="${value}" ${requiredAttr} />`;
      } else if (type === 'number') {
        html += `<input type="number" name="${name}" class="form-input" value="${value}" ${requiredAttr} />`;
      } else {
        html += `<input type="${type}" name="${name}" class="form-input" value="${value}" ${requiredAttr} />`;
      }

      if (field.hint) {
        html += `<small class="form-hint">${field.hint}</small>`;
      }

      html += `</div>`;
    });

    html += `
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">Kaydet</button>
        <button type="reset" class="btn btn-secondary">Temizle</button>
      </div>
    </form>`;

    return html;
  },
};
