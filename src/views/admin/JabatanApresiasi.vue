<template>
  <Breadcrumb :items="[{ title: 'Dashboard', href: '/admin/dashboard' }, { title: 'Jabatan Apresiasi' }]" />

  <div class="d-flex flex-wrap align-center ga-2 mb-3">
    <v-tabs v-model="tab" color="#B8890F" density="compact" show-arrows>
      <v-tab value="penerima">Penerima ({{ jumlahBerlaku }})</v-tab>
      <v-tab value="bagan">Bagan</v-tab>
      <v-tab value="jenis">Jenis Apresiasi ({{ jenis.length }})</v-tab>
      <v-tab value="riwayat" @click="muatRiwayat">Riwayat</v-tab>
    </v-tabs>
    <v-spacer />
    <v-btn v-if="tab === 'jenis'" color="primary" prepend-icon="mdi-plus" @click="bukaJenis()">Tambah jenis</v-btn>
    <v-btn v-else-if="tab !== 'riwayat'" color="primary" prepend-icon="mdi-medal" @click="bukaBeri()">Beri Apresiasi</v-btn>
  </div>

  <!-- ===== Penerima & Bagan (saringan yang sama) ===== -->
  <template v-if="tab === 'penerima' || tab === 'bagan'">
    <FilterDaftar v-model:q="cari" v-model:jabatan="saringJenis" v-model:cabang="saringCabang" v-model:status="saringStatus"
      :daftar-status="daftarStatus" :daftar-jabatan="daftarJenis" :daftar-cabang="daftarCabang" label-jabatan="Jenis apresiasi"
      placeholder="Cari nama / No ID / BP-xxxxx" class="mb-3" />
    <v-progress-linear v-if="memuat" indeterminate color="primary" class="mb-2" />
    <div v-isi-layar class="baba-gulir">
      <div v-if="!memuat && !tersaring.length" class="kosong">
        <v-icon size="40">mdi-medal-outline</v-icon>
        <p v-if="penerima.length">Tidak ada yang cocok.</p>
        <p v-else-if="!jenis.length">Belum ada jenis apresiasi. Buat dulu di tab Jenis Apresiasi, lalu berikan ke member.</p>
        <p v-else>Belum ada member yang diberi apresiasi. Tekan Beri Apresiasi.</p>
      </div>
      <BaganApresiasi v-if="tab === 'bagan'" :kelompok="kelompokBagan" :urutan-jabatan="urutanJabatan" @pilih="rincian = $event" />
      <div v-else class="kartu-grid">
        <v-card v-for="a in tersaring.slice(0, batas)" :key="a.id" class="kartu" :class="{ pudar: a.status !== 'berlaku' }" variant="outlined">
          <div class="kartu-atas">
            <LencanaApresiasi :daftar="[a.jenis]" />
            <b class="kartu-jenis">{{ a.jenis.nama }}</b>
            <v-spacer />
            <v-btn size="small" variant="text" color="error" prepend-icon="mdi-medal-outline" @click="bukaCabut(a)">Cabut</v-btn>
          </div>
          <div class="kartu-nama">{{ a.nama }}</div>
          <div class="meta">{{ a.jabatan || '-' }} · {{ a.no_id || 'tanpa No ID' }} · {{ a.cabang || '-' }} · {{ noMember(a.user_id) }}</div>
          <div class="meta">
            <span class="status" :class="`status--${a.status}`">{{ STATUS[a.status] }}</span> {{ masaBerlaku(a) }}
          </div>
          <div class="kartu-alasan">{{ a.alasan }}</div>
          <div class="kartu-kaki">Diberikan {{ tanggalSingkat(a.created_at) }} oleh {{ a.created_by || '-' }}</div>
        </v-card>
      </div>
      <div v-if="tab === 'penerima' && tersaring.length > batas" class="text-center py-3">
        <v-btn variant="text" color="#B8890F" @click="batas += 60">Tampilkan lagi ({{ tersaring.length - batas }})</v-btn>
      </div>
    </div>
  </template>

  <!-- ===== Jenis ===== -->
  <template v-else-if="tab === 'jenis'">
    <v-progress-linear v-if="memuat" indeterminate color="primary" class="mb-2" />
    <div v-isi-layar class="baba-gulir">
      <div v-if="!memuat && !jenis.length" class="kosong">
        <v-icon size="40">mdi-medal-outline</v-icon>
        <p>Belum ada jenis apresiasi. Tekan Tambah jenis untuk membuat gelar pertama.</p>
      </div>
      <div class="kartu-grid">
        <v-card v-for="j in jenis" :key="j.id" class="kartu" :class="{ pudar: !j.aktif }" variant="outlined">
          <div class="kartu-atas">
            <LencanaApresiasi :daftar="[j]" />
            <b class="kartu-jenis">{{ j.nama }}</b>
            <v-spacer />
            <v-btn size="small" variant="text" icon="mdi-pencil" color="#B8890F" :aria-label="`Ubah ${j.nama}`" @click="bukaJenis(j)" />
            <v-btn v-if="!j.pernah_diberikan" size="small" variant="text" icon="mdi-delete" color="error" :aria-label="`Hapus ${j.nama}`" @click="jenisDihapus = j" />
          </div>
          <div v-if="j.keterangan" class="mt-1">{{ j.keterangan }}</div>
          <div class="meta">Boleh diterima: {{ namaJabatan(j) }}</div>
          <div class="meta">{{ j.jumlah_penerima }} penerima saat ini<template v-if="!j.aktif"> · <span class="status status--berakhir">Nonaktif</span> tidak bisa diberikan lagi</template></div>
        </v-card>
      </div>
    </div>
  </template>

  <!-- ===== Riwayat ===== -->
  <template v-else>
    <v-progress-linear v-if="memuatRiwayat_" indeterminate color="primary" class="mb-2" />
    <div v-isi-layar class="baba-gulir">
      <div v-if="!memuatRiwayat_ && !riwayat.length" class="kosong"><p>Belum ada riwayat.</p></div>
      <div v-for="r in riwayat" :key="r.id" class="riwayat-baris">
        <span class="aksi" :class="`aksi--${r.aksi}`">{{ r.aksi === 'beri' ? 'Diberi' : 'Dicabut' }}</span>
        <div class="riwayat-isi">
          <div><b>{{ r.jenis_nama }}</b> · {{ r.user_nama }} ({{ r.user_jabatan || '-' }} {{ r.user_no_id || '-' }})</div>
          <div class="meta">{{ String(r.created_at).slice(0, 16).replace('T', ' ') }} oleh {{ r.oleh_nama || '-' }} · {{ masaBerlaku(r) }}</div>
          <div v-if="r.alasan" class="meta">{{ r.alasan }}</div>
        </div>
      </div>
    </div>
  </template>

  <!-- Dialog Beri Apresiasi -->
  <v-dialog v-model="dialogBeri" max-width="560" scrollable :fullscreen="$vuetify.display.xs">
    <v-card>
      <v-card-title class="d-flex align-center">Beri Apresiasi<v-spacer /><v-btn icon="mdi-close" variant="text" aria-label="Tutup" @click="dialogBeri = false" /></v-card-title>
      <v-card-text>
        <v-autocomplete v-model="form.user_id" :items="akunItems" item-title="label" item-value="id" no-filter clearable
          :loading="memuatAkun" label="Member" variant="outlined" density="comfortable" class="mb-3" prepend-inner-icon="mdi-account"
          hint="Cari nama, No ID, username, atau BP-xxxxx" persistent-hint @update:search="cariAkun" />
        <v-select v-model="form.jenis_id" :items="jenisItems" item-title="nama" item-value="id" label="Jenis apresiasi" variant="outlined"
          density="comfortable" class="mb-3" prepend-inner-icon="mdi-medal" no-data-text="Belum ada jenis apresiasi yang aktif"
          :item-props="(j) => ({ disabled: j.disabled, subtitle: j.sebab })" hide-details />
        <v-alert v-if="jenisTidakCocok" type="warning" variant="tonal" density="compact" class="mb-3">
          {{ jenisTerpilih.nama }} hanya untuk {{ namaJabatan(jenisTerpilih) }}. Pilih jenis lain.
        </v-alert>
        <div class="tanggal-grid mb-3">
          <v-text-field v-model="form.mulai" type="date" label="Mulai" variant="outlined" density="comfortable" hide-details />
          <v-text-field v-model="form.berakhir" type="date" label="Berakhir (opsional)" :min="form.mulai" variant="outlined" density="comfortable"
            hint="Kosong = seterusnya" persistent-hint persistent-placeholder />
        </div>
        <v-textarea v-model="form.alasan" label="Alasan" variant="outlined" density="comfortable" rows="2" auto-grow counter="500" maxlength="500"
          hint="Dibaca oleh penerima di Profil dan loncengnya" persistent-hint />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="dialogBeri = false">Batal</v-btn>
        <v-btn color="primary" variant="flat" :loading="menyimpan" :disabled="!bisaBeri" @click="simpanBeri">Simpan</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Rincian penerima (dari Bagan) -->
  <v-dialog :model-value="!!rincian" max-width="440" @update:model-value="rincian = null">
    <v-card v-if="rincian">
      <v-card-title class="d-flex align-center">Rincian penerima<v-spacer /><v-btn icon="mdi-close" variant="text" aria-label="Tutup" @click="rincian = null" /></v-card-title>
      <v-card-text>
        <div class="kartu-atas"><LencanaApresiasi :daftar="[rincian.jenis]" /><b class="kartu-jenis">{{ rincian.jenis.nama }}</b></div>
        <div class="kartu-nama">{{ rincian.nama }}</div>
        <div class="meta">{{ rincian.jabatan || '-' }} · {{ rincian.no_id || 'tanpa No ID' }} · {{ rincian.cabang || '-' }} · {{ noMember(rincian.user_id) }}</div>
        <div class="meta"><span class="status" :class="`status--${rincian.status}`">{{ STATUS[rincian.status] }}</span> {{ masaBerlaku(rincian) }}</div>
        <div class="kartu-alasan">{{ rincian.alasan }}</div>
        <div class="kartu-kaki">Diberikan {{ tanggalSingkat(rincian.created_at) }} oleh {{ rincian.created_by || '-' }}</div>
      </v-card-text>
      <v-card-actions>
        <v-btn variant="text" color="error" prepend-icon="mdi-medal-outline" @click="bukaCabut(rincian); rincian = null">Cabut</v-btn>
        <v-spacer />
        <v-btn variant="text" @click="rincian = null">Tutup</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Dialog Cabut -->
  <v-dialog v-model="dialogCabut" max-width="480">
    <v-card v-if="dicabut">
      <v-card-title>Cabut apresiasi?</v-card-title>
      <v-card-text>
        <p class="mb-3"><b>{{ dicabut.jenis.nama }}</b> milik <b>{{ dicabut.nama }}</b> dicabut dan lencananya hilang dari semua menu.
          Jabatan strukturnya tidak berubah.</p>
        <v-textarea v-model="alasanCabut" label="Alasan" variant="outlined" density="comfortable" rows="2" auto-grow maxlength="500"
          hint="Dikirim ke member lewat lonceng" persistent-hint />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="dialogCabut = false">Batal</v-btn>
        <v-btn color="error" variant="flat" :loading="menyimpan" :disabled="!alasanCabut.trim()" @click="simpanCabut">Cabut</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Dialog Jenis -->
  <v-dialog v-model="dialogJenis" max-width="600" scrollable :fullscreen="$vuetify.display.xs">
    <v-card>
      <v-card-title class="d-flex align-center">{{ fj.id ? 'Ubah jenis' : 'Tambah jenis' }}<v-spacer /><v-btn icon="mdi-close" variant="text" aria-label="Tutup" @click="dialogJenis = false" /></v-card-title>
      <v-card-text>
        <v-text-field v-model="fj.nama" label="Nama apresiasi" maxlength="60" counter="60" variant="outlined" density="comfortable" class="mb-1" />
        <v-text-field v-model="fj.singkatan" label="Singkatan (tampil di lencana)" maxlength="12" counter="12" variant="outlined" density="comfortable" class="mb-1" />
        <div class="pilih-label">Ikon</div>
        <div class="pilih-baris mb-3">
          <button v-for="i in pilihan.ikon" :key="i" type="button" class="pilih-ikon" :class="{ aktif: fj.ikon === i }" :aria-label="`Ikon ${i.slice(4)}`" @click="fj.ikon = i"><v-icon size="20">{{ i }}</v-icon></button>
        </div>
        <div class="pilih-label">Warna</div>
        <div class="pilih-baris mb-3">
          <button v-for="w in pilihan.warna" :key="w" type="button" class="pilih-warna" :class="{ aktif: fj.warna === w }"
            :style="{ background: `var(--baba-apr-${w})` }" :aria-label="`Warna ${w}`" :title="w" @click="fj.warna = w" />
        </div>
        <div class="contoh mb-3">Contoh lencana: <LencanaApresiasi :daftar="[{ id: 0, nama: fj.nama, singkatan: (fj.singkatan || 'CONTOH').toUpperCase(), ikon: fj.ikon, warna: fj.warna }]" /></div>
        <v-select v-model="fj.untuk_jabatan" :items="pilihan.jabatan" item-title="name" item-value="id" multiple chips closable-chips clearable
          label="Jabatan yang boleh menerima" variant="outlined" density="comfortable" class="mb-3" persistent-placeholder
          placeholder="Semua jabatan" hint="Kosong = semua jabatan. Penerima lama tidak berubah bila batas ini diubah." persistent-hint />
        <v-textarea v-model="fj.keterangan" label="Keterangan (opsional)" rows="2" auto-grow maxlength="255" variant="outlined" density="comfortable" hide-details class="mb-3" />
        <v-text-field v-model.number="fj.urutan" type="number" min="0" max="999" label="Urutan" hint="Angka kecil tampil lebih dulu di samping nama" persistent-hint variant="outlined" density="comfortable" class="mb-1" />
        <v-switch v-model="fj.aktif" color="#B8890F" density="compact" hide-details :label="fj.aktif ? 'Aktif: bisa diberikan' : 'Nonaktif: tidak bisa diberikan lagi, penerima lama tetap'" />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="dialogJenis = false">Batal</v-btn>
        <v-btn color="primary" variant="flat" :loading="menyimpan" :disabled="!fj.nama.trim() || !fj.singkatan.trim()" @click="simpanJenis">Simpan</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Dialog Hapus jenis -->
  <v-dialog :model-value="!!jenisDihapus" max-width="420" @update:model-value="jenisDihapus = null">
    <v-card v-if="jenisDihapus">
      <v-card-title>Hapus jenis?</v-card-title>
      <v-card-text><b>{{ jenisDihapus.nama }}</b> belum pernah diberikan, jadi bisa dihapus.</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="jenisDihapus = null">Batal</v-btn>
        <v-btn color="error" variant="flat" :loading="menyimpan" @click="hapusJenis">Hapus</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-snackbar v-model="snack.show" :color="snack.color" :timeout="5000">{{ snack.text }}</v-snackbar>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import Cookies from "js-cookie";
