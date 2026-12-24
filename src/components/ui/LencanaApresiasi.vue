<template>
  <!-- Lencana Jabatan Apresiasi. Pakai :user-id (dibaca dari utils/apresiasi.js) atau :daftar (jenis langsung).
       Tidak menampilkan apa pun bila akun tidak punya apresiasi. maks = jumlah lencana sebelum diringkas "+n". -->
  <span v-if="semua.length" class="lap" :title="semua.map((a) => a.nama).join(', ')">
    <span v-for="a in tampil" :key="a.id" class="lap-chip" :class="`lap--${a.warna}`">
      <v-icon size="12">{{ a.ikon }}</v-icon>{{ a.singkatan }}
    </span>
    <span v-if="semua.length > tampil.length" class="lap-lagi">+{{ semua.length - tampil.length }}</span>
  </span>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { lencanaMilik, muatApresiasi } from "@/utils/apresiasi";

const props = defineProps({
  userId: [Number, String],
  daftar: Array,
  maks: { type: Number, default: 2 },
});
const semua = computed(() => props.daftar || lencanaMilik(props.userId));
const tampil = computed(() => semua.value.slice(0, props.maks));
onMounted(() => { if (!props.daftar) muatApresiasi(); });
</script>

<style scoped>
.lap {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  vertical-align: middle;
}

.lap-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 7px 1px 5px;
  border-radius: 999px;
  font-size: 0.65rem;
  font-weight: 800;
  line-height: 1.5;
  letter-spacing: 0.03em;
  white-space: nowrap;
  color: #fff;
  background: var(--baba-ink);
}

.lap-lagi {
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--baba-gold-dark);
}

.lap--emas { background: var(--baba-apr-emas); color: var(--baba-ink); }
.lap--merah { background: var(--baba-apr-merah); }
.lap--oranye { background: var(--baba-apr-oranye); }
.lap--ungu { background: var(--baba-apr-ungu); }
.lap--biru { background: var(--baba-apr-biru); }
.lap--tosca { background: var(--baba-apr-tosca); }
.lap--hijau { background: var(--baba-apr-hijau); }
.lap--pink { background: var(--baba-apr-pink); }
</style>
