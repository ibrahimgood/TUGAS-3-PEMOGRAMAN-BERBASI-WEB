window.DoTracking = {
  props: {
    data: {
      type: Object,
      required: true
    }
  },
  template: '#tpl-tracking',
  data() {
    return {
      searchQuery: '',
      hasilTracking: null,
      errorMsg: ''
    };
  },
  watch: {
    searchQuery(newVal) {
      this.hasilTracking = null;
      this.errorMsg = '';
      
      const query = newVal.trim().toUpperCase();
      if (!query) {
        return;
      }

      // 1. Search by DO Number (direct key match)
      if (this.data[query]) {
        this.hasilTracking = { noDO: query, ...this.data[query] };
        return;
      }

      // 2. Search by NIM (value property match)
      const matchedEntry = Object.entries(this.data).find(([key, val]) => {
        return val.nim === query || val.nim === newVal.trim();
      });
      
      if (matchedEntry) {
        this.hasilTracking = { noDO: matchedEntry[0], ...matchedEntry[1] };
        return;
      }

      // Hanya tampilkan error jika pengguna sudah selesai mengetik format lengkap (minimal 11 karakter untuk DO)
      if (query.length >= 11) {
        this.errorMsg = 'Nomor DO tidak ditemukan. Pastikan format benar (Contoh DO: DO2025-0001).';
      }
    }
  },
  methods: {
    handleSearch() {
      this.errorMsg = '';
      this.hasilTracking = null;
      const query = this.searchQuery.trim().toUpperCase();
      if (!query) return;

      // 1. Search by DO Number (direct key match)
      if (this.data[query]) {
        this.hasilTracking = { noDO: query, ...this.data[query] };
        return;
      }

      // 2. Search by NIM (value property match)
      const matchedEntry = Object.entries(this.data).find(([key, val]) => {
        return val.nim === query || val.nim === this.searchQuery.trim();
      });
      
      if (matchedEntry) {
        this.hasilTracking = { noDO: matchedEntry[0], ...matchedEntry[1] };
        return;
      }

      // If not found, show error message
      this.errorMsg = 'Nomor DO atau NIM tidak ditemukan. Pastikan format benar (Contoh DO: DO2025-0001, NIM: 123456789)';
    },
    handleReset() {
      this.searchQuery = '';
      this.hasilTracking = null;
      this.errorMsg = '';
    },
    prefillDO(noDO) {
      this.searchQuery = noDO;
      this.handleSearch();
    }
  }
};
