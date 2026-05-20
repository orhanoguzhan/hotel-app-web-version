// components/Chart.js
export const Chart = {
  lineChart(data, options = {}) {
    const {
      title = 'Chart',
      height = 300,
      showLegend = false,
    } = options;

    if (!data || data.length === 0) {
      return `<div class="chart-empty"><p>Veri yok</p></div>`;
    }

    const maxValue = Math.max(...data.map((d) => d.value));
    const minValue = 0;
    const range = maxValue - minValue;

    let svgData = '';
    data.forEach((point, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 100 - ((point.value - minValue) / range) * 100;
      svgData += `${x},${y} `;
    });

    return `
      <div class="chart-container">
        <h3 class="chart-title">${title}</h3>
        <svg class="line-chart" viewBox="0 0 100 100" style="height: ${height}px;">
          <polyline points="${svgData}" fill="none" stroke="#3b82f6" stroke-width="1" vector-effect="non-scaling-stroke" />
          <polygon points="0,100 ${svgData} 100,100" fill="rgba(59,130,246,0.1)" opacity="0.3" />
        </svg>
      </div>
    `;
  },

  barChart(data, options = {}) {
    const {
      title = 'Chart',
      height = 300,
      horizontal = false,
    } = options;

    if (!data || data.length === 0) {
      return `<div class="chart-empty"><p>Veri yok</p></div>`;
    }

    const maxValue = Math.max(...data.map((d) => d.value));
    let html = `
      <div class="chart-container">
        <h3 class="chart-title">${title}</h3>
        <div class="bar-chart" style="height: ${height}px;">
    `;

    data.forEach((item) => {
      const percent = (item.value / maxValue) * 100;
      html += `
        <div class="bar-item">
          <div class="bar-label">${item.label}</div>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${percent}%"></div>
          </div>
          <div class="bar-value">${item.value}</div>
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  },

  donutChart(data, options = {}) {
    const {
      title = 'Chart',
      size = 300,
    } = options;

    if (!data || data.length === 0) {
      return `<div class="chart-empty"><p>Veri yok</p></div>`;
    }

    const total = data.reduce((sum, item) => sum + item.value, 0);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

    let html = `
      <div class="chart-container">
        <h3 class="chart-title">${title}</h3>
        <div class="donut-chart" style="width: ${size}px; height: ${size}px;">
    `;

    let currentAngle = 0;
    data.forEach((item, index) => {
      const percent = (item.value / total) * 100;
      const sliceAngle = (item.value / total) * 360;
      
      html += `
        <div class="donut-slice" 
             style="--start-angle: ${currentAngle}deg; --slice-angle: ${sliceAngle}deg; --color: ${colors[index % colors.length]};"
             title="${item.label}: ${item.value}">
        </div>
      `;
      
      currentAngle += sliceAngle;
    });

    html += '</div><div class="donut-legend">';
    data.forEach((item, index) => {
      html += `
        <div class="legend-item">
          <span class="legend-color" style="background: ${colors[index % colors.length]}"></span>
          <span class="legend-label">${item.label}</span>
          <span class="legend-value">${item.value}</span>
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  },
};
