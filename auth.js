const API = "https://dummyjson.com";
const KUNCI = "token-blog";

function simpanToken(token, ingatSaya = false) {
    if (ingatSaya) {
        localStorage.setItem(KUNCI, token);
        sessionStorage.removeItem(KUNCI);
    } else {
        sessionStorage.setItem(KUNCI, token);
        localStorage.removeItem(KUNCI);
    }
}

function ambilToken() {
    return sessionStorage.getItem(KUNCI) || localStorage.getItem(KUNCI);
}

function hapusToken() {
    sessionStorage.removeItem(KUNCI);
    localStorage.removeItem(KUNCI);
}

function sudahLogin() {
    return ambilToken() !== null;
}

function wajibLogin() {
    if (!sudahLogin()) {
        location.replace("login.html");
    }
}

function bacaPayloadToken(token = ambilToken()) {
    if (!token) return null;
    const bagian = token.split(".");
    if (bagian.length !== 3) return null;

    try {
        const base64 = bagian[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
        const jsonStr = decodeURIComponent(
            atob(padded)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
        );
        return JSON.parse(jsonStr);
    } catch {
        return null;
    }
}

function sisaDetikToken(token = ambilToken()) {
    const payload = bacaPayloadToken(token);
    if (!payload || typeof payload.exp !== "number") return null;
    const sekarangDetik = Math.floor(Date.now() / 1000);
    return Math.max(0, payload.exp - sekarangDetik);
}

async function login(username, password, ingatSaya = false) {
    const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Login gagal");

    const token = data.accessToken || data.token;
    if (!token) throw new Error("Token tidak ditemukan pada respons login");

    simpanToken(token, ingatSaya);
    return data;
}

async function fetchAman(url, opsi = {}) {
    const token = ambilToken();
    const res = await fetch(url, {
        ...opsi,
        headers: {
            ...opsi.headers,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    if (res.status === 401 || res.status === 403) {
        hapusToken();
        location.replace("login.html?sesi=habis");
        throw new Error("Sesi berakhir");
    }

    return res;
}

function logout() {
    hapusToken();
    location.href = "login.html";
}