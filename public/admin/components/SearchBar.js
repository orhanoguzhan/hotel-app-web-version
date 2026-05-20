// components/SearchBar.js
export const SearchBar = {
  create(onSearch, placeholder = 'Ara...') {
    return `
      <div class="search-bar">
        <input 
          type="text" 
          class="search-input" 
          placeholder="${placeholder}"
          onkeyup="handleSearch(this.value)"
        />
        <span class="search-icon">🔍</span>
      </div>
    `;
  },
};

window.handleSearch = (query) => {
  if (window.onSearch) {
    window.onSearch(query);
  }
};