import { API_URL } from "@/config";
import Breadcrumb from "@/components/ui/Breadcrumb.vue";
import FilterDaftar from "@/components/ui/FilterDaftar.vue";
import BaganApresiasi from "@/components/apresiasi/BaganApresiasi.vue";
import LencanaApresiasi from "@/components/ui/LencanaApresiasi.vue";
import { noMember, idDariNoMember } from "@/utils/noMember";
import { bolehUntuk, masaBerlaku, muatApresiasi, tanggalSingkat } from "@/utils/apresiasi";

const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 60000 });
api.interceptors.request.use((cfg) => {
  cfg.headers.Authorization = `Bearer ${Cookies.get("token") || localStorage.getItem("token")}`;
  cfg.headers.Accept = "application/json";
  return cfg;
});

const route = useRoute();
const router = useRouter();
const snack = reactive({ show: false, text: "", color: "success" });
const toast = (text, color = "success") => Object.assign(snack, { show: true, text, color });
const pesanError = (e, cadangan) => e?.response?.data?.message || cadangan;
const debounce = (fn, ms = 350) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

const STATUS = { berlaku: "Berlaku", akan: "Belum mulai", berakhir: "Berakhir" };
const tab = ref("penerima");
const memuat = ref(false);
const menyimpan = ref(false);

