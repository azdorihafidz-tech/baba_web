<template>
    <v-container fluid class="pa-4">
        <!-- Loading State -->
        <v-row v-if="isLoading" justify="center">
            <v-col cols="12" class="text-center py-12">
                <v-progress-circular indeterminate size="64" color="amber"></v-progress-circular>
                <p class="text-grey-lighten-1 mt-4">Memuat data profil...</p>
            </v-col>
        </v-row>

        <!-- Main Content -->
        <v-row v-else>
            <!-- Profile Picture Section -->
            <v-col cols="12" md="4">
                <v-card color="grey-darken-4" elevation="4">
                    <v-card-text class="text-center pa-6">
                        <!-- Avatar dengan Upload Button -->
                        <div class="position-relative d-inline-block mb-4">
                            <v-avatar size="180" class="border-4 border-amber">
                                <v-img :src="fotoGagal ? defaultProfileImage : getProfileImageUrl()" :alt="userData?.nama" cover @error="onImageError">
                                    <template v-slot:placeholder>
                                        <v-row class="fill-height ma-0" align="center" justify="center">
                                            <v-progress-circular indeterminate color="amber"></v-progress-circular>
                                        </v-row>
                                    </template>
                                </v-img>
                            </v-avatar>
                            <!-- Tombol Upload Foto -->
                            <v-btn icon="mdi-camera" size="small" color="grey-darken-3" class="upload-btn"
                                title="Ganti foto profil" @click="triggerFileInput"
                                :loading="isUploadingProfilePicture">
                            </v-btn>

                            <!-- Input File Tersembunyi -->
                            <v-file-input ref="fileInput" class="d-none" accept="image/png, image/jpeg, image/jpg"
                                @change="onProfilePictureChange">
                            </v-file-input>
                        </div>

                        <!-- User Info -->
                        <h3 class="text-h5 font-weight-bold text-white mb-2">
                            {{ userData?.nama || 'Nama Tidak Tersedia' }}
                        </h3>
                        <p class="text-body-2 text-grey-lighten-1 mb-1">
                            @{{ userData?.username || 'username' }}
                        </p>

                        <v-divider class="my-4 border-opacity-25"></v-divider>

                        <!-- Quick Stats -->
                        <v-row dense class="text-center">
                            <v-col cols="6">
                                <div class="stat-item">
                                    <v-icon color="amber" size="small">mdi-store</v-icon>
                                    <p class="text-caption text-grey-lighten-1 mb-0 mt-1">Cabang</p>
                                    <p class="text-h6 font-weight-bold text-white mb-0">
                                        {{ userData?.cabang || '-' }}
                                    </p>
                                </div>
                            </v-col>
                            <v-col cols="6">
                                <div class="stat-item">
                                    <v-icon color="amber" size="small">mdi-cake-variant</v-icon>
                                    <p class="text-caption text-grey-lighten-1 mb-0 mt-1">Usia</p>
                                    <p class="text-h6 font-weight-bold text-white mb-0">
                                        {{ calculateAge() }} Tahun
                                    </p>
                                </div>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </v-col>

            <!-- Profile Details Section -->
            <v-col cols="12" md="8">
                <v-card color="grey-darken-4" elevation="8" class="profile-card">
                    <!-- Header -->
                    <v-card-title class="profile-header d-flex align-center justify-space-between"
                        :class="$vuetify.display.smAndDown ? 'pa-2' : 'pa-4 bg-grey-darken-3'">

                        <div class="d-flex align-center">
                            <v-icon icon="mdi-account-circle" color="amber" :size="$vuetify.display.smAndDown ? 16 : 20"
                                class="mr-2"></v-icon>

                            <span :class="$vuetify.display.smAndDown ? 'text-caption' : 'text-h6'"
                                class="font-weight-bold text-amber">
                                Informasi Detail Profil
                            </span>
                        </div>

                        <div class="d-flex align-center ga-1">

                            <!-- Tombol Ganti Password -->
                            <v-btn color="amber" variant="flat" :size="$vuetify.display.smAndDown ? 'x-small' : 'small'"
                                @click="dialogPassword = true">
                                <v-icon start size="16">mdi-lock-reset</v-icon>
                                <span v-if="!$vuetify.display.smAndDown">Ganti Password</span>
                            </v-btn>

                            <v-chip variant="flat" :color="isAktif ? 'success' : 'grey'"
                                :size="$vuetify.display.smAndDown ? 'x-small' : 'small'">
                                <v-icon :icon="isAktif ? 'mdi-check-circle' : 'mdi-close-circle'" size="14"
                                    class="mr-1"></v-icon>
                                {{ isAktif ? 'Aktif' : 'Tidak Aktif' }}
                            </v-chip>

                        </div>
                    </v-card-title>

                    <v-card-text class="pa-6">
                        <v-form ref="profileForm" v-model="formValid">
                            <v-row>
                                <!-- Informasi Pribadi Section -->
                                <v-col cols="12">
                                    <div class="section-wrapper mb-6">
                                        <h4 class="text-subtitle-1 font-weight-bold text-amber mb-3 section-title">
                                            <v-icon start size="small">mdi-account</v-icon>
                                            Informasi Pribadi
                                        </h4>
                                        <v-row>
                                            <v-col cols="12" md="6">
                                                <v-text-field v-model="editedData.nama" label="Nama Lengkap"
                                                    prepend-inner-icon="mdi-account" variant="outlined" color="amber"
                                                    readonly :rules="[rules.required]" bg-color="grey-darken-4"
                                                    class="profile-field" disabled></v-text-field>
                                            </v-col>

                                            <v-col cols="12" md="6">
                                                <v-text-field v-model="editedData.nama_panggilan" label="Nama Panggilan"
                                                    prepend-inner-icon="mdi-account-heart" variant="outlined"
                                                    color="amber" readonly bg-color="grey-darken-4"
                                                    class="profile-field" disabled></v-text-field>
                                            </v-col>

                                            <v-col cols="12" md="6">
                                                <v-text-field v-model="editedData.no_id" label="NO ID"
                                                    prepend-inner-icon="mdi-card-account-details" variant="outlined"
                                                    color="amber" readonly :rules="[rules.required, rules.nik]"
                                                    bg-color="grey-darken-4" class="profile-field"
                                                    disabled></v-text-field>
                                            </v-col>

                                            <!-- No. Member permanen: tidak berubah walau No ID / jabatan berubah lewat Mutasi -->
                                            <v-col cols="12" md="6">
                                                <v-text-field :model-value="noMember(editedData.id)" label="NO. MEMBER"
                                                    prepend-inner-icon="mdi-identifier" variant="outlined" color="amber"
                                                    readonly bg-color="grey-darken-4" class="profile-field"
                                                    hint="Nomor tetap akun Anda, tidak berubah walau No ID atau jabatan berubah"
                                                    persistent-hint disabled></v-text-field>
                                            </v-col>

                                            <v-col cols="12" md="6">
                                                <v-select v-model="editedData.jenis_kelamin" label="Jenis Kelamin"
                                                    prepend-inner-icon="mdi-gender-male-female" :items="genderOptions"
                                                    variant="outlined" color="amber" readonly :rules="[rules.required]"
                                                    bg-color="grey-darken-4" class="profile-field" disabled></v-select>
                                            </v-col>

                                            <v-col cols="12" md="6">
                                                <v-text-field v-model="editedData.tempat_lahir" label="Tempat Lahir"
                                                    prepend-inner-icon="mdi-map-marker" variant="outlined" color="amber"
                                                    readonly bg-color="grey-darken-4" class="profile-field"
                                                    disabled></v-text-field>
                                            </v-col>

                                            <v-col cols="12" md="6">
                                                <v-text-field v-model="editedData.tgl_lahir" label="Tanggal Lahir"
                                                    prepend-inner-icon="mdi-calendar" type="date" variant="outlined"
                                                    color="amber" readonly bg-color="grey-darken-4"
                                                    class="profile-field" disabled></v-text-field>
                                            </v-col>
                                        </v-row>
                                    </div>
                                </v-col>

                                <!-- Informasi Kontak Section -->
                                <v-col cols="12">
                                    <div class="section-wrapper mb-6">
                                        <h4 class="text-subtitle-1 font-weight-bold text-amber mb-3 section-title">
                                            <v-icon start size="small">mdi-phone</v-icon>
                                            Informasi Kontak
                                        </h4>
                                        <v-row>
                                            <v-col cols="12" md="6">
                                                <v-text-field v-model="editedData.nohp" label="No. HP / WhatsApp"
                                                    prepend-inner-icon="mdi-cellphone" variant="outlined" color="amber"
                                                    readonly :rules="[rules.required, rules.phone]"
                                                    bg-color="grey-darken-4" class="profile-field"
                                                    disabled></v-text-field>
                                            </v-col>

                                            <v-col cols="12" md="6">
                                                <v-text-field v-model="userData.username" label="Username"
                                                    prepend-inner-icon="mdi-at" variant="outlined" color="amber"
                                                    readonly bg-color="grey-darken-4" hint="Username tidak dapat diubah"
                                                    persistent-hint class="profile-field" disabled></v-text-field>
                                            </v-col>

                                            <v-col cols="12">
                                                <v-textarea v-model="editedData.alamat" label="Alamat Lengkap"
                                                    prepend-inner-icon="mdi-home-map-marker" variant="outlined"
                                                    color="amber" readonly rows="3" bg-color="grey-darken-4"
                                                    class="profile-field" disabled></v-textarea>
                                            </v-col>
                                        </v-row>
                                    </div>
                                </v-col>

                                <!-- Informasi Akun Section -->
                                <v-col cols="12">
                                    <div class="section-wrapper">
                                        <h4 class="text-subtitle-1 font-weight-bold text-amber mb-3 section-title">
                                            <v-icon start size="small">mdi-shield-account</v-icon>
                                            Informasi Akun
                                        </h4>
                                        <v-row>
                                            <v-col cols="12" md="6">
                                                <v-text-field v-model="userData.cabang" label="Cabang"
                                                    prepend-inner-icon="mdi-store" variant="outlined" color="amber"
                                                    readonly bg-color="grey-darken-4" class="profile-field"
                                                    disabled></v-text-field>
                                            </v-col>

                                            <v-col cols="12" md="6">
                                                <v-text-field
                                                    :value="isAktif ? 'Aktif' : 'Tidak Aktif'"
                                                    label="Status Akun" prepend-inner-icon="mdi-check-circle"
                                                    variant="outlined"
                                                    :color="userData.aktivasi === '1' ? 'success' : 'error'" readonly
                                                    bg-color="grey-darken-4" class="profile-field"
                                                    disabled></v-text-field>
                                            </v-col>
                                            <v-col cols="12">
                                                <v-card class="position-card" elevation="2">
                                                    <div class="d-flex align-center pa-4">
                                                        <v-avatar size="56" color="amber" class="mr-4">
                                                            <v-icon size="32" color="white">mdi-briefcase</v-icon>
                                                        </v-avatar>
                                                        <div class="flex-grow-1">
                                                            <div class="text-caption text-grey">Jabatan</div>
                                                            <div class="text-h6 font-weight-medium mt-1 text-white">
                                                                {{ jabatanLabel }}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </v-card>
                                            </v-col>

                                            <!-- Jabatan apresiasi milik sendiri (gelar penghargaan dari superadmin) -->
                                            <v-col v-if="apresiasi.length" cols="12">
                                                <v-card class="position-card" elevation="2">
                                                    <div class="pa-4">
                                                        <div class="text-caption text-grey mb-1">Jabatan Apresiasi</div>
                                                        <div v-for="a in apresiasi" :key="a.id" class="apresiasi-saya">
                                                            <div class="d-flex align-center flex-wrap ga-2">
                                                                <LencanaApresiasi :daftar="[a]" />
                                                                <span class="font-weight-medium text-white">{{ a.nama }}</span>
                                                                <span v-if="a.status !== 'berlaku'" class="text-caption text-grey">({{ a.status === 'akan' ? 'belum mulai' : 'sudah berakhir' }})</span>
                                                            </div>
                                                            <div class="text-caption text-grey-lighten-1">{{ masaBerlaku(a) }}</div>
                                                            <div class="text-body-2 text-grey-lighten-1">{{ a.alasan }}</div>
                                                        </div>
                                                    </div>
                                                </v-card>
                                            </v-col>

                                        </v-row>
                                    </div>
                                </v-col>
                            </v-row>
                        </v-form>
                    </v-card-text>
                </v-card>
            </v-col>

        </v-row>

        <!-- Snackbar -->
        <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="4000" location="top">
            {{ snackbar.text }}
            <template v-slot:actions>
                <v-btn variant="text" color="white" @click="snackbar.show = false">
                    Tutup
                </v-btn>
            </template>
        </v-snackbar>

        <!-- Dialog Ganti Password -->
        <v-dialog v-model="dialogPassword" max-width="500">
            <v-card color="grey-darken-4">
                <v-card-title class="bg-grey-darken-3 text-amber">
                    <v-icon start>mdi-lock-reset</v-icon>
                    Ganti Password
                </v-card-title>

                <v-card-text class="pa-4">
                    <v-form ref="formPassword" v-model="formPasswordValid">

                        <v-text-field v-model="passwordForm.current_password" label="Password Lama" type="password"
                            prepend-inner-icon="mdi-lock" variant="outlined" color="amber" :rules="[rules.required]"
                            class="mb-2" />

                        <v-text-field v-model="passwordForm.password" label="Password Baru" type="password"
                            prepend-inner-icon="mdi-lock-plus" variant="outlined" color="amber"
                            :rules="[rules.required, rules.minPassword]" class="mb-2" />

                        <v-text-field v-model="passwordForm.password_confirmation" label="Konfirmasi Password Baru"
                            type="password" prepend-inner-icon="mdi-lock-check" variant="outlined" color="amber"
                            :rules="[rules.required, rules.matchPassword]" />

                    </v-form>
                </v-card-text>

                <v-card-actions class="pa-4">
                    <v-spacer></v-spacer>

                    <v-btn variant="text" color="grey" @click="closePasswordDialog">
                        Batal
                    </v-btn>

                    <v-btn color="amber" :loading="isChangePasswordLoading" @click="changePassword">
                        Ganti Password
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

    </v-container>
