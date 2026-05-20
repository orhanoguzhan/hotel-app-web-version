// components/Pagination.js
export const Pagination = {
  create(currentPage, totalPages, onPageChange) {
    let html = '<div class="pagination">';

    // Previous button
    html += `
      <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} 
              onclick="handlePageChange(${currentPage - 1})">
        ← Önceki
      </button>
    `;

    // Page numbers
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
      html += `<button class="pagination-btn" onclick="handlePageChange(1)">1</button>`;
      if (startPage > 2) {
        html += `<span class="pagination-dots">...</span>`;
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      html += `
        <button class="pagination-btn ${i === currentPage ? 'active' : ''}" 
                onclick="handlePageChange(${i})">
          ${i}
        </button>
      `;
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        html += `<span class="pagination-dots">...</span>`;
      }
      html += `<button class="pagination-btn" onclick="handlePageChange(${totalPages})">${totalPages}</button>`;
    }

    // Next button
    html += `
      <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} 
              onclick="handlePageChange(${currentPage + 1})">
        Sonraki →
      </button>
    `;

    html += '</div>';
    return html;
  },
};

window.handlePageChange = (page) => {
  if (window.onPageChange) {
    window.onPageChange(page);
  }
};
