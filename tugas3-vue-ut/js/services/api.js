const ApiService = {
  async fetchData() {
    // Check if we have data in sessionStorage first (to preserve changes)
    const savedStok = sessionStorage.getItem('stokBahanAjar');
    const savedTracking = sessionStorage.getItem('trackingData');
    
    // Static lists that are immutable or not saved separately
    const upbjjList = ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"];
    const kategoriList = ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"];
    const pengirimanList = [
      { kode: "REG", nama: "Reguler (3-5 hari)" },
      { kode: "EXP", nama: "Ekspres (1-2 hari)" }
    ];
    const paket = [
      {
        kode: "PAKET-UT-001",
        nama: "PAKET IPS Dasar",
        isi: ["EKMA4116", "EKMA4115"],
        harga: 120000
      },
      {
        kode: "PAKET-UT-002",
        nama: "PAKET IPA Dasar",
        isi: ["BIOL4201", "FISIP4001"],
        harga: 140000
      }
    ];

    // If both exist in sessionStorage, construct data from them
    if (savedStok && savedTracking) {
      return {
        upbjjList,
        kategoriList,
        pengirimanList,
        paket,
        stok: JSON.parse(savedStok),
        tracking: JSON.parse(savedTracking)
      };
    }

    // Otherwise, fetch from the JSON file
    try {
      const response = await fetch('data/dataBahanAjar.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (e) {
      console.warn("Failed to fetch from data/dataBahanAjar.json. Using fallback mock data (CORS block fallback).", e);
      // Fallback in case of CORS (file:// protocol)
      const defaultStok = [
        {
          kode: "EKMA4116",
          judul: "Pengantar Manajemen",
          kategori: "MK Wajib",
          upbjj: "Jakarta",
          lokasiRak: "R1-A3",
          harga: 65000,
          qty: 28,
          safety: 20,
          catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
        },
        {
          kode: "EKMA4115",
          judul: "Pengantar Akuntansi",
          kategori: "MK Wajib",
          upbjj: "Jakarta",
          lokasiRak: "R1-A4",
          harga: 60000,
          qty: 7,
          safety: 15,
          catatanHTML: "<strong>Cover baru</strong>"
        },
        {
          kode: "BIOL4201",
          judul: "Biologi Umum (Praktikum)",
          kategori: "Praktikum",
          upbjj: "Surabaya",
          lokasiRak: "R3-B2",
          harga: 80000,
          qty: 12,
          safety: 10,
          catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
        },
        {
          kode: "FISIP4001",
          judul: "Dasar-Dasar Sosiologi",
          kategori: "MK Pilihan",
          upbjj: "Makassar",
          lokasiRak: "R2-C1",
          harga: 55000,
          qty: 2,
          safety: 8,
          catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
        }
      ];
      const defaultTracking = {
        "DO2025-0001": {
          nim: "123456789",
          nama: "Rina Wulandari",
          status: "Dalam Perjalanan",
          ekspedisi: "JNE",
          tanggalKirim: "2025-08-25",
          paket: "PAKET-UT-001",
          total: 120000,
          perjalanan: [
            {
              waktu: "2025-08-25 10:12:20",
              keterangan: "Penerimaan di Loket: TANGSEL"
            },
            { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
            {
              waktu: "2025-08-26 08:44:01",
              keterangan: "Diteruskan ke Kantor Tujuan"
            }
          ]
        }
      };
      return {
        upbjjList,
        kategoriList,
        pengirimanList,
        paket,
        stok: defaultStok,
        tracking: defaultTracking
      };
    }
  }
};