/* ---------- Data ---------- */
const penerimaMentah = ref([]);
const jenis = ref([]);
const pilihan = reactive({ ikon: [], warna: [], jabatan: [] });
const petaJenis = computed(() => Object.fromEntries(jenis.value.map((j) => [j.id, j])));
const penerima = computed(() => penerimaMentah.value.filter((a) => petaJenis.value[a.jenis_id]).map((a) => ({ ...a, jenis: petaJenis.value[a.jenis_id] })));
const jumlahBerlaku = computed(() => penerima.value.filter((a) => a.status === "berlaku").length);
const namaJabatan = (j) => (j.untuk_jabatan.length
  ? pilihan.jabatan.filter((t) => j.untuk_jabatan.includes(String(t.id))).map((t) => t.name).join(", ") : "semua jabatan");

async function muat() {
  memuat.value = true;
  try {
    const [j, p] = await Promise.all([api.get("/apresiasi/jenis"), api.get("/apresiasi")]);
    jenis.value = j.data.data;
    Object.assign(pilihan, { ikon: j.data.ikon, warna: j.data.warna, jabatan: j.data.jabatan });
    penerimaMentah.value = p.data.data;
  } catch (e) {
    toast(pesanError(e, "Gagal memuat jabatan apresiasi"), "error");
  } finally {
    memuat.value = false;
  }
}
/** Setelah perubahan: daftar ini, lencana di menu lain, dan riwayat bila sudah dibuka. */
function segarkan() {
  muatApresiasi(true);
  if (riwayat.value.length) muatRiwayat();
  return muat();
}

