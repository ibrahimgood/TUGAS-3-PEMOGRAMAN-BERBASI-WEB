window.OrderForm = {
  props: {
    paket: {
      type: Array,
      required: true
    },
    ekspedisi: {
      type: Array,
      required: true
    },
    existingTracking: {
      type: Object,
      required: true
    }
  },
  template: '#tpl-order',
  data() {
    return {
      formDO: {
        noDO: '',
        nim: '',
        nama: '',
        ekspedisi: '',
        paket: '',
        tanggalKirim: '',
        total: 0
      }
    };
  },
  mounted() {
    this.initForm();
  },
  watch: {
    existingTracking: {
      handler() {
        this.formDO.noDO = this.generateNextDONumber();
      },
      deep: true
    },
    'formDO.paket'(newPaket) {
      const selectedPkg = this.paket.find(p => p.kode === newPaket);
      if (selectedPkg) {
        this.formDO.total = selectedPkg.harga;
      } else {
        this.formDO.total = 0;
      }
    }
  },
  methods: {
    generateNextDONumber() {
      const currentYear = new Date().getFullYear();
      const prefix = `DO${currentYear}-`;
      let maxSeq = 0;

      Object.keys(this.existingTracking || {}).forEach(key => {
        if (key.startsWith(prefix)) {
          const seqStr = key.substring(prefix.length);
          const seqNum = parseInt(seqStr, 10);
          if (!isNaN(seqNum) && seqNum > maxSeq) {
            maxSeq = seqNum;
          }
        }
      });

      const nextSeq = maxSeq + 1;
      const paddedSeq = String(nextSeq).padStart(4, '0');
      return `${prefix}${paddedSeq}`;
    },
    initForm() {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');

      this.formDO = {
        noDO: this.generateNextDONumber(),
        nim: '',
        nama: '',
        ekspedisi: '',
        paket: '',
        tanggalKirim: `${yyyy}-${mm}-${dd}`,
        total: 0
      };
    },
    submitForm() {
      const selectedExp = this.ekspedisi.find(e => e.kode === this.formDO.ekspedisi);
      const dispEkspedisi = selectedExp ? selectedExp.nama : this.formDO.ekspedisi;

      const now = new Date();
      const timestamp = now.getFullYear() + '-' +
                        String(now.getMonth() + 1).padStart(2, '0') + '-' +
                        String(now.getDate()).padStart(2, '0') + ' ' +
                        String(now.getHours()).padStart(2, '0') + ':' +
                        String(now.getMinutes()).padStart(2, '0') + ':' +
                        String(now.getSeconds()).padStart(2, '0');

      const payload = {
        noDO: this.formDO.noDO,
        nim: this.formDO.nim,
        nama: this.formDO.nama,
        status: "Diproses di Loket",
        ekspedisi: dispEkspedisi,
        tanggalKirim: this.formDO.tanggalKirim,
        paket: this.formDO.paket,
        total: this.formDO.total,
        perjalanan: [
          {
            waktu: timestamp,
            keterangan: "Penerimaan di Loket: UT Pusat"
          }
        ]
      };

      this.$emit('created', payload);
      this.initForm();
    }
  }
};
