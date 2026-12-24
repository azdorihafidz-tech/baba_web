// Jabatan Apresiasi: gelar penghargaan per orang (menu Jabatan Apresiasi; backend GET /api/apresiasi/peta).
// Lencana semua member dimuat sekali lalu dibaca per id akun, jadi endpoint daftar & Mutasi tidak perlu diubah.
// Gagal dimuat = layar tetap jalan tanpa lencana.
import { reactive } from "vue";
import axios from "axios";
import Cookies from "js-cookie";
import { API_URL } from "@/config";

// jenis: { [id]: jenis }; milik: { [userId]: [{ ...jenis, mulai, berakhir }] } (urut sesuai Urutan jenis)
export const apresiasiState = reactive({ jenis: {}, milik: {} });

const SEGAR_MS = 5 * 60 * 1000;
let janji = null;
let tokenDimuat = null;
let waktuMuat = 0;

/** Muat peta lencana (dipakai bersama; dimuat ulang tiap 5 menit, ganti akun, atau paksa = true). */
export function muatApresiasi(paksa = false) {
  const token = Cookies.get("token") || localStorage.getItem("token") || "";
  if (!token) return Promise.resolve();
  if (!paksa && janji && tokenDimuat === token && Date.now() - waktuMuat < SEGAR_MS) return janji;
  tokenDimuat = token;
  waktuMuat = Date.now();
  janji = axios
    .get(`${API_URL}/api/apresiasi/peta`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } })
    .then(({ data }) => {
      const jenis = {};
      for (const j of data?.jenis || []) jenis[j.id] = j;
      const milik = {};
      for (const p of data?.penerima || []) {
        if (jenis[p.jenis_id]) (milik[p.user_id] ??= []).push({ ...jenis[p.jenis_id], mulai: p.mulai, berakhir: p.berakhir });
      }
      apresiasiState.jenis = jenis;
      apresiasiState.milik = milik;
    })
    .catch(() => { janji = null; });
  return janji;
}

/** Lencana yang sedang berlaku milik satu akun (array kosong bila tidak ada). */
export const lencanaMilik = (userId) => apresiasiState.milik[userId] || [];

/** Jenis ini boleh untuk jabatan (id tbl_mvo_type) itu? Tanpa batas = semua jabatan. */
export const bolehUntuk = (jenis, mvoTypeId) =>
  !jenis.untuk_jabatan?.length || jenis.untuk_jabatan.map(String).includes(String(mvoTypeId));

/** "2026-12-24" → "24 Des 2026" */
export function tanggalSingkat(v) {
  if (!v) return "";
  const [y, m, d] = String(v).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export const masaBerlaku = (a) =>
  a.berakhir ? `${tanggalSingkat(a.mulai)} – ${tanggalSingkat(a.berakhir)}` : `sejak ${tanggalSingkat(a.mulai)}`;
