window.BaStockTable = {
  props: {
    items: {
      type: Array,
      required: true
    },
    upbjjList: {
      type: Array,
      required: true
    },
    kategoriList: {
      type: Array,
      required: true
    }
  },
  template: '#tpl-stock',
  data() {
    return {
      isAdding: false,
      isEditing: false,
      formStock: {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ''
      },
      filter: {
        upbjj: '',
        kategori: '',
        stok: '',
        sortBy: 'judul_asc'
      }
    };
  },
  watch: {
    'filter.upbjj'(newVal) {
      if (!newVal) {
        this.filter.kategori = '';
      }
    }
  },
  computed: {
    totalBahanAjar() {
      return this.items.length;
    },
    totalStok() {
      return this.items.reduce((sum, item) => sum + Number(item.qty), 0);
    },
    lowStockItems() {
      return this.items.filter(item => Number(item.qty) < Number(item.safety));
    },
    availableKategoriList() {
      if (!this.filter.upbjj) return [];
      const categories = this.items
        .filter(item => item.upbjj === this.filter.upbjj)
        .map(item => item.kategori)
        .filter(Boolean);
      return [...new Set(categories)];
    },
    filteredStok() {
      let result = [...this.items];

      // 1. Filter UPBJJ
      if (this.filter.upbjj) {
        result = result.filter(item => item.upbjj === this.filter.upbjj);
      }

      // 2. Filter Kategori (hanya berlaku jika UPBJJ terpilih)
      if (this.filter.upbjj && this.filter.kategori) {
        result = result.filter(item => item.kategori === this.filter.kategori);
      }

      // 3. Filter Stok / Status
      if (this.filter.stok) {
        if (this.filter.stok === 'reorder') {
          result = result.filter(item => Number(item.qty) < Number(item.safety) || Number(item.qty) === 0);
        } else if (this.filter.stok === 'empty') {
          result = result.filter(item => Number(item.qty) === 0);
        } else if (this.filter.stok === 'low') {
          result = result.filter(item => Number(item.qty) > 0 && Number(item.qty) < 10);
        } else if (this.filter.stok === 'medium') {
          result = result.filter(item => Number(item.qty) >= 10 && Number(item.qty) <= 20);
        } else if (this.filter.stok === 'high') {
          result = result.filter(item => Number(item.qty) > 20);
        }
      }

      // 4. Sorting
      result.sort((a, b) => {
        if (this.filter.sortBy === 'judul_asc') {
          return a.judul.localeCompare(b.judul);
        } else if (this.filter.sortBy === 'judul_desc') {
          return b.judul.localeCompare(a.judul);
        } else if (this.filter.sortBy === 'harga_asc') {
          return Number(a.harga) - Number(b.harga);
        } else if (this.filter.sortBy === 'harga_desc') {
          return Number(b.harga) - Number(a.harga);
        } else if (this.filter.sortBy === 'stok_asc') {
          return Number(a.qty) - Number(b.qty);
        } else if (this.filter.sortBy === 'stok_desc') {
          return Number(b.qty) - Number(a.qty);
        }
        return 0;
      });

      return result;
    }
  },
  methods: {
    resetFilter() {
      this.filter = {
        upbjj: '',
        kategori: '',
        stok: '',
        sortBy: 'judul_asc'
      };
    },
    showAddForm() {
      this.isAdding = true;
      this.isEditing = false;
      this.formStock = {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ''
      };
    },
    editData(kode) {
      const item = this.items.find(i => i.kode === kode);
      if (item) {
        this.isAdding = false;
        this.isEditing = true;
        this.formStock = { ...item };
      }
    },
    cancelForm() {
      this.isAdding = false;
      this.isEditing = false;
    },
    saveStock() {
      if (this.isEditing) {
        this.$emit('update-stock', { ...this.formStock });
      } else {
        // Check if code already exists
        const exist = this.items.some(i => i.kode.toUpperCase() === this.formStock.kode.toUpperCase());
        if (exist) {
          alert('Kode barang sudah ada di sistem!');
          return;
        }
        this.$emit('add-stock', { ...this.formStock });
      }
      this.isAdding = false;
      this.isEditing = false;
    },
    confirmDelete(kode) {
      // Emit confirm request to the root, which will show the AppModal
      this.$emit('confirm-delete', {
        message: `Apakah Anda yakin ingin menghapus bahan ajar dengan kode "${kode}"?`,
        onConfirm: () => {
          this.$emit('delete-stock', kode);
        }
      });
    }
  }
};
