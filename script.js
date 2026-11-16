// ==========================================
// INISIALISASI STATE & SELEKTOR DOM
// ==========================================
const savedPortofolio = JSON.parse(localStorage.getItem("portofolio"));
const savedKomentar = JSON.parse(localStorage.getItem("komentar"));
const savedAside = localStorage.getItem("asideVisible");

const state = {
    asideVisible: savedAside !== null ? JSON.parse(savedAside) : true,
    portofolio: savedPortofolio || [
        {
            judul: "Program Manajemen Gudang",
            link: "https://github.com/christianalexanderyap/Proyek-PBO.git",
            deskripsi: "Membuat program untuk mengelola data barang, stok barang, barang masuk, dan barang keluar menggunakan bahasa pemrograman Java.",
            likes: 0
        },
        {
            judul: "Program Klinik",
            link: "https://github.com/christianalexanderyap/Proyek_SDL.git",
            deskripsi: "Rencana program untuk mengelola data pasien, dokter, jadwal pemeriksaan, dan informasi pelayanan klinik.",
            likes: 0
        }
    ],
    komentar: savedKomentar || []
};

// Selektor Elemen DOM
const containerArtikel = document.querySelector(".daftar-artikel");
const btnTambah = document.querySelector("#btn-tambah");
const formKomentar = document.querySelector("#form-komentar");
const inputNama = document.querySelector("#input-nama");
const inputPesan = document.querySelector("#input-pesan");
const daftarKomentar = document.querySelector("#daftar-komentar");
const errorPesan = document.querySelector("#error-pesan");
const btnHapusSemua = document.querySelector("#btn-hapus-semua");
const btnToggleAside = document.querySelector("#btn-toggle-aside");
const elemenAside = document.querySelector("aside");
const loadingKomentar = document.querySelector("#loading-komentar");

let idKomentarDiedit = null;

// ==========================================
// FUNGSI RENDER MENGGUNAKAN CUSTOM ELEMENTS
// ==========================================
function renderPortofolio() {
    containerArtikel.replaceChildren();

    state.portofolio.forEach((data, index) => {
        const kartu = document.createElement("kartu-artikel");
        kartu.setAttribute("judul", data.judul);
        kartu.setAttribute("isi", data.deskripsi);
        kartu.setAttribute("link", data.link);
        kartu.setAttribute("likes", data.likes);
        // Opsional: batas-like diatur ke 5 (tombol Like nonaktif setelah 5 kali)
        kartu.setAttribute("batas-like", "5");

        // Sinkronisasi state & localStorage saat komponen internal di-like atau dihapus
        kartu.addEventListener("artikel-dilike", (e) => {
            state.portofolio[index].likes = e.detail.likes;
            localStorage.setItem("portofolio", JSON.stringify(state.portofolio));
        });

        kartu.addEventListener("artikel-dihapus", () => {
            state.portofolio.splice(index, 1);
            updateAndSave();
        });

        containerArtikel.appendChild(kartu);
    });
}

function renderKomentar() {
    daftarKomentar.replaceChildren();

    state.komentar.forEach((kom, index) => {
        const kartuKomentar = document.createElement("kartu-komentar");
        kartuKomentar.setAttribute("nama", kom.nama);
        kartuKomentar.setAttribute("pesan", kom.pesan);
        kartuKomentar.dataset.id = kom.id || (index + 1);
        kartuKomentar.dataset.index = index;

        daftarKomentar.appendChild(kartuKomentar);
    });
}

function renderAside() {
    if (elemenAside && btnToggleAside) {
        if (state.asideVisible) {
            elemenAside.style.display = "block";
            btnToggleAside.textContent = "Sembunyikan Kontak";
        } else {
            elemenAside.style.display = "none";
            btnToggleAside.textContent = "Tampilkan Kontak";
        }
    }
}

function updateAndSave() {
    localStorage.setItem("portofolio", JSON.stringify(state.portofolio));
    localStorage.setItem("komentar", JSON.stringify(state.komentar));
    localStorage.setItem("asideVisible", JSON.stringify(state.asideVisible));

    renderPortofolio();
    renderKomentar();
    renderAside();
}

