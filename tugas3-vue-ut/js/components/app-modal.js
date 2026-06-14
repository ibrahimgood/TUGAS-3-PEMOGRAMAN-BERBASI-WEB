window.AppModal = {
  template: '#tpl-modal',
  data() {
    return {
      visible: false,
      title: '',
      message: '',
      type: 'success', // 'success' or 'confirm'
      onConfirmCallback: null
    };
  },
  methods: {
    showSuccess(message, title = 'Sukses!') {
      this.type = 'success';
      this.title = title;
      this.message = message;
      this.onConfirmCallback = null;
      this.visible = true;
      // Auto close after 3 seconds for success modal
      setTimeout(() => {
        if (this.visible && this.type === 'success') {
          this.visible = false;
        }
      }, 3000);
    },
    showConfirm(message, onConfirm, title = 'Konfirmasi Penghapusan') {
      this.type = 'confirm';
      this.title = title;
      this.message = message;
      this.onConfirmCallback = onConfirm;
      this.visible = true;
    },
    close() {
      this.visible = false;
    },
    confirm() {
      this.visible = false;
      if (this.onConfirmCallback && typeof this.onConfirmCallback === 'function') {
        this.onConfirmCallback();
      }
    }
  }
};