/* ---------- Saringan Penerima ---------- */
const cari = ref("");
const saringJenis = ref(null);
const saringCabang = ref("");
const saringStatus = ref("berlaku");
const batas = ref(60);
watch([cari, saringJenis, saringCabang, saringStatus], () => { batas.value = 60; });
const cocokCari = (a) => {
  const q = cari.value.toLowerCase().trim();
  return !q || a.user_id === idDariNoMember(q) || [a.nama, a.no_id].some((x) => String(x || "").toLowerCase().includes(q));
};
const cocokCabang = (a) => !saringCabang.value || a.cabang === saringCabang.value;
const cocokStatus = (a) => saringStatus.value === "semua" || a.status === saringStatus.value;
const dasar = computed(() => penerima.value.filter((a) => cocokCari(a) && cocokCabang(a)));
const tersaring = computed(() => dasar.value.filter((a) => cocokStatus(a) && (!saringJenis.value || a.jenis_id === Number(saringJenis.value))));
const daftarStatus = computed(() => [...Object.entries(STATUS).map(([value, label]) => ({ value, label, jumlah: dasar.value.filter((a) => a.status === value).length })),
  { value: "semua", label: "Semua", jumlah: dasar.value.length }]);
const daftarJenis = computed(() => jenis.value
  .map((j) => ({ id: j.id, name: j.nama, jumlah: dasar.value.filter((a) => a.jenis_id === j.id && cocokStatus(a)).length }))
  .filter((j) => j.jumlah || j.id === Number(saringJenis.value)));
