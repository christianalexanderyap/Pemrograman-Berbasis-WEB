const templateKartuArtikel = document.createElement("template");
templateKartuArtikel.innerHTML = `
  <style>
    :host {
      display: block;
      color: var(--kartu-teks, #333333);
    }

    .kartu {
      border: 1px solid var(--kartu-garis, #dddddd);
      border-radius: var(--kartu-radius, 8px);
      padding: 20px;
      background: var(--kartu-latar, #fafafa);
      color: var(--kartu-teks, inherit);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .kartu:hover {
      transform: translateY(-3px);
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
    }

    ::slotted([slot="judul"]) {
      margin: 0 0 8px;
    }

    ::slotted([slot="isi"]) {
      margin: 0;
    }

    .aksi-artikel {
      margin-top: 12px;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .btn-like {
      cursor: pointer;
      background-color: #2e7d32;
      color: #ffffff;
      border: none;
      padding: 6px 12px;
      border-radius: 4px;
      font-size: 0.9rem;
    }

    .btn-like:hover:not(:disabled) {
      background-color: #1b5e20;
    }

    .btn-like:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-hapus {
      cursor: pointer;
      background-color: #d9534f;
      color: #ffffff;
      border: none;
      padding: 6px 12px;
      border-radius: 4px;
      font-size: 0.9rem;
    }

    .btn-hapus:hover {
      background-color: #c9302c;
    }
  </style>
  <article class="kartu">
    <slot name="judul">Tanpa Judul</slot>
    <slot name="isi"><slot>Tanpa isi</slot></slot>
    <div class="aksi-artikel">
      <button type="button" class="btn-like" part="btn-like">Like (0)</button>
      <button type="button" class="btn-hapus" part="btn-hapus">Hapus</button>
    </div>
  </article>
`;

class KartuArtikel extends HTMLElement {
  #like = 0;

  static get observedAttributes() {
    return ["likes", "batas-like"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(templateKartuArtikel.content.cloneNode(true));

    this._btnLike = this.shadowRoot.querySelector(".btn-like");
    this._btnHapus = this.shadowRoot.querySelector(".btn-hapus");

    this._btnLike.addEventListener("click", () => {
      const batasLike = this.#getBatasLike();
      if (this.#like < batasLike) {
        this.#like++;
        this.#perbaruiTampilanLike();
        this.dispatchEvent(
          new CustomEvent("suka", {
            detail: { jumlah: this.#like },
            bubbles: true,
            composed: true,
          })
        );
      }
    });

    this._btnHapus.addEventListener("click", () => {
      this.dispatchEvent(
        new CustomEvent("artikel-dihapus", {
          bubbles: true,
          composed: true,
        })
      );
      this.remove();
    });
  }

	setBisaHapus(bisa) {
		if (this._btnHapus) {
		this._btnHapus.style.display = bisa ? "" : "none";
		}
	}
	
  connectedCallback() {
    this.#sinkronkanDariAtribut();
    this.#perbaruiTampilanLike();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    if (name === "likes" || name === "batas-like") {
      this.#sinkronkanDariAtribut();
      this.#perbaruiTampilanLike();
    }
  }

  #sinkronkanDariAtribut() {
    if (this.hasAttribute("likes")) {
      const parsed = parseInt(this.getAttribute("likes"), 10);
      this.#like = Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
    } else {
      this.#like = 0;
    }
  }

  #getBatasLike() {
    if (!this.hasAttribute("batas-like")) return Infinity;
    const parsed = parseInt(this.getAttribute("batas-like"), 10);
    return Number.isNaN(parsed) ? Infinity : parsed;
  }

  #perbaruiTampilanLike() {
    if (!this._btnLike) return;
    const batasLike = this.#getBatasLike();
    if (this.#like >= batasLike) {
      this._btnLike.textContent = `Like (${this.#like} - Maks)`;
      this._btnLike.disabled = true;
    } else {
      this._btnLike.textContent = `Like (${this.#like})`;
      this._btnLike.disabled = false;
    }
  }
}

customElements.define("kartu-artikel", KartuArtikel);


const templateKartuKomentar = document.createElement("template");
templateKartuKomentar.innerHTML = `
  <style>
    :host {
      display: block;
      color: var(--kartu-teks, #333333);
    }

    .item-komentar {
      background-color: var(--kartu-latar, #fafafa);
      border: 1px solid var(--kartu-garis, #dddddd);
      border-radius: var(--kartu-radius, 6px);
      padding: 12px;
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }

    .teks-komentar {
      flex: 1;
      word-break: break-word;
    }

    ::slotted([slot="nama"]) {
      font-weight: bold;
    }

    .aksi-komentar {
      display: flex;
      gap: 6px;
      flex-shrink: 0;
    }

    .btn-edit-komentar {
      background-color: #f0ad4e;
      color: #ffffff;
      border: none;
      padding: 4px 8px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.8rem;
    }

    .btn-edit-komentar:hover {
      background-color: #ec971f;
    }

    .btn-hapus-komentar {
      background-color: #d9534f;
      color: #ffffff;
      border: none;
      padding: 4px 8px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.8rem;
    }

    .btn-hapus-komentar:hover {
      background-color: #c9302c;
    }
  </style>
  <div class="item-komentar">
    <span class="teks-komentar">
      <slot name="nama">Anonim</slot>: <slot name="pesan"></slot>
    </span>
    <div class="aksi-komentar">
      <button type="button" class="btn-edit-komentar">Edit</button>
      <button type="button" class="btn-hapus-komentar">Hapus</button>
    </div>
  </div>
`;

class KartuKomentar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(templateKartuKomentar.content.cloneNode(true));

    this._btnEdit = this.shadowRoot.querySelector(".btn-edit-komentar");
    this._btnHapus = this.shadowRoot.querySelector(".btn-hapus-komentar");

    this._btnEdit.addEventListener("click", () => {
      this.dispatchEvent(
        new CustomEvent("edit-komentar", {
          bubbles: true,
          composed: true,
        })
      );
    });

    this._btnHapus.addEventListener("click", () => {
      this.dispatchEvent(
        new CustomEvent("hapus-komentar", {
          detail: { button: this._btnHapus },
          bubbles: true,
          composed: true,
        })
      );
    });
  }
}

customElements.define("kartu-komentar", KartuKomentar);


class TombolTema extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<button type="button" class="btn-tema-custom"></button>`;
    this.button = this.querySelector("button");

    const temaTersimpan = localStorage.getItem("tema") || "terang";
    this.terapkanTema(temaTersimpan);

    this.button.addEventListener("click", () => {
      const isDark = document.body.classList.contains("dark-mode");
      const temaBaru = isDark ? "terang" : "dark";
      this.terapkanTema(temaBaru);
    });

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