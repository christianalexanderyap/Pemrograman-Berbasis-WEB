class KartuArtikel extends HTMLElement {
    #like = 0;

    static get observedAttributes() {
        return ["judul", "isi", "link", "likes", "batas-like"];
    }

    connectedCallback() {
        // Sinkronisasi nilai awal likes dari atribut jika ada (dari localStorage)
        if (this.hasAttribute("likes")) {
            this.#like = parseInt(this.getAttribute("likes"), 10) || 0;
        }
        this.render();
    }

    disconnectedCallback() {
        console.log("kartu-artikel dilepas dari DOM");
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === "likes" && newValue !== null) {
            this.#like = parseInt(newValue, 10) || 0;
        }
        if (this.isConnected) {
            this.render();
        }
    }

    render() {
        const judul = this.getAttribute("judul") ?? "Tanpa Judul";
        const isi = this.getAttribute("isi") ?? "";
        const link = this.getAttribute("link") ?? "#";
        const batasLikeAttr = this.getAttribute("batas-like");
        const batasLike = batasLikeAttr !== null ? parseInt(batasLikeAttr, 10) : Infinity;

        // Kerangka HTML statis
        this.innerHTML = `
            <article class="kartu">
                <h3><a target="_blank"></a></h3>
                <p></p>
                <div style="margin-top: 10px;">
                    <button class="btn-like"></button>
                    <button class="btn-hapus">Hapus</button>
                </div>
            </article>
        `;

        // Pengisian data secara aman lewat textContent
        const anchorEl = this.querySelector("h3 a");
        anchorEl.textContent = judul;
        anchorEl.href = link;

        this.querySelector("p").textContent = isi;

        const btnLike = this.querySelector(".btn-like");
        const btnHapus = this.querySelector(".btn-hapus");

        const updateTampilanLike = () => {
            if (this.#like >= batasLike) {
                btnLike.textContent = `Like (${this.#like} - Maks)`;
                btnLike.disabled = true;
                btnLike.style.opacity = "0.6";
                btnLike.style.cursor = "not-allowed";
            } else {
                btnLike.textContent = `Like (${this.#like})`;
                btnLike.disabled = false;
            }
        };

        updateTampilanLike();

        // Event Like internal komponen
        btnLike.addEventListener("click", () => {
            if (this.#like < batasLike) {
                this.#like++;
                updateTampilanLike();
                // Kirim custom event agar script.js bisa menyimpannya ke localStorage
                this.dispatchEvent(new CustomEvent("artikel-dilike", {
                    bubbles: true,
                    detail: { likes: this.#like }
                }));
            }
        });

        // Event Hapus internal komponen
        btnHapus.addEventListener("click", () => {
            this.dispatchEvent(new CustomEvent("artikel-dihapus", { bubbles: true }));
            this.remove();
        });
    }
}
customElements.define("kartu-artikel", KartuArtikel);


class KartuKomentar extends HTMLElement {
    static get observedAttributes() {
        return ["nama", "pesan"];
    }

    connectedCallback() {
        this.render();
    }

    attributeChangedCallback() {
        if (this.isConnected) {
            this.render();
        }
    }

    render() {
        const nama = this.getAttribute("nama") ?? "Anonim";
        const pesan = this.getAttribute("pesan") ?? "";

        // Kerangka HTML statis
        this.innerHTML = `
            <li class="item-komentar">
                <span class="teks-komentar">
                    <b class="komentar-nama"></b>: <span class="komentar-pesan"></span>
                </span>
                <div class="aksi-komentar" style="display: flex; gap: 6px;">
                    <button type="button" class="btn-edit-komentar">Edit</button>
                    <button type="button" class="btn-hapus-komentar">Hapus</button>
                </div>
            </li>
        `;

        // Pengisian data aman menggunakan textContent
        this.querySelector(".komentar-nama").textContent = nama;
        this.querySelector(".komentar-pesan").textContent = pesan;
    }
}
customElements.define("kartu-komentar", KartuKomentar);


class TombolTema extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `<button type="button" class="btn-tema-custom"></button>`;
        this.button = this.querySelector("button");

        // Cek preferensi awal dari localStorage
        const temaTersimpan = localStorage.getItem("tema") || "terang";
        this.terapkanTema(temaTersimpan);

        // Event klik tombol
        this.button.addEventListener("click", () => {
            const isDark = document.body.classList.contains("dark-mode");
            const temaBaru = isDark ? "terang" : "dark";
            this.terapkanTema(temaBaru);
        });

        // Tetap mendukung shortcut keyboard tombol 'd' dari modul sebelumnya
        this._keydownHandler = (e) => {
            if (
                e.key.toLowerCase() === "d" &&
                document.activeElement.tagName !== "INPUT" &&
                document.activeElement.tagName !== "TEXTAREA"
            ) {
                this.button.click();
            }
        };
        document.addEventListener("keydown", this._keydownHandler);
    }

    disconnectedCallback() {
        document.removeEventListener("keydown", this._keydownHandler);
    }

    terapkanTema(tema) {
        if (tema === "dark") {
            document.body.classList.add("dark-mode");
            this.button.textContent = "Mode Terang";
        } else {
            document.body.classList.remove("dark-mode");
            this.button.textContent = "Mode Gelap";
        }
        localStorage.setItem("tema", tema);
    }
}
customElements.define("tombol-tema", TombolTema);