const daftarCabang = computed(() => [...new Set(penerima.value.map((a) => a.cabang).filter(Boolean))].sort());

/* ---------- Bagan: akar = jenis, cabang = penerimanya ---------- */
const rincian = ref(null);
const urutanJabatan = computed(() => pilihan.jabatan.map((t) => String(t.id))); // urut jenjang dari backend
const kelompokBagan = computed(() => jenis.value
  .map((j) => ({ jenis: j, daftar: tersaring.value.filter((a) => a.jenis_id === j.id) }))
  .filter((k) => k.daftar.length));

/* ---------- Beri ---------- */
const hariIni = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const dialogBeri = ref(false);
const form = reactive({ user_id: null, jenis_id: null, mulai: "", berakhir: "", alasan: "" });
const akunItems = ref([]);
const memuatAkun = ref(false);
const labelAkun = (u) => `${u.no_id || "tanpa No ID"} · ${u.nama} — ${u.jabatan || "-"} · ${u.cabang || "-"}`;
const akunTerpilih = computed(() => akunItems.value.find((u) => u.id === form.user_id));
const jenisTerpilih = computed(() => petaJenis.value[form.jenis_id]);
const jenisTidakCocok = computed(() => !!(akunTerpilih.value && jenisTerpilih.value && !bolehUntuk(jenisTerpilih.value, akunTerpilih.value.mvo_type_id)));
// Jenis yang tidak cocok dengan jabatan member tetap terlihat, tetapi tidak bisa dipilih (dengan sebabnya)
const jenisItems = computed(() => jenis.value.filter((j) => j.aktif).map((j) => {
  const cocok = !akunTerpilih.value || bolehUntuk(j, akunTerpilih.value.mvo_type_id);
  return { ...j, disabled: !cocok, sebab: cocok ? undefined : `Hanya untuk ${namaJabatan(j)}` };
}));
const bisaBeri = computed(() => form.user_id && form.jenis_id && form.mulai && form.alasan.trim() && !jenisTidakCocok.value);

