<template>
  <!-- Pratinjau Mutasi: orang berjabatan apresiasi yang jabatannya berubah. Hanya keterangan (tidak menghalangi simpan):
       apresiasi melekat pada orangnya dan tidak dicabut otomatis. -->
  <div v-if="daftar.length" class="kap">
    <div v-for="d in daftar.slice(0, 5)" :key="d.id" class="kap-baris" :class="{ 'kap-luar': d.luar.length }">
      <v-icon size="18">{{ d.luar.length ? 'mdi-alert' : 'mdi-medal' }}</v-icon>
      <div class="kap-teks">
        <b>{{ d.nama }}</b> <LencanaApresiasi :user-id="d.id" :maks="3" />
        <div v-if="d.luar.length">
          {{ d.luar.map((a) => `${a.nama} hanya untuk ${a.untuk_nama}`).join('; ') }}, sedangkan jabatan barunya {{ d.jabatan }}.
          Apresiasi tetap ikut orangnya dan tidak dicabut otomatis<template v-if="superadmin">; cabut di menu Jabatan Apresiasi bila perlu</template>.
        </div>
        <div v-else>Apresiasi ikut orangnya ke jabatan baru {{ d.jabatan }}.</div>
      </div>
    </div>
    <div v-if="daftar.length > 5" class="kap-lagi">… dan {{ daftar.length - 5 }} penerima apresiasi lain yang jabatannya berubah.</div>
  </div>
</template>

<script setup>
import { computed, onMounted } from "vue";
import LencanaApresiasi from "@/components/ui/LencanaApresiasi.vue";
import { bolehUntuk, lencanaMilik, muatApresiasi } from "@/utils/apresiasi";

const props = defineProps({ baris: { type: Array, default: () => [] } }); // baris pratinjau (POST /mutasi/pratinjau)
const superadmin = localStorage.getItem("mvo_type_id") === "superadmin";

// Yang di luar batas jabatan apresiasinya ditampilkan lebih dulu
const daftar = computed(() => props.baris
  .filter((b) => !b.kosong && b.jabatan_lama !== b.jabatan_baru && lencanaMilik(b.id).length)
  .map((b) => ({ id: b.id, nama: b.nama, jabatan: b.jabatan_baru, luar: lencanaMilik(b.id).filter((a) => !bolehUntuk(a, b.mvo_type_id)) }))
  .sort((a, b) => b.luar.length - a.luar.length));
onMounted(() => muatApresiasi());
</script>

<style scoped>
.kap {
  display: grid;
  gap: 6px;
  margin-bottom: 8px;
}

.kap-baris {
  display: flex;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 0.85rem;
  line-height: 1.45;
  background: var(--baba-gold-soft);
  color: var(--baba-text);
}

.kap-luar {
  border: 1px solid var(--baba-danger);
  background: var(--baba-surface);
}

.kap-luar > .v-icon {
  color: var(--baba-danger);
}

.kap-teks {
  min-width: 0;
  overflow-wrap: anywhere;
}

.kap-lagi {
  font-size: 0.82rem;
  color: var(--baba-muted);
}
</style>
