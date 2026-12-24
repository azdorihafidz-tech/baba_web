<template>
  <!-- Bagan Jabatan Apresiasi: akar = jenis, cabang = penerimanya. Garis = "menerima apresiasi ini", bukan upline/downline.
       Sebaris bila muat; bila tidak, penerima dibagi ke beberapa kolom dengan garis di sisi kiri (HP: satu kolom). -->
  <div ref="wadah" class="bagan">
    <section v-for="k in susunan" :key="k.jenis.id" class="pohon" :class="{ 'pohon--kiri': k.terbuka && k.kolom.length === 1 && !k.sebaris }">
      <button type="button" class="akar" :style="{ '--warna': `var(--baba-apr-${k.jenis.warna})`, '--teks': k.jenis.warna === 'emas' ? 'var(--baba-ink)' : '#fff' }"
        :aria-expanded="k.terbuka" @click="tutup[k.jenis.id] = k.terbuka">
        <span class="akar-ikon"><v-icon size="22">{{ k.jenis.ikon }}</v-icon></span>
        <span class="akar-teks">
          <b>{{ k.jenis.nama }}</b>
          <small>{{ k.jumlah }} penerima<template v-if="!k.jenis.aktif"> · nonaktif</template></small>
        </span>
        <v-icon size="18">{{ k.terbuka ? "mdi-chevron-up" : "mdi-chevron-down" }}</v-icon>
      </button>

      <template v-if="k.terbuka">
        <div class="batang" />
        <div class="cabang" :class="k.sebaris ? 'cabang--sebaris' : 'cabang--kolom'">
          <div v-for="(isi, i) in k.kolom" :key="i" class="kolom">
            <div v-for="a in isi" :key="a.id" class="sel">
              <button type="button" class="orang" :class="[`jab-${String(a.jabatan || '').toLowerCase()}`, { pudar: a.status !== 'berlaku' }]" @click="$emit('pilih', a)">
                <span class="inisial">{{ inisial(a.nama) }}</span>
                <span class="orang-teks">
                  <span class="orang-kursi">{{ a.jabatan || "-" }} · {{ a.no_id || "tanpa No ID" }}</span>
                  <b class="orang-nama">{{ a.nama }}</b>
                  <span class="orang-meta">{{ a.cabang || "-" }} · {{ masaBerlaku(a) }}</span>
                  <span v-if="a.status !== 'berlaku'" class="orang-meta">{{ a.status === "akan" ? "Belum mulai" : "Berakhir" }}</span>
                </span>
              </button>
            </div>
          </div>
        </div>
        <v-btn v-if="k.sisa" class="mt-3" variant="text" color="#B8890F" @click="batas[k.jenis.id] = (batas[k.jenis.id] || BATAS) + BATAS">Tampilkan lagi ({{ k.sisa }})</v-btn>
      </template>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { masaBerlaku } from "@/utils/apresiasi";

const props = defineProps({
  kelompok: { type: Array, default: () => [] }, // [{ jenis, daftar: [penerima] }]
  urutanJabatan: { type: Array, default: () => [] }, // id tbl_mvo_type (teks) urut jenjang
});
defineEmits(["pilih"]);

const LEBAR_KOLOM = 236; // lebar kartu terkecil yang masih enak dibaca + jaraknya
const BATAS = 60;
const wadah = ref(null);
const lebar = ref(0);
const tutup = reactive({}); // { [jenisId]: true } = cabangnya ditutup
const batas = reactive({});

let pengamat = null;
onMounted(() => {
  lebar.value = wadah.value.clientWidth;
  pengamat = new ResizeObserver(([e]) => { lebar.value = e.contentRect.width; });
  pengamat.observe(wadah.value);
});
onBeforeUnmount(() => pengamat?.disconnect());

const inisial = (nama) => String(nama || "?").trim().split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();
const jenjang = (a) => { const i = props.urutanJabatan.indexOf(String(a.mvo_type_id)); return i < 0 ? 99 : i; };
const urut = (a, b) => jenjang(a) - jenjang(b)
  || String(a.no_id || "").localeCompare(String(b.no_id || ""), "id", { numeric: true })
  || String(a.nama).localeCompare(String(b.nama), "id");

const susunan = computed(() => {
  const muat = Math.max(1, Math.floor(lebar.value / LEBAR_KOLOM));
  return props.kelompok.map(({ jenis, daftar }) => {
    const tampil = [...daftar].sort(urut).slice(0, batas[jenis.id] || BATAS);
    const n = Math.min(muat, tampil.length);
    // Dibaca ke kanan lalu ke bawah: orang ke-i masuk kolom i % n
    const kolom = Array.from({ length: n }, (_, c) => tampil.filter((_, i) => i % n === c));
    return { jenis, jumlah: daftar.length, sisa: daftar.length - tampil.length, kolom, sebaris: tampil.length <= muat, terbuka: !tutup[jenis.id] };
  });
});
</script>

<style scoped>
.bagan {
  --garis: 2px solid var(--baba-gold);
  --turun: 22px;
  padding: 4px 2px 12px;
}

.pohon {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pohon + .pohon {
  margin-top: 22px;
  padding-top: 22px;
  border-top: 1px dashed var(--baba-border);
}

/* Akar */
.akar {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 100%;
  padding: 10px 14px 10px 10px;
  border-radius: var(--baba-radius);
  text-align: left;
  color: #fff;
  background: var(--baba-ink);
  box-shadow: var(--baba-shadow);
}

.akar-ikon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  color: var(--teks);
  background: var(--warna);
}

.akar-teks {
  display: grid;
  min-width: 0;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.akar-teks small {
  color: var(--baba-gold-light);
}

.batang {
  height: var(--turun);
  border-left: var(--garis);
}

.cabang {
  display: flex;
  width: 100%;
}

.sel {
  position: relative;
}

.sel::before,
.sel::after,
.kolom::before {
  content: "";
  position: absolute;
}

/* Sebaris: garis mendatar di atas, turun ke tengah setiap kartu */
.cabang--sebaris {
  justify-content: center;
}

.cabang--sebaris .kolom {
  flex: 0 1 280px;
  min-width: 0;
}

.cabang--sebaris .sel {
  padding: var(--turun) 8px 0;
}

.cabang--sebaris .sel::before {
  top: 0;
  left: 0;
  right: 0;
  border-top: var(--garis);
}

.cabang--sebaris .kolom:first-child .sel::before {
  left: calc(50% - 1px);
}

.cabang--sebaris .kolom:last-child .sel::before {
  right: calc(50% - 1px);
}

.cabang--sebaris .kolom:only-child .sel::before {
  display: none;
}

.cabang--sebaris .sel::after {
  top: 0;
  left: calc(50% - 1px);
  height: var(--turun);
  border-left: var(--garis);
}

/* Beberapa kolom: garis tegak di kiri kolom, siku ke setiap kartu */
.cabang--kolom {
  gap: 16px;
}

.cabang--kolom .kolom {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  padding-top: 6px;
}

.cabang--kolom .kolom::before {
  top: 0;
  left: 0;
  right: -16px;
  border-top: var(--garis);
}

.cabang--kolom .kolom:last-child::before {
  right: auto;
  width: 2px;
}

.cabang--kolom .sel {
  padding: 6px 0 6px 20px;
}

.cabang--kolom .sel::before {
  top: 0;
  bottom: 0;
  left: 0;
  border-left: var(--garis);
}

.cabang--kolom .sel:first-child::before {
  top: -6px;
}

.cabang--kolom .sel:last-child::before {
  bottom: 50%;
}

.cabang--kolom .sel::after {
  top: calc(50% - 1px);
  left: 0;
  width: 20px;
  border-top: var(--garis);
}

/* Satu kolom (HP): akar di kiri, garisnya langsung menyambung ke bawah */
.pohon--kiri {
  align-items: stretch;
}

.pohon--kiri .batang {
  height: 10px;
}

.pohon--kiri .batang,
.pohon--kiri .cabang {
  margin-left: 20px;
  width: auto;
}

/* Penerima */
.orang {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--baba-border);
  border-left: 4px solid currentColor;
  border-radius: 12px;
  text-align: left;
  background: var(--baba-surface);
  box-shadow: var(--baba-shadow);
  transition: box-shadow 0.15s;
}

.orang:hover {
  box-shadow: 0 4px 16px rgba(20, 20, 20, 0.14);
}

.orang.pudar {
  border-style: dashed;
  border-left-style: solid;
  opacity: 0.7;
}

.inisial {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border: 2px solid currentColor;
  border-radius: 50%;
  font-size: 0.8rem;
  font-weight: 800;
}

.orang-teks {
  display: grid;
  min-width: 0;
  line-height: 1.35;
}

.orang-kursi {
  font-size: 0.72rem;
  font-weight: 800;
}

.orang-nama {
  font-size: 0.9rem;
  color: var(--baba-text);
  overflow-wrap: anywhere;
}

.orang-meta {
  font-size: 0.74rem;
  color: var(--baba-muted);
}

.jab-tm { color: var(--baba-jab-tm); }
.jab-mvo { color: var(--baba-jab-mvo); }
.jab-regional { color: var(--baba-jab-regional); }
.jab-fo { color: var(--baba-jab-fo); }
.jab-gm { color: var(--baba-jab-gm); }
.jab-supplier { color: var(--baba-jab-supplier); }
.jab-dist { color: var(--baba-jab-dist); }
.jab-reseller { color: var(--baba-jab-reseller); }
</style>