</template>

<script>
import { API_URL, FILE_URL } from "@/config";
import axios from 'axios';
import Cookies from 'js-cookie';
import { hentikanChat } from '@/utils/chatKoneksi';
import { noMember } from '@/utils/noMember';
import { masaBerlaku } from '@/utils/apresiasi';
import LencanaApresiasi from '@/components/ui/LencanaApresiasi.vue';

export default {
    name: 'ProfilPage',
    components: { LencanaApresiasi },

    data() {
        return {
            fotoGagal: false, // foto profil gagal dimuat → pakai avatar inisial
            dialogPassword: false,
            formPasswordValid: false,
            isChangePasswordLoading: false,

            passwordForm: {
                current_password: '',
                password: '',
                password_confirmation: ''
            },
            mvoTypes: [], // tambahkan ini
            apresiasi: [], // jabatan apresiasi milik sendiri


            isLoading: true,
            formValid: false,

            userData: null,
            editedData: {},
            isUploadingProfilePicture: false,

            genderOptions: [
                { title: 'Laki-laki', value: 'L' },
                { title: 'Perempuan', value: 'P' }
            ],

            rules: {
                required: v => !!v || 'Field ini wajib diisi',

                nik: v => !v || v.length === 16 || 'NIK harus 16 digit',

                phone: v => !v || /^[0-9]{10,13}$/.test(v) || 'No. HP tidak valid',

                minPassword: v => !v || v.length >= 3 || 'Password minimal 3 karakter',

                matchPassword: v => {
                    if (!v) return 'Field ini wajib diisi';
                    return v === this.passwordForm.password || 'Konfirmasi password tidak sama';
                }
            },

            snackbar: {
                show: false,
                text: '',
                color: 'success'
            }
        };
    },

    computed: {
        // aktivasi dari API berupa angka (1), bukan teks ('1')
        isAktif() {
            return String(this.userData?.aktivasi) === '1';
        },
        defaultProfileImage() {
            return 'https://ui-avatars.com/api/?name=' +
                encodeURIComponent(this.userData?.nama || 'User') +
                '&background=d4af37&color=000&size=400';
        },
        jabatanLabel() {
            if (!this.editedData.mvo_type_id || this.mvoTypes.length === 0) return '-';
            const found = this.mvoTypes.find(m => m.id === Number(this.editedData.mvo_type_id));
            return found ? found.jabatan : '-';
        }
    },

    methods: {
        noMember,
        masaBerlaku,
        async fetchApresiasi() {
            try {
                const { data } = await axios.get(`${API_URL}/api/apresiasi/saya`, {
                    headers: { Authorization: `Bearer ${Cookies.get('token')}` }
                });
                this.apresiasi = data.data || [];
            } catch (error) {
                this.apresiasi = []; // pelengkap: profil tetap tampil tanpa bagian ini
            }
        },
        async fetchMvoTypes() {
            try {
                const token = Cookies.get('token');
                const response = await axios.get(`${API_URL}/api/mvo-type`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data?.status === 'success') {
                    this.mvoTypes = response.data.data;
                }
            } catch (error) {
            }
        },
        triggerFileInput() {
            this.$refs.fileInput.click();
        },

        async onProfilePictureChange(event) {
            const files = event.target.files;
            if (!files || files.length === 0) {
                return;
            }

            const file = files[0];

            // Validasi tipe file
            const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
            if (!allowedTypes.includes(file.type)) {
                this.showSnackbar('Format file harus PNG, JPG, atau JPEG', 'error');
                return;
            }

            // Validasi ukuran file (maksimal 2MB)
            const maxSize = 2 * 1024 * 1024;
            if (file.size > maxSize) {
                this.showSnackbar('Ukuran file maksimal 2MB', 'error');
                return;
            }

            this.isUploadingProfilePicture = true;

            const formData = new FormData();
            formData.append('path_gambar_profile', file);

            try {
                const token = Cookies.get('token');
                const userId = this.userData.id;

                if (!token || !userId) {
                    this.showSnackbar('Sesi tidak valid, silakan login kembali', 'error');
                    this.$router.push('/admin/login');
                    return;
                }

                const response = await axios.post(
                    `${API_URL}/api/user/${userId}/foto-profile`,
                    formData,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'multipart/form-data'
                        }
                    }
                );

                if (response.data && response.data.status === 'success') {
                    this.showSnackbar('Foto profil berhasil diperbarui. Anda akan logout otomatis...', 'success');

                    setTimeout(() => {
                        hentikanChat();
                        Cookies.remove('token');
                        localStorage.removeItem('user');
                        localStorage.removeItem('token');
                        localStorage.removeItem('headerData');
                        localStorage.removeItem('peran');
                        localStorage.removeItem('mvo_type_id');

                        this.$router.push('/admin/login');
                    }, 2000);
                } else {
                    throw new Error(response.data.message || 'Gagal mengunggah foto');
                }
            } catch (error) {
                const msg = error.response?.data?.message || 'Gagal mengunggah foto profil.';
                this.showSnackbar(msg, 'error');
            } finally {
                this.isUploadingProfilePicture = false;
            }
        },
        async changePassword() {
            // Validasi form
            const { valid } = await this.$refs.formPassword.validate();

            if (!valid) {
                this.showSnackbar('Mohon lengkapi semua field dengan benar', 'error');
                return;
            }

            this.isChangePasswordLoading = true;

            try {
                const token = Cookies.get('token');

                const response = await axios.put(
                    `${API_URL}/api/me/password`,
                    {
                        current_password: this.passwordForm.current_password,
                        password: this.passwordForm.password,
                        password_confirmation: this.passwordForm.password_confirmation
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (response.data) {
                    this.showSnackbar('Password berhasil diganti', 'success');

                    // Reset form
                    this.passwordForm.current_password = '';
                    this.passwordForm.password = '';
                    this.passwordForm.password_confirmation = '';

                    // Reset validasi form
                    this.$refs.formPassword.reset();
                    this.$refs.formPassword.resetValidation();

                    this.dialogPassword = false;
                }

            } catch (error) {

                const msg =
                    error.response?.data?.message ||
                    'Gagal mengganti password';

                this.showSnackbar(msg, 'error');
            } finally {
                this.isChangePasswordLoading = false;
            }
        },

        closePasswordDialog() {
            // Reset form saat dialog ditutup
            this.passwordForm.current_password = '';
            this.passwordForm.password = '';
            this.passwordForm.password_confirmation = '';

            if (this.$refs.formPassword) {
                this.$refs.formPassword.reset();
                this.$refs.formPassword.resetValidation();
            }

            this.dialogPassword = false;
        },

        async loadUserData() {
            this.isLoading = true;

            try {
                const storedUser = localStorage.getItem('user');

                if (storedUser) {
                    this.userData = JSON.parse(storedUser);
                    this.editedData = { ...this.userData };
                } else {
                    await this.fetchUserDataFromAPI();
                }
            } catch (error) {
                this.showSnackbar('Gagal memuat data profil', 'error');
            } finally {
                this.isLoading = false;
            }
        },

        async fetchUserDataFromAPI() {
            try {
                const token = Cookies.get('token');

                if (!token) {
                    this.$router.push('/admin/login');
                    return;
                }

                const response = await axios.get(`${API_URL}/api/user/profile`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.data && response.data.status === 'success') {
                    this.userData = response.data.data;
                    this.editedData = { ...this.userData };
                    localStorage.setItem('user', JSON.stringify(this.userData));
                }
            } catch (error) {

                if (error.response?.status === 401) {
                    this.$router.push('/admin/login');
                }
            }
        },

        getProfileImageUrl() {
            if (this.userData?.path_gambar_profile) {
                const path = this.userData.path_gambar_profile;

                if (path.startsWith('http://') || path.startsWith('https://')) {
                    return path;
                }

                const cleanPath = path.startsWith('/') ? path.substring(1) : path;
                return `${FILE_URL}/${cleanPath}`;
            }

            return this.defaultProfileImage;
        },

        // v-img mengirim src (teks), bukan event → tandai gagal supaya avatar inisial dipakai
        onImageError() {
            this.fotoGagal = true;
        },

        calculateAge() {
            if (!this.userData?.tgl_lahir) return '-';

            const birthDate = new Date(this.userData.tgl_lahir);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();

            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            return age;
        },

        showSnackbar(text, color = 'success') {
            this.snackbar.text = text;
            this.snackbar.color = color;
            this.snackbar.show = true;
        }
    },

    mounted() {
        this.loadUserData();
        this.fetchMvoTypes(); // tambahkan ini
        this.fetchApresiasi();

    }
};
</script>
<style scoped>
.apresiasi-saya + .apresiasi-saya {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.apresiasi-saya {
    overflow-wrap: anywhere;
}

.position-card {
    background: linear-gradient(135deg, #1e1e1e 0%, #2d2d2d 100%);
    border-left: 4px solid #ffc107;
    transition: transform 0.2s;
}

.position-card:hover {
    transform: translateX(4px);
}

.upload-btn {
    position: absolute;
    bottom: 10px;
    right: 10px;
    opacity: 0.8;
    transition: opacity 0.3s ease;
}

.upload-btn:hover {
    opacity: 1;
}
</style>