// Inisialisasi awal
updateAndSave();

// ==========================================
// PENANGANAN STATUS CODE & PESAN ERROR
// ==========================================
function pesanDariStatus(status) {
    if (status === 404) return "Data tidak ditemukan di server.";
    if (status === 400) return "Data yang dikirim tidak valid.";
    if (status >= 500) return "Server sedang bermasalah, coba lagi nanti.";
    return "Terjadi kesalahan tidak terduga.";
}

// ==========================================
// EVENT LISTENER PORTOFOLIO
// ==========================================
if (btnTambah) {
    btnTambah.addEventListener("click", () => {
        state.portofolio.push({
            judul: "Proyek Web Portofolio Interaktif",
            link: "#",
            deskripsi: "Pengembangan website profil diri menggunakan Custom Elements, JavaScript DOM, dan Client-side State (localStorage).",
            likes: 0
        });
        updateAndSave();
    });
}

if (containerArtikel) {
    containerArtikel.addEventListener("mouseover", (e) => {
        const article = e.target.closest("article");
        if (article) article.classList.add("artikel-hover");
    });

    containerArtikel.addEventListener("mouseout", (e) => {
        const article = e.target.closest("article");
        if (article) article.classList.remove("artikel-hover");
    });
}

// ==========================================
// FORM KOMENTAR (POST & PATCH)
// ==========================================
if (formKomentar) {
    const tombolSubmitKomentar = formKomentar.querySelector('button[type="submit"]');

    formKomentar.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nama = inputNama.value.trim();
        const pesan = inputPesan.value.trim();

        if (nama === "" || pesan === "") {
            errorPesan.textContent = "Nama dan komentar wajib diisi!";
            errorPesan.style.display = "block";
            return;
        }

        if (pesan.length < 5) {
            errorPesan.textContent = "Komentar minimal harus berisi 5 karakter!";
            errorPesan.style.display = "block";
            return;
        }

        errorPesan.style.display = "none";

        tombolSubmitKomentar.disabled = true;
        tombolSubmitKomentar.textContent = idKomentarDiedit !== null ? "Memperbarui..." : "Mengirim...";

        try {
            if (idKomentarDiedit === null) {
                const response = await fetch("https://jsonplaceholder.typicode.com/comments", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: nama, body: pesan, postId: 1 }),
                });

                if (!response.ok) throw new Error(pesanDariStatus(response.status));

                const hasil = await response.json();
                state.komentar.push({
                    id: hasil.id,
                    nama: hasil.name,
                    pesan: hasil.body
                });
            } else {
                const response = await fetch(`https://jsonplaceholder.typicode.com/comments/${idKomentarDiedit}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: nama, body: pesan }),
                });

                if (!response.ok) throw new Error(pesanDariStatus(response.status));

                const targetKomentar = state.komentar.find(kom => String(kom.id) === String(idKomentarDiedit));
                if (targetKomentar) {
                    targetKomentar.nama = nama;
                    targetKomentar.pesan = pesan;
                }

                idKomentarDiedit = null;
            }

            updateAndSave();
            formKomentar.reset();
        } catch (error) {
            console.error("Gagal memproses komentar:", error);
            errorPesan.textContent = `⚠️ Gagal: ${error.message}`;
            errorPesan.style.display = "block";
        } finally {
            tombolSubmitKomentar.disabled = false;
            tombolSubmitKomentar.textContent = idKomentarDiedit !== null ? "Perbarui Komentar" : "Kirim";
        }
    });
}

// ==========================================
// EVENT DELEGATION EDIT & DELETE PADA <kartu-komentar>
// ==========================================
if (daftarKomentar) {
    daftarKomentar.addEventListener("click", async (e) => {
        const target = e.target;
        const kartu = target.closest("kartu-komentar");
        if (!kartu) return;

        const index = parseInt(kartu.dataset.index, 10);
        const id = kartu.dataset.id;

        // Tombol Edit diklik
        if (target.classList.contains("btn-edit-komentar")) {
            const dataKomentar = state.komentar[index];
            if (dataKomentar) {
                inputNama.value = dataKomentar.nama;
                inputPesan.value = dataKomentar.pesan;
                idKomentarDiedit = dataKomentar.id || id;

                const tombolSubmitKomentar = formKomentar.querySelector('button[type="submit"]');
                if (tombolSubmitKomentar) tombolSubmitKomentar.textContent = "Perbarui Komentar";

                inputNama.focus();
            }
        }

        // Tombol Hapus diklik (DELETE)
        if (target.classList.contains("btn-hapus-komentar")) {
            target.disabled = true;
            const teksAsli = target.textContent;
            target.textContent = "Menghapus...";

            try {
                const response = await fetch(`https://jsonplaceholder.typicode.com/comments/${id}`, {
                    method: "DELETE",
                });

                if (!response.ok) throw new Error(pesanDariStatus(response.status));

                state.komentar.splice(index, 1);
                updateAndSave();
            } catch (error) {
                console.error("Gagal menghapus komentar dari server:", error);
                alert(`⚠️ Gagal menghapus komentar dari server.`);
                target.disabled = false;
                target.textContent = teksAsli;
            }
        }
    });
}