async function ambilAkun(params) {
  memuatAkun.value = true;
  try {
    const { data } = await api.get("/apresiasi/cari-akun", { params });
    const baru = data.data.map((u) => ({ ...u, label: labelAkun(u) }));
    const terpilih = akunTerpilih.value; // tetap di daftar supaya labelnya tampil
    akunItems.value = terpilih && !baru.some((u) => u.id === terpilih.id) ? [terpilih, ...baru] : baru;
  } catch (e) {
    toast(pesanError(e, "Gagal mencari member"), "error");
  } finally {
    memuatAkun.value = false;
  }
}
const cariAkun = debounce((q) => {
  if (q && akunTerpilih.value?.label === q) return;
  ambilAkun({ q: q || "" });
});
async function bukaBeri(userId = null) {
  Object.assign(form, { user_id: null, jenis_id: null, mulai: hariIni(), berakhir: "", alasan: "" });
  dialogBeri.value = true;
  await ambilAkun(userId ? { id: userId } : { q: "" });
  if (userId && akunItems.value.some((u) => u.id === userId)) form.user_id = userId;
}
async function kirim(aksi, gagal) {
  menyimpan.value = true;
  try {
    const { data } = await aksi();
    toast(data.message);
    segarkan();
    return true;
  } catch (e) {
    toast(pesanError(e, gagal), "error");
    return false;
  } finally {
    menyimpan.value = false;
  }
}
async function simpanBeri() {
  if (await kirim(() => api.post("/apresiasi", { ...form, berakhir: form.berakhir || null }), "Gagal memberi apresiasi")) {
    dialogBeri.value = false;
    if (tab.value !== "bagan") tab.value = "penerima";
  }
}

/* ---------- Cabut ---------- */
const dialogCabut = ref(false);
const dicabut = ref(null);
const alasanCabut = ref("");
function bukaCabut(a) {
  dicabut.value = a;
  alasanCabut.value = "";
  dialogCabut.value = true;
}
async function simpanCabut() {
  if (await kirim(() => api.delete(`/apresiasi/${dicabut.value.id}`, { data: { alasan: alasanCabut.value } }), "Gagal mencabut apresiasi")) dialogCabut.value = false;
}

