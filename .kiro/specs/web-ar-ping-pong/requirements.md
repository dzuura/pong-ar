# Requirements Document

## Introduction

Web AR Ping Pong adalah game ping pong berbasis Web Augmented Reality yang berjalan di browser mobile tanpa perlu instalasi aplikasi. Game ini menggunakan WebXR untuk AR tracking, Three.js untuk rendering 3D, dan mendukung mode single player (vs AI) serta multiplayer (P2P) dengan performa optimal di perangkat mobile kelas menengah.

## Glossary

- **AR_System**: Sistem Augmented Reality berbasis WebXR
- **Game_Engine**: Mesin game berbasis Three.js dan Cannon-es
- **Physics_Engine**: Sistem fisika menggunakan Cannon-es
- **Multiplayer_System**: Sistem multiplayer P2P menggunakan PeerJS
- **AI_System**: Sistem kecerdasan buatan untuk lawan komputer
- **Hand_Tracker**: Sistem pelacakan tangan menggunakan WebXR Hand Tracking API
- **Hit_Test_System**: Sistem deteksi permukaan untuk penempatan objek AR
- **Room_System**: Sistem ruang multiplayer dengan ID unik

## Requirements

### Requirement 1: AR Setup dan Penempatan Objek

**User Story:** Sebagai pemain, saya ingin dapat menempatkan meja ping pong virtual di dunia nyata, sehingga saya dapat bermain dalam lingkungan AR yang realistis.

#### Acceptance Criteria

1. WHEN pengguna mengakses aplikasi, THE AR_System SHALL mengaktifkan kamera perangkat
2. WHEN kamera aktif, THE Hit_Test_System SHALL mendeteksi permukaan horizontal (lantai/meja)
3. WHILE mendeteksi permukaan, THE AR_System SHALL menampilkan reticle (penanda lingkaran) di lokasi yang terdeteksi
4. WHEN pengguna menyentuh layar pada area reticle, THE AR_System SHALL menempatkan meja ping pong 3D di koordinat tersebut
5. WHEN meja ditempatkan, THE AR_System SHALL mengunci posisi meja sebagai anchor point
6. THE AR_System SHALL memastikan skala meja sesuai dengan dunia nyata (1 unit Three.js = 1 meter)

### Requirement 2: Kontrol Raket dengan Hand Tracking

**User Story:** Sebagai pemain, saya ingin mengontrol raket dengan gerakan tangan natural, sehingga saya dapat bermain dengan cara yang lebih immersive dan realistis.

#### Acceptance Criteria

1. WHEN WebXR Hand Tracking tersedia, THE Hand_Tracker SHALL mendeteksi posisi dan pose kedua tangan pengguna
2. WHEN tangan pengguna dalam posisi mengepal (fist gesture), THE Hand_Tracker SHALL mengidentifikasi tangan tersebut sebagai raket aktif
3. WHEN tangan mengepal terdeteksi, THE Game_Engine SHALL memetakan posisi 3D tangan ke posisi raket di dunia AR
4. THE Hand_Tracker SHALL membatasi pergerakan raket dalam area yang valid (sisi meja pemain)
5. WHEN pose tangan berubah dari mengepal ke terbuka, THE Game_Engine SHALL menonaktifkan kontrol raket sementara
6. THE Hand_Tracker SHALL memberikan feedback visual (highlight raket) ketika tangan mengepal terdeteksi
7. IF Hand Tracking tidak didukung, THEN THE Game_Engine SHALL fallback ke kontrol touch screen

### Requirement 3: Sistem Fisika dan Simulasi Bola

**User Story:** Sebagai pemain, saya ingin bola berperilaku realistis saat memantul, sehingga gameplay terasa natural dan menyenangkan.

#### Acceptance Criteria

1. WHEN bola mengenai raket, THE Physics_Engine SHALL menghitung pantulan berdasarkan sudut dan kecepatan raket
2. WHEN bola mengenai meja, THE Physics_Engine SHALL menghasilkan pantulan yang realistis dengan koefisien restitusi yang tepat
3. WHEN bola mengenai net, THE Physics_Engine SHALL menghentikan atau memantulkan bola sesuai fisika
4. WHEN bola keluar dari area meja, THE Game_Engine SHALL mendeteksi kondisi out-of-bounds
5. THE Physics_Engine SHALL mempertahankan kecepatan bola dalam rentang yang dapat dimainkan
6. THE Physics_Engine SHALL menerapkan gravitasi dan hambatan udara yang realistis

### Requirement 4: Mode Single Player (VS AI)

**User Story:** Sebagai pemain, saya ingin bermain melawan AI yang menantang namun dapat dikalahkan, sehingga saya dapat berlatih dan bersenang-senang.

#### Acceptance Criteria

1. WHEN mode VS AI dipilih, THE AI_System SHALL mengontrol raket lawan
2. WHEN bola bergerak ke arah AI, THE AI_System SHALL memprediksi posisi jatuh bola
3. THE AI_System SHALL menggerakkan raket lawan menuju posisi prediksi dengan kecepatan terbatas
4. THE AI_System SHALL menambahkan randomness untuk mencegah AI yang sempurna
5. WHEN AI memukul bola, THE Physics_Engine SHALL menghitung pantulan berdasarkan posisi dan timing raket AI
6. THE AI_System SHALL menyesuaikan tingkat kesulitan berdasarkan skor atau pengaturan

### Requirement 5: Mode Multiplayer P2P

**User Story:** Sebagai pemain, saya ingin bermain dengan teman secara real-time melalui internet, sehingga kami dapat berkompetisi dari lokasi yang berbeda.

#### Acceptance Criteria

1. WHEN host membuat room, THE Room_System SHALL menghasilkan ID room yang unik
2. WHEN pemain kedua memasukkan room ID, THE Multiplayer_System SHALL menghubungkan kedua pemain via PeerJS
3. WHEN koneksi terbentuk, THE Multiplayer_System SHALL menyinkronkan posisi raket antar pemain
4. THE Multiplayer_System SHALL mengirim posisi bola dari host ke client secara authoritative
5. WHEN terjadi lag atau packet loss, THE Multiplayer_System SHALL menggunakan interpolasi untuk menjaga kelancaran
6. THE Multiplayer_System SHALL menangani disconnection dan reconnection dengan graceful

### Requirement 6: Sistem Skor dan Game Loop

**User Story:** Sebagai pemain, saya ingin sistem skor yang jelas dan game yang dapat dimulai ulang, sehingga saya dapat melacak kemajuan dan bermain berulang kali.

#### Acceptance Criteria

1. WHEN bola keluar dari sisi lawan, THE Game_Engine SHALL menambah skor pemain
2. WHEN bola keluar dari sisi pemain, THE Game_Engine SHALL menambah skor lawan
3. WHEN skor mencapai 11 poin, THE Game_Engine SHALL mengakhiri permainan dan menampilkan pemenang
4. WHEN poin dicetak, THE Game_Engine SHALL mereset posisi bola ke tengah meja
5. THE Game_Engine SHALL menampilkan skor secara real-time di UI
6. WHEN permainan selesai, THE Game_Engine SHALL menyediakan opsi untuk bermain lagi

### Requirement 7: Optimasi Performa Mobile

**User Story:** Sebagai pengguna perangkat mobile kelas menengah, saya ingin game berjalan lancar di 60 FPS, sehingga pengalaman bermain tidak terganggu.

#### Acceptance Criteria

1. THE Game_Engine SHALL mempertahankan framerate minimal 60 FPS di perangkat Android kelas menengah
2. THE Game_Engine SHALL menggunakan model 3D low-poly untuk semua asset
3. THE Game_Engine SHALL mengoptimalkan rendering dengan frustum culling dan occlusion culling
4. THE Game_Engine SHALL membatasi jumlah shadow dan lighting effects untuk performa
5. WHEN performa menurun, THE Game_Engine SHALL secara otomatis menurunkan kualitas visual
6. THE Game_Engine SHALL menggunakan object pooling untuk menghindari garbage collection

### Requirement 8: Kompatibilitas WebXR dan Hand Tracking

**User Story:** Sebagai pengguna dengan perangkat yang tidak mendukung WebXR atau Hand Tracking, saya ingin mendapat informasi yang jelas dan alternatif kontrol, sehingga saya tetap dapat bermain.

#### Acceptance Criteria

1. WHEN aplikasi dimuat, THE AR_System SHALL memeriksa dukungan WebXR dan Hand Tracking di browser
2. IF WebXR tidak didukung, THEN THE AR_System SHALL menampilkan pesan error yang informatif
3. IF Hand Tracking tidak didukung, THEN THE Game_Engine SHALL mengaktifkan mode fallback touch control
4. THE AR_System SHALL menyediakan daftar browser dan perangkat yang mendukung Hand Tracking
5. WHEN Hand Tracking tersedia tetapi tidak berfungsi, THE AR_System SHALL memberikan instruksi kalibrasi tangan
6. THE AR_System SHALL mendeteksi dan menangani permission kamera yang ditolak
7. THE Game_Engine SHALL menampilkan indikator status Hand Tracking (aktif/tidak aktif) di UI

### Requirement 9: User Interface dan Pengalaman Pengguna

**User Story:** Sebagai pemain, saya ingin interface yang sederhana dan tidak menghalangi pandangan AR, serta instruksi yang jelas untuk hand tracking, sehingga saya dapat fokus pada gameplay.

#### Acceptance Criteria

1. THE Game_Engine SHALL menampilkan UI dengan transparansi untuk tidak menutupi kamera AR
2. WHEN dalam mode placement, THE Game_Engine SHALL menampilkan instruksi yang jelas
3. THE Game_Engine SHALL menyediakan tombol "Start AR" yang prominent di landing page
4. WHEN meja ditempatkan, THE Game_Engine SHALL menampilkan menu mode permainan
5. THE Game_Engine SHALL menampilkan skor dengan font yang mudah dibaca
6. THE Game_Engine SHALL menampilkan instruksi hand tracking ("Kepalkan tangan untuk mengontrol raket")
7. THE Game_Engine SHALL meminimalkan elemen UI yang tidak perlu selama gameplay

### Requirement 10: Audio dan Feedback

**User Story:** Sebagai pemain, saya ingin feedback audio yang responsif, sehingga saya dapat merasakan impact dari setiap pukulan.

#### Acceptance Criteria

1. WHEN bola mengenai raket, THE Game_Engine SHALL memainkan efek suara "pok"
2. WHEN bola mengenai meja, THE Game_Engine SHALL memainkan efek suara pantulan
3. WHEN poin dicetak, THE Game_Engine SHALL memainkan efek suara skor
4. THE Game_Engine SHALL menggunakan AudioListener Three.js untuk audio spasial
5. THE Game_Engine SHALL menyediakan kontrol volume atau mute
6. THE Game_Engine SHALL mengoptimalkan audio untuk tidak mempengaruhi performa