if (btnHapusSemua) {
    btnHapusSemua.addEventListener("click", () => {
        state.komentar = [];
        updateAndSave();
        if (errorPesan) errorPesan.style.display = "none";
    });
}

if (btnToggleAside) {
    btnToggleAside.addEventListener("click", () => {
        state.asideVisible = !state.asideVisible;
        updateAndSave();
    });
}

// Validasi Form Pendaftaran
const formDaftar = document.querySelector("#form-daftar");
const errorKonfirmasi = document.querySelector("#error-konfirmasi");

if (formDaftar && errorKonfirmasi) {
    formDaftar.addEventListener("submit", (e) => {
        e.preventDefault();
        const password = document.querySelector("#password").value;
        const konfirmasi = document.querySelector("#konfirmasi").value;
        if (password !== konfirmasi) {
            errorKonfirmasi.textContent = "Konfirmasi password tidak sama dengan password";
        } else {
            errorKonfirmasi.textContent = "";
            alert("Pendaftaran berhasil (simulasi)!");
            formDaftar.reset();
        }
    });
}

function validasiField(input, errorElement) {
    if (!input.checkValidity()) {
        errorElement.textContent = input.validationMessage;
    } else {
        errorElement.textContent = "";
    }
}

[
    ["#username", "#error-username"],
    ["#email", "#error-email"],
    ["#password", "#error-password"],
].forEach(([fieldSel, errorSel]) => {
    const field = document.querySelector(fieldSel);
    const errEl = document.querySelector(errorSel);
    if (field && errEl) {
        field.addEventListener("input", () => validasiField(field, errEl));
    }
});

// Fetch Komentar API Awal (jika kosong)
async function muatKomentarDariAPI() {
    if (!loadingKomentar) return;
    loadingKomentar.style.display = "flex";
    if (errorPesan) errorPesan.style.display = "none";

    try {
        const response = await fetch("https://jsonplaceholder.typicode.com/posts/1/comments");
        if (!response.ok) throw new Error(`Gagal terhubung ke server (HTTP Status: ${response.status})`);

        const dataKomentar = await response.json();
        state.komentar = dataKomentar.slice(0, 5).map(item => ({
            id: item.id,
            nama: item.name,
            pesan: item.body
        }));

        updateAndSave();
    } catch (error) {
        console.error("Gagal mengambil data komentar:", error);
        if (errorPesan) {
            errorPesan.textContent = `⚠️ Terjadi Kesalahan: ${error.message || "Gagal memuat komentar awal."}`;
            errorPesan.style.display = "block";
        }
    } finally {
        if (loadingKomentar) loadingKomentar.style.display = "none";
    }
}

if (state.komentar.length === 0) {
    muatKomentarDariAPI();
} else {
    if (loadingKomentar) loadingKomentar.style.display = "none";
}