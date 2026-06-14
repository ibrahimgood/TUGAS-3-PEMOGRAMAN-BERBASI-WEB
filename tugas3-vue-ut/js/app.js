const { createApp, ref, computed, onMounted, onUnmounted, nextTick } = Vue;

const app = createApp({
    data() {
        return {
            isLoggedIn: false,
            email: '',
            password: '',
            alertMessage: '',
            currentTime: '',
            tab: 'dashboard',
            timer: null,
            state: {
                stok: [],
                tracking: {},
                upbjjList: [],
                kategoriList: [],
                pengirimanList: [],
                paket: []
            }
        };
    },
    computed: {
        totalBahanAjar() {
            return this.state.stok.length;
        },
        dalamPengiriman() {
            return Object.values(this.state.tracking).filter(item => 
                item.status !== 'Selesai' && item.status !== 'Tiba di Tujuan'
            ).length;
        },
        totalTransaksi() {
            return Object.keys(this.state.tracking).length;
        }
    },
    mounted() {
        this.updateTime();
        this.timer = setInterval(this.updateTime, 1000);
        
        // Check session login
        const sessionLogin = sessionStorage.getItem('isLoggedIn');
        if (sessionLogin === 'true') {
            this.isLoggedIn = true;
            this.email = sessionStorage.getItem('userEmail') || 'admin@ut.ac.id';
        }
        
        // Fetch all initial data
        this.loadInitialData();
    },
    beforeUnmount() {
        if (this.timer) clearInterval(this.timer);
    },
    methods: {
        async loadInitialData() {
            const data = await ApiService.fetchData();
            this.state = {
                stok: data.stok || [],
                tracking: data.tracking || {},
                upbjjList: data.upbjjList || [],
                kategoriList: data.kategoriList || [],
                pengirimanList: data.pengirimanList || [],
                paket: data.paket || []
            };
            
            // Save initial sync to sessionStorage if not already set
            if (!sessionStorage.getItem('stokBahanAjar')) {
                sessionStorage.setItem('stokBahanAjar', JSON.stringify(this.state.stok));
            }
            if (!sessionStorage.getItem('trackingData')) {
                sessionStorage.setItem('trackingData', JSON.stringify(this.state.tracking));
            }
        },
        saveStokToSession() {
            sessionStorage.setItem('stokBahanAjar', JSON.stringify(this.state.stok));
        },
        saveTrackingToSession() {
            sessionStorage.setItem('trackingData', JSON.stringify(this.state.tracking));
        },
        updateTime() {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit', 
                second: '2-digit' 
            };
            this.currentTime = now.toLocaleDateString('id-ID', options);
        },
        handleLogin() {
            if (this.email === 'admin@ut.ac.id' && this.password === 'admin123') {
                this.isLoggedIn = true;
                this.alertMessage = '';
                sessionStorage.setItem('isLoggedIn', 'true');
                sessionStorage.setItem('userEmail', this.email);
            } else {
                this.alertMessage = 'Email atau password salah!';
            }
        },
        logout() {
            this.isLoggedIn = false;
            this.email = '';
            this.password = '';
            this.alertMessage = '';
            this.tab = 'dashboard';
            sessionStorage.removeItem('isLoggedIn');
            sessionStorage.removeItem('userEmail');
            sessionStorage.removeItem('stokBahanAjar');
            sessionStorage.removeItem('trackingData');
            // Reload page to reset component states completely
            window.location.reload();
        },
        // CRUD handlers for stock component
        handleAddStock(newStock) {
            this.state.stok.push(newStock);
            this.saveStokToSession();
            this.$refs.modal.showSuccess('Bahan ajar baru berhasil ditambahkan!');
        },
        handleUpdateStock(updatedStock) {
            const index = this.state.stok.findIndex(item => item.kode === updatedStock.kode);
            if (index !== -1) {
                this.state.stok[index] = updatedStock;
                this.saveStokToSession();
                this.$refs.modal.showSuccess('Data bahan ajar berhasil diperbarui!');
            }
        },
        handleDeleteStock(kode) {
            this.state.stok = this.state.stok.filter(item => item.kode !== kode);
            this.saveStokToSession();
            this.$refs.modal.showSuccess('Bahan ajar berhasil dihapus dari sistem!');
        },
        handleConfirmDelete({ message, onConfirm }) {
            this.$refs.modal.showConfirm(message, onConfirm);
        },
        // Handler for new Order creation
        handleNewDO(newDO) {
            const noDO = newDO.noDO;
            
            // Exclude noDO key when saving to tracking state
            const { noDO: excludedKey, ...trackingDetails } = newDO;
            this.state.tracking[noDO] = trackingDetails;
            this.saveTrackingToSession();
            
            this.$refs.modal.showSuccess(`Delivery Order ${noDO} berhasil dibuat!`);
            
            // Switch to tracking tab
            this.tab = 'tracking';
            
            // Prefill search query in Tracking component
            nextTick(() => {
                if (this.$refs.trackingComponent) {
                    this.$refs.trackingComponent.prefillDO(noDO);
                }
            });
        }
    }
});

// Register filters globally in Vue 3
app.config.globalProperties.$filters = {
    currency(value) {
        if (value === undefined || value === null) return '';
        return 'Rp ' + Number(value).toLocaleString('id-ID');
    },
    buah(value) {
        if (value === undefined || value === null) return '';
        return value + ' buah';
    }
};

// Register custom components in Vue 3
app.component('status-badge', window.StatusBadge);
app.component('ba-stock-table', window.BaStockTable);
app.component('do-tracking', window.DoTracking);
app.component('order-form', window.OrderForm);
app.component('app-modal', window.AppModal);

// Mount the app
app.mount('#app');
