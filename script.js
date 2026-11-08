// ==========================================
// INISIALISASI STATE & SELEKTOR DOM
// ==========================================
const savedPortofolio = JSON.parse(localStorage.getItem("portofolio"));
const savedKomentar = JSON.parse(localStorage.getItem("komentar"));
const savedTema = localStorage.getItem("tema");
const savedAside = localStorage.getItem("asideVisible");

const state = {
    tema: savedTema || "terang",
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
const tombolTema = document.querySelector("#btn-tema");
const loadingKomentar = document.querySelector("#loading-komentar");

// State tambahan untuk melacak ID komentar yang sedang diedit
let idKomentarDiedit = null;

// ==========================================
// FUNGSI RENDER
// ==========================================
function renderPortofolio() {
    containerArtikel.innerHTML = "";

    state.portofolio.forEach((data, index) => {
        const article = document.createElement("article");

        const judul = document.createElement("h3");
        const a = document.createElement("a");
        a.href = data.link;
        a.textContent = data.judul;
        a.target = "_blank";
        judul.appendChild(a);

        const isi = document.createElement("p");
        isi.textContent = data.deskripsi;

        const tombolLike = document.createElement("button");
        tombolLike.textContent = `Like (${data.likes})`;
        tombolLike.classList.add("btn-like");
        tombolLike.dataset.index = index;

        const tombolHapus = document.createElement("button");
        tombolHapus.textContent = "Hapus";
        tombolHapus.classList.add("btn-hapus");
        tombolHapus.dataset.index = index;

        article.appendChild(judul);
        article.appendChild(isi);
        article.appendChild(tombolLike);
        article.appendChild(document.createElement("br"));
        article.appendChild(tombolHapus);

        containerArtikel.appendChild(article);
    });
}

// Fungsi renderKomentar yang diperbarui (mendukung Edit, Hapus, & dataset.id)
function renderKomentar() {
    daftarKomentar.innerHTML = "";

    state.komentar.forEach((kom, index) => {
        const itemKomentar = document.createElement("li");
        itemKomentar.dataset.id = kom.id || (index + 1);

        const spanText = document.createElement("span");
        spanText.innerHTML = `<b>${kom.nama}</b>: ${kom.pesan}`;

        const divAksi = document.createElement("div");
        divAksi.style.display = "flex";
        divAksi.style.gap = "6px";

        // Tombol Edit
        const tombolEdit = document.createElement("button");
        tombolEdit.textContent = "Edit";
        tombolEdit.classList.add("btn-edit-komentar");
        tombolEdit.dataset.index = index;

        // Tombol Hapus
        const tombolHapus = document.createElement("button");
        tombolHapus.textContent = "Hapus";
        tombolHapus.classList.add("btn-hapus-komentar");
        tombolHapus.dataset.index = index;

        divAksi.appendChild(tombolEdit);
        divAksi.appendChild(tombolHapus);

        itemKomentar.appendChild(spanText);
        itemKomentar.appendChild(divAksi);
        daftarKomentar.appendChild(itemKomentar);
    });
}

function renderTema() {
    if (state.tema === "dark") {
        document.body.classList.add("dark-mode");
        if (tombolTema) tombolTema.textContent = "Mode Terang";
    } else {
        document.body.classList.remove("dark-mode");
        if (tombolTema) tombolTema.textContent = "Mode Gelap";
    }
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
    localStorage.setItem("tema", state.tema);
    localStorage.setItem("asideVisible", JSON.stringify(state.asideVisible));

    renderPortofolio();
    renderKomentar();
    renderTema();
    renderAside();
}

// Inisialisasi awal
updateAndSave();

// ==========================================
// PENANGANAN STATUS CODE & PESAN ERROR (Langkah 5)
// ==========================================
function pesanDariStatus(status) {
    if (status === 404) return "Data tidak ditemukan di server.";
    if (status === 400) return "Data yang dikirim tidak valid.";
    if (status >= 500) return "Server sedang bermasalah, coba lagi nanti.";
    return "Terjadi kesalahan tidak terduga.";
}

// ==========================================
// EVENT LISTENER LAINNYA
// ==========================================
if (btnTambah) {
    btnTambah.addEventListener("click", () => {
        state.portofolio.push({
            judul: "Proyek Web Portofolio Interaktif",
            link: "#",
            deskripsi: "Pengembangan website profil diri menggunakan JavaScript DOM, manipulasi elemen, dan Client-side State (localStorage).",
            likes: 0
        });
        updateAndSave();
    });
}

if (containerArtikel) {
    containerArtikel.addEventListener("click", (e) => {
        const index = e.target.dataset.index;
        if (index === undefined) return;

        if (e.target.classList.contains("btn-like")) {
            state.portofolio[index].likes += 1;
            updateAndSave();
        }

        if (e.target.classList.contains("btn-hapus")) {
            state.portofolio.splice(index, 1);
            updateAndSave();
        }
    });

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
// FORM KOMENTAR (POST & PATCH dengan Loading & pesanDariStatus)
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

        // Indikator loading singkat / nonaktifkan tombol agar tidak terklik dua kali
        tombolSubmitKomentar.disabled = true;
        tombolSubmitKomentar.textContent = idKomentarDiedit !== null ? "Memperbarui..." : "Mengirim...";

        try {
            if (idKomentarDiedit === null) {
                // OPERASI POST (Kirim Komentar Baru)
                const response = await fetch("https://jsonplaceholder.typicode.com/comments", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: nama, body: pesan, postId: 1 }),
                });

                if (!response.ok) {
                    throw new Error(pesanDariStatus(response.status));
                }

                const hasil = await response.json();
                state.komentar.push({
                    id: hasil.id,
                    nama: hasil.name,
                    pesan: hasil.body
                });
            } else {
                // OPERASI PATCH (Perbarui Komentar)
                const response = await fetch(`https://jsonplaceholder.typicode.com/comments/${idKomentarDiedit}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: nama, body: pesan }),
                });

                if (!response.ok) {
                    throw new Error(pesanDariStatus(response.status));
                }

                const hasil = await response.json();
                const targetKomentar = state.komentar.find(kom => kom.id === idKomentarDiedit);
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
// EVENT DELEGATION EDIT & DELETE KOMENTAR
// ==========================================
if (daftarKomentar) {
    daftarKomentar.addEventListener("click", async (e) => {
        const target = e.target;
        const li = target.closest("li");
        if (!li) return;
        const index = target.dataset.index;
        const id = li.dataset.id;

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

                if (!response.ok) {
                    throw new Error(pesanDariStatus(response.status));
                }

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

function ubahTema() {
    state.tema = state.tema === "dark" ? "terang" : "dark";
    updateAndSave();
}

if (tombolTema) {
    tombolTema.addEventListener("click", ubahTema);
}

document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "d" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        ubahTema();
    }
});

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