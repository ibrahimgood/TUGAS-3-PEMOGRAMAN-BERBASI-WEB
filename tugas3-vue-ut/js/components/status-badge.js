window.StatusBadge = {
  props: {
    qty: {
      type: Number,
      required: true
    },
    safety: {
      type: Number,
      required: true
    },
    catatan: {
      type: String,
      default: ''
    }
  },
  template: '#tpl-badge',
  data() {
    return {
      showTooltip: false
    };
  },
  computed: {
    statusText() {
      if (this.qty === 0) return 'Kosong';
      if (this.qty < this.safety) return 'Menipis';
      return 'Aman';
    },
    symbol() {
      if (this.qty === 0) return '🚫';
      if (this.qty < this.safety) return '⚠️';
      return '✅';
    },
    badgeClass() {
      if (this.qty === 0) return 'bg-danger';
      if (this.qty < this.safety) return 'bg-warning text-dark';
      return 'bg-success';
    }
  }
};