/* ---------- Jenis ---------- */
const dialogJenis = ref(false);
const jenisDihapus = ref(null);
const JENIS_BARU = { id: null, nama: "", singkatan: "", ikon: "mdi-medal", warna: "emas", untuk_jabatan: [], keterangan: "", urutan: 0, aktif: true };
const fj = reactive({ ...JENIS_BARU });
function bukaJenis(j = null) {
  Object.assign(fj, JENIS_BARU, j ? { ...j, keterangan: j.keterangan || "" } : { urutan: jenis.value.length + 1 });
  fj.untuk_jabatan = [...(j?.untuk_jabatan || [])];
  dialogJenis.value = true;
}
async function simpanJenis() {
  const { nama, singkatan, ikon, warna, untuk_jabatan, keterangan, urutan, aktif } = fj;
  const isi = { nama, singkatan, ikon, warna, untuk_jabatan, keterangan, urutan: urutan || 0, aktif };
  if (await kirim(() => (fj.id ? api.put(`/apresiasi/jenis/${fj.id}`, isi) : api.post("/apresiasi/jenis", isi)), "Gagal menyimpan jenis")) dialogJenis.value = false;
}
async function hapusJenis() {
  if (await kirim(() => api.delete(`/apresiasi/jenis/${jenisDihapus.value.id}`), "Gagal menghapus jenis")) jenisDihapus.value = null;
}

/* ---------- Riwayat ---------- */
const riwayat = ref([]);
const memuatRiwayat_ = ref(false);
async function muatRiwayat() {
  memuatRiwayat_.value = true;
  try {
    riwayat.value = (await api.get("/apresiasi/riwayat")).data.data;
  } catch (e) {
    toast(pesanError(e, "Gagal memuat riwayat"), "error");
  } finally {
    memuatRiwayat_.value = false;
  }
}

onMounted(async () => {
  await muat();
  // Pintasan dari Verifikasi ID: /admin/jabatan-apresiasi?beri=<id akun>
  const id = Number(route.query.beri);
  if (id) {
    router.replace({ path: route.path });
    bukaBeri(id);
  }
});
</script>

<style scoped>
.kartu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
  gap: 12px;
}

.kartu {
  padding: 10px 14px 12px;
  background: var(--baba-surface);
  border-color: var(--baba-gold);
}

.kartu.pudar {
  border-color: var(--baba-border);
}

.kartu-atas {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
}

.kartu-jenis {
  min-width: 0;
  overflow-wrap: anywhere;
}

.kartu-nama {
  margin-top: 4px;
  font-weight: 700;
}

.meta {
  font-size: 0.82rem;
  color: var(--baba-muted);
  overflow-wrap: anywhere;
}

.kartu-alasan {
  margin-top: 6px;
  font-size: 0.88rem;
  font-style: italic;
  overflow-wrap: anywhere;
}

.kartu-kaki {
  margin-top: 6px;
  font-size: 0.75rem;
  color: var(--baba-muted);
}

.status,
.aksi {
  display: inline-block;
  flex-shrink: 0;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  border: 1px solid var(--baba-border);
}

.status--berlaku,
.aksi--beri {
  border-color: var(--baba-gold);
  background: var(--baba-gold-soft);
  color: var(--baba-gold-dark);
}

.aksi--cabut {
  border-color: var(--baba-danger);
  color: var(--baba-danger);
}

.kosong {
  text-align: center;
  padding: 32px 0;
  color: var(--baba-muted);
}

.riwayat-baris {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 10px 4px;
  border-bottom: 1px solid var(--baba-border);
}

.riwayat-isi {
  min-width: 0;
  overflow-wrap: anywhere;
}

.tanggal-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: start;
  gap: 12px;
}

.pilih-label {
  margin-bottom: 4px;
  font-size: 0.8rem;
  color: var(--baba-muted);
}

.pilih-baris {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pilih-ikon,
.pilih-warna {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: 1px solid var(--baba-border);
}

.pilih-ikon.aktif {
  background: var(--baba-ink);
  color: var(--baba-gold);
}

.pilih-warna.aktif {
  outline: 3px solid var(--baba-ink);
  outline-offset: 2px;
}

.contoh {
  font-size: 0.88rem;
}
</style>
