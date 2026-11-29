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
const areaTambahArtikel = document.querySelector("#area-tambah-artikel");
const formTambahArtikel = document.querySelector("#form-tambah-artikel");
const inputJudulArtikel = document.querySelector("#input-judul-artikel");
const inputLinkArtikel = document.querySelector("#input-link-artikel");
const inputDeskripsiArtikel = document.querySelector("#input-deskripsi-artikel");
const btnBatalArtikel = document.querySelector("#btn-batal-artikel");

const formKomentar = document.querySelector("#form-komentar");
const inputNama = document.querySelector("#input-nama");
const inputPesan = document.querySelector("#input-pesan");
const daftarKomentar = document.querySelector("#daftar-komentar");
const errorPesan = document.querySelector("#error-pesan");
const btnHapusSemua = document.querySelector("#btn-hapus-semua");
const btnToggleAside = document.querySelector("#btn-toggle-aside");
const elemenAside = document.querySelector("aside");
const loadingKomentar = document.querySelector("#loading-komentar");

const fotoProfilEl = document.querySelector("#foto-profil");
const sapaanEl = document.querySelector("#sapaan");
const emailProfilEl = document.querySelector("#email-profil");
const countdownExpEl = document.querySelector("#countdown-exp");
const btnLogout = document.querySelector("#btn-logout");
const linkLogin = document.querySelector("#link-login");

let idKomentarDiedit = null;
let intervalCountdown = null;

function terapkanVisibilitasAksesUX() {
    const isLoggedIn = typeof sudahLogin === "function" ? sudahLogin() : false;

    if (areaTambahArtikel) {
        areaTambahArtikel.style.display = isLoggedIn ? "block" : "none";
    }
    if (!isLoggedIn && formTambahArtikel) {
        formTambahArtikel.style.display = "none";
    }

    if (btnLogout) {
        btnLogout.style.display = isLoggedIn ? "inline-block" : "none";
    }
    if (linkLogin) {
        linkLogin.style.display = isLoggedIn ? "none" : "inline-block";
    }
    if (!isLoggedIn) {
        if (fotoProfilEl) fotoProfilEl.style.display = "none";
        if (emailProfilEl) emailProfilEl.style.display = "none";
        if (countdownExpEl) countdownExpEl.style.display = "none";
        if (sapaanEl) sapaanEl.textContent = "Mode Pengunjung";
    }
}

function renderPortofolio() {
    if (!containerArtikel) return;
    containerArtikel.replaceChildren();
    const isLoggedIn = typeof sudahLogin === "function" ? sudahLogin() : false;

    state.portofolio.forEach((data, index) => {
        const kartu = document.createElement("kartu-artikel");
        const jumlahLike = Number(data.likes) || 0;

        kartu.setAttribute("likes", jumlahLike);
        kartu.setAttribute("batas-like", "5");
        if (typeof kartu.setBisaHapus === "function") {
            kartu.setBisaHapus(isLoggedIn);
        }

        const judulEl = document.createElement("h3");
        judulEl.slot = "judul";
        const linkEl = document.createElement("a");
        linkEl.href = data.link || "#";
        linkEl.target = "_blank";
        linkEl.rel = "noopener noreferrer";
        linkEl.textContent = data.judul || "Tanpa Judul";
        judulEl.appendChild(linkEl);

        const isiEl = document.createElement("p");
        isiEl.slot = "isi";
        isiEl.textContent = data.deskripsi || "";

        kartu.append(judulEl, isiEl);

        // Simpan jumlah Like ke localStorage lewat event "suka"
        kartu.addEventListener("suka", (e) => {
            state.portofolio[index].likes = e.detail.jumlah;
            localStorage.setItem("portofolio", JSON.stringify(state.portofolio));
        });

        kartu.addEventListener("artikel-dihapus", () => {
            if (typeof sudahLogin === "function" && !sudahLogin()) return;
            state.portofolio.splice(index, 1);
            updateAndSave();
        });

        containerArtikel.appendChild(kartu);
    });
}

function renderKomentar() {
    if (!daftarKomentar) return;
    daftarKomentar.replaceChildren();

    state.komentar.forEach((kom, index) => {
        const kartuKomentar = document.createElement("kartu-komentar");
        kartuKomentar.dataset.id = kom.id || (index + 1);
        kartuKomentar.dataset.index = index;

        const namaEl = document.createElement("strong");
        namaEl.slot = "nama";
        namaEl.textContent = kom.nama || "Anonim";

        const pesanEl = document.createElement("span");
        pesanEl.slot = "pesan";
        pesanEl.textContent = kom.pesan || "";

        kartuKomentar.append(namaEl, pesanEl);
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

    terapkanVisibilitasAksesUX();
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
// EVENT LISTENER PORTOFOLIO (BUKA FORM & SUBMIT)
// ==========================================
if (btnTambah && formTambahArtikel) {
    btnTambah.addEventListener("click", () => {
        if (typeof sudahLogin === "function" && !sudahLogin()) return;
        const sedangBuka = formTambahArtikel.style.display !== "none";
        formTambahArtikel.style.display = sedangBuka ? "none" : "flex";
        if (!sedangBuka && inputJudulArtikel) inputJudulArtikel.focus();
    });
}

if (btnBatalArtikel && formTambahArtikel) {
    btnBatalArtikel.addEventListener("click", () => {
        formTambahArtikel.reset();
        formTambahArtikel.style.display = "none";
    });
}

if (formTambahArtikel) {
    formTambahArtikel.addEventListener("submit", (e) => {
        e.preventDefault();
        if (typeof sudahLogin === "function" && !sudahLogin()) return;

        const judul = inputJudulArtikel ? inputJudulArtikel.value.trim() : "";
        const link = inputLinkArtikel && inputLinkArtikel.value.trim() ? inputLinkArtikel.value.trim() : "#";
        const deskripsi = inputDeskripsiArtikel ? inputDeskripsiArtikel.value.trim() : "";
        if (!judul || !deskripsi) return;

        state.portofolio.push({
            judul,
            link,
            deskripsi,
            likes: 0
        });
        updateAndSave();
        formTambahArtikel.reset();
        formTambahArtikel.style.display = "none";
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

if (daftarKomentar) {
    daftarKomentar.addEventListener("edit-komentar", (e) => {
        const kartu = e.target.closest("kartu-komentar");
        if (!kartu) return;

        const index = parseInt(kartu.dataset.index, 10);
        const id = kartu.dataset.id;
        const dataKomentar = state.komentar[index];

        if (dataKomentar) {
            inputNama.value = dataKomentar.nama;
            inputPesan.value = dataKomentar.pesan;
            idKomentarDiedit = dataKomentar.id || id;

            const tombolSubmitKomentar = formKomentar.querySelector('button[type="submit"]');
            if (tombolSubmitKomentar) tombolSubmitKomentar.textContent = "Perbarui Komentar";

            inputNama.focus();
        }
    });

    daftarKomentar.addEventListener("hapus-komentar", async (e) => {
        const kartu = e.target.closest("kartu-komentar");
        if (!kartu) return;

        const index = parseInt(kartu.dataset.index, 10);
        const id = kartu.dataset.id;
        const tombolHapus = e.detail?.button;

        if (tombolHapus) tombolHapus.disabled = true;
        const teksAsli = tombolHapus ? tombolHapus.textContent : "Hapus";
        if (tombolHapus) tombolHapus.textContent = "Menghapus...";

        try {
            const response = await fetch(`https://jsonplaceholder.typicode.com/comments/${id}`, {
                method: "DELETE",
            });

            if (!response.ok) throw new Error(pesanDariStatus(response.status));

            state.komentar.splice(index, 1);
            updateAndSave();
        } catch (error) {
            console.error("Gagal menghapus komentar dari server:", error);
            alert("⚠️ Gagal menghapus komentar dari server.");
            if (tombolHapus) {
                tombolHapus.disabled = false;
                tombolHapus.textContent = teksAsli;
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

// ==========================================
// PROFIL /AUTH/ME, LOGOUT, & COUNTDOWN EXP
// ==========================================
if (btnLogout) {
    btnLogout.addEventListener("click", () => {
        if (intervalCountdown) clearInterval(intervalCountdown);
        if (typeof logout === "function") logout();
    });
}

function formatDurasi(totalDetik) {
    const menit = Math.floor(totalDetik / 60);
    const detik = totalDetik % 60;
    return `${String(menit).padStart(2, "0")}:${String(detik).padStart(2, "0")}`;
}

function mulaiHitungMundurExp() {
    if (intervalCountdown) clearInterval(intervalCountdown);
    if (!countdownExpEl || typeof sudahLogin !== "function" || !sudahLogin()) return;

    const perbarui = () => {
        const sisa = typeof sisaDetikToken === "function" ? sisaDetikToken() : null;
        if (sisa === null) {
            countdownExpEl.style.display = "none";
            clearInterval(intervalCountdown);
            return;
        }

        countdownExpEl.style.display = "block";
        countdownExpEl.textContent = `Sisa waktu token: ${formatDurasi(sisa)}`;

        if (sisa <= 0) {
            clearInterval(intervalCountdown);
            if (typeof hapusToken === "function") hapusToken();
            location.replace("login.html?sesi=habis");
        }
    };

    perbarui();
    intervalCountdown = setInterval(perbarui, 1000);
}

async function muatProfil() {
    terapkanVisibilitasAksesUX();
    if (typeof sudahLogin !== "function" || !sudahLogin()) return;

    try {
        const res = await fetchAman(`${API}/auth/me`);
        const user = await res.json();

        if (sapaanEl) {
            sapaanEl.textContent = `Halo, ${user.firstName || user.username}!`;
        }
        if (emailProfilEl && user.email) {
            emailProfilEl.textContent = user.email;
            emailProfilEl.style.display = "block";
        }
        if (fotoProfilEl && user.image) {
            fotoProfilEl.src = user.image;
            fotoProfilEl.alt = `Foto ${user.firstName || "Pengguna"}`;
            fotoProfilEl.style.display = "block";
        }

        mulaiHitungMundurExp();
    } catch (err) {
        console.error("Gagal memuat profil:", err);
    }
}

muatProfil();
