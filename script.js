
(function initRealisticIdCard() {
    const card = document.getElementById('real-id-card');
    const strapLeft = document.getElementById('strap-left');
    const strapRight = document.getElementById('strap-right');
    const strapLeftEdge = document.getElementById('strap-left-edge');
    const strapRightEdge = document.getElementById('strap-right-edge');
    const clasp = document.getElementById('metal-clasp');
    if (!card) return;

    let isDragging = false;
    let startX = 0, startY = 0;

    let posX = 0, posY = 0;
    let velX = 0, velY = 0;
    let targetX = 0, targetY = 0;

    let rotX = 0, rotY = 0, rotZ = 0;
    let velRotX = 0, velRotY = 0, velRotZ = 0;

    let time = 0;

    card.addEventListener('pointerdown', (e) => {
        isDragging = true;
        card.setPointerCapture(e.pointerId);
        startX = e.clientX - posX;
        startY = e.clientY - posY;
    });

    card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width) * 100;
        const normY = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--sheen-x', `${normX}%`);
        card.style.setProperty('--sheen-y', `${normY}%`);
        card.style.setProperty('--holo-angle', `${(normX + normY) * 1.8}deg`);

        if (!isDragging) return;
        const rawX = e.clientX - startX;
        const rawY = e.clientY - startY;
        targetX = Math.max(-130, Math.min(130, rawX));
        targetY = Math.max(-55, Math.min(95, rawY));
    });

    function stopDrag(e) {
        if (!isDragging) return;
        isDragging = false;
        if (e && e.pointerId !== undefined) {
            try { card.releasePointerCapture(e.pointerId); } catch (_) {}
        }
    }

    card.addEventListener('pointerup', stopDrag);
    card.addEventListener('pointercancel', stopDrag);

    function tick() {
        time += 0.022;

        const breezeX = Math.sin(time * 0.9) * 5.5 + Math.sin(time * 2.05) * 2.2;
        const breezeY = Math.cos(time * 1.15) * 2.5;
        const breezeRotY = Math.sin(time * 0.8) * 7.5 + Math.cos(time * 1.65) * 3;
        const breezeRotX = Math.cos(time * 1.0) * 3;
        const breezeRotZ = Math.sin(time * 0.85) * 2.4;

        if (isDragging) {
            const prevX = posX;
            const prevY = posY;
            posX += (targetX - posX) * 0.34;
            posY += (targetY - posY) * 0.34;
            velX = posX - prevX;
            velY = posY - prevY;

            const dRotZ = -posX * 0.13 - velX * 0.55;
            const dRotY = posX * 0.20 + velX * 0.75;
            const dRotX = -posY * 0.16 - velY * 0.55;

            rotZ += (dRotZ - rotZ) * 0.25;
            rotY += (dRotY - rotY) * 0.25;
            rotX += (dRotX - rotX) * 0.25;
        } else {
            const stiffness = 0.042;
            const damping = 0.89;

            velX = (velX + (breezeX - posX) * stiffness) * damping;
            velY = (velY + (breezeY - posY) * stiffness) * damping;

            posX += velX;
            posY += velY;

            const tRotZ = breezeRotZ - posX * 0.11 - velX * 0.42;
            const tRotY = breezeRotY + posX * 0.14 + velX * 0.65;
            const tRotX = breezeRotX - posY * 0.11 - velY * 0.45;

            velRotZ = (velRotZ + (tRotZ - rotZ) * 0.055) * 0.87;
            velRotY = (velRotY + (tRotY - rotY) * 0.055) * 0.87;
            velRotX = (velRotX + (tRotX - rotX) * 0.055) * 0.87;

            rotZ += velRotZ;
            rotY += velRotY;
            rotX += velRotX;

            const autoSheen = 50 + Math.sin(time * 0.8) * 32;
            card.style.setProperty('--sheen-x', `${autoSheen}%`);
            card.style.setProperty('--holo-angle', `${45 + rotY * 4}deg`);
        }

        card.style.transform = `
            translate3d(${posX.toFixed(2)}px, ${posY.toFixed(2)}px, 0px)
            rotateX(${rotX.toFixed(2)}deg)
            rotateY(${rotY.toFixed(2)}deg)
            rotateZ(${rotZ.toFixed(2)}deg)
        `;

        if (strapLeft && strapRight && clasp) {
            const anchorX = 100 + posX * 0.78;
            const anchorY = 62 + posY * 0.78;
            const ctrlX = 100 + posX * 0.35;
            const ctrlY = 25 + posY * 0.35;

            const dLeft = `M 88 -10 Q ${ctrlX - 6} ${ctrlY} ${anchorX - 5} ${anchorY - 6}`;
            const dRight = `M 112 -10 Q ${ctrlX + 6} ${ctrlY} ${anchorX + 5} ${anchorY - 6}`;

            strapLeft.setAttribute('d', dLeft);
            strapRight.setAttribute('d', dRight);
            strapLeftEdge.setAttribute('d', dLeft);
            strapRightEdge.setAttribute('d', dRight);
            clasp.setAttribute('transform', `translate(${anchorX.toFixed(2)}, ${anchorY.toFixed(2)}) rotate(${(rotZ * 0.75).toFixed(2)})`);
        }

        requestAnimationFrame(tick);
    }

    tick();
})();

/* ==========================================
   SCROLL SPY & BILINGUAL (ID | EN) TOGGLE
   ========================================== */
(function initHeaderScrollSpy() {
    const sections = ['ringkasan', 'pengalaman', 'keahlian', 'pendidikan'];
    const navMap = {
        ringkasan: document.getElementById('nav-summary'),
        pengalaman: document.getElementById('nav-exp'),
        keahlian: document.getElementById('nav-skills'),
        pendidikan: document.getElementById('nav-edu')
    };

    function updateActiveNav() {
        let current = 'ringkasan';
        for (const id of sections) {
            const el = document.getElementById(id);
            if (!el) continue;
            const top = el.getBoundingClientRect().top;
            if (top <= 160) current = id;
        }
        Object.entries(navMap).forEach(([id, link]) => {
            if (!link) return;
            link.classList.toggle('active', id === current);
        });
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();
})();

let lang = 'ID';

const copy = {
    ID: {
        navSummary: "Ringkasan",
        navExp: "Pengalaman",
        navSkills: "Keahlian",
        navEdu: "Pendidikan",
        cardAvail: "AVAILABLE",
        cardExpYears: "7+ Tahun Digital",
        secSummaryTitle: "Ringkasan Profesional",
        secSummaryBody: "Profesional teknologi serbaguna dengan fondasi kuat di bidang IT Support, pengembangan web, dan produksi media kreatif digital. Menggabungkan analisis sistem dan logika pemrograman dengan penyuntingan video berdampak tinggi, desain grafis, serta pascaproduksi audio menggunakan Adobe After Effects, CapCut, Photoshop, Audacity, dan Canva.",
        secExpTitle: "Pengalaman Kerja & Proyek",
        rndrDate: "Nov 2026 - Saat ini",
        rndrIntro: "Bertanggung jawab menangani layanan agensi kreatif dan pengembangan digital secara menyeluruh, antara lain:",
        rndrB1: "<strong class='text-white'>Video Editing & Motion Graphics:</strong> Menyunting video promosi, konten edukasi, dan animasi 2D menggunakan After Effects, CapCut, dan Photoshop.",
        rndrB2: "<strong class='text-white'>Desain & Branding:</strong> Membuat materi visual promosi, banner, dan aset media sosial dengan Canva dan Photoshop.",
        rndrB3: "<strong class='text-white'>Web & Aplikasi:</strong> Merancang dan membangun website profil usaha maupun landing page responsif untuk klien UMKM.",
        rndrB4: "<strong class='text-white'>Manajemen Proyek Klien:</strong> Menangani konsultasi kebutuhan klien, pengerjaan revisi cepat, dan memastikan kualitas hasil akhir sesuai standar.",
        faDate: "Jul 2021 - Feb 2024 (2 tahun 8 bulan)",
        faIntro: "Bekerja sama dalam tim untuk menangani operasional teknis Web3, pengujian jaringan blockchain, dan dukungan IT:",
        faB1: "Menjalankan uji coba jaringan blockchain (Testnet & Mainnet) serta pemeliharaan node kripto secara berkala bersama tim.",
        faB2: "Melakukan riset teknis ekosistem Web3, validasi transaksi jaringan, dan pengelolaan aset kripto/NFT.",
        faB3: "Memberikan dukungan IT Support harian, meliputi pemeliharaan perangkat komputer, kestabilan koneksi jaringan, dan penyelesaian kendala teknis tim.",
        ritechDate: "Feb 2015 - Mar 2022 (7 tahun 2 bulan)",
        ritechIntro: "Mengelola dan mengembangkan channel YouTube RITECH07 secara mandiri dengan fokus pada konten edukasi ringan, fakta unik, dan kompilasi informasi menarik (infotainment bergaya On The Spot):",
        ritechB1: "Melakukan riset topik tren, penulisan naskah (scriptwriting), dan penyusunan narasi informasi yang menarik serta mudah dipahami audiens luas.",
        ritechB2: "Memproduksi materi audio dan visual secara menyeluruh, mulai dari proses rekaman suara (voice-over), pengumpulan aset video pendukung, hingga penyuntingan video (editing) dan pembuatan thumbnail yang menarik klik.",
        ritechB3: "Mengoptimasi performa video menggunakan strategi SEO YouTube (riset judul, tagar, dan deskripsi) untuk meningkatkan jumlah tayangan (views) dan retensi penonton.",
        ritechB4: "Menganalisis performa konten melalui YouTube Studio untuk menentukan arah ide video berikutnya secara konsisten.",
        iainRole: "IT Support / Editor Video",
        iainDate: "Jan 2019 - Mar 2019 (3 bulan)",
        iainIntro: "Menjalankan program Praktik Kerja Lapangan (PKL) di unit IT dan pengembangan web institusi dengan tanggung jawab utama:",
        iainB1: "Merancang dan membangun aplikasi sistem persuratan berbasis web untuk mempermudah administrasi dokumen internal kampus.",
        iainB2: "Melakukan pembaruan dan pengelolaan website resmi institusi, termasuk penambahan tab navigasi dan halaman informasi baru.",
        iainB3: "Menangani troubleshooting teknis perangkat keras komputer/laptop, instalasi sistem operasi, serta pemeliharaan perangkat printer kantor.",
        iainB4: "Melakukan pengecekan dan perbaikan konektivitas jaringan lokal serta Wi-Fi di lingkungan kerja kampus.",
        secSkillsTitle: "Keahlian & Teknologi",
        secEduTitle: "Riwayat Pendidikan",
        pensDept: "Fokus Studi Teknik Informatika",
        pensDesc: "Mempelajari arsitektur perangkat lunak, struktur data, pemrograman berorientasi objek, manajemen basis data, serta analisis pemecahan masalah teknis.",
        smkDept: "Jurusan Rekayasa Perangkat Lunak (RPL)",
        smkDesc: "Mempelajari algoritma pemrograman, pengembangan aplikasi web & desktop, serta siklus hidup pengembangan perangkat lunak (SDLC)."
    },
    EN: {
        navSummary: "Summary",
        navExp: "Experience",
        navSkills: "Skills",
        navEdu: "Education",
        cardAvail: "AVAILABLE",
        cardExpYears: "7+ Years Digital",
        secSummaryTitle: "Professional Summary",
        secSummaryBody: "Versatile technology professional with a strong foundation in IT Support, web development, and digital creative media production. Combining system analysis and programming logic with high-impact video editing, graphic design, and audio post-production using Adobe After Effects, CapCut, Photoshop, Audacity, and Canva.",
        secExpTitle: "Work Experience & Projects",
        rndrDate: "Nov 2026 - Present",
        rndrIntro: "Responsible for end-to-end creative agency and digital development services, including:",
        rndrB1: "<strong class='text-white'>Video Editing & Motion Graphics:</strong> Editing promotional videos, educational content, and 2D animations using After Effects, CapCut, and Photoshop.",
        rndrB2: "<strong class='text-white'>Design & Branding:</strong> Creating promotional visuals, banners, and social media assets with Canva and Photoshop.",
        rndrB3: "<strong class='text-white'>Web & Applications:</strong> Designing and building business profile websites and responsive landing pages for SME clients.",
        rndrB4: "<strong class='text-white'>Client Project Management:</strong> Handling client consultations, fast revisions, and ensuring final deliverables meet quality standards.",
        faDate: "Jul 2021 - Feb 2024 (2 yrs 8 mos)",
        faIntro: "Collaborated within a core team to handle technical Web3 operations, blockchain network testing, and IT support:",
        faB1: "Conducted blockchain network testing (Testnet & Mainnet) and routine crypto node maintenance alongside the team.",
        faB2: "Performed technical research on Web3 ecosystems, network transaction validation, and crypto/NFT asset management.",
        faB3: "Provided daily IT Support, including computer hardware maintenance, network connection stability, and resolving team technical issues.",
        ritechDate: "Feb 2015 - Mar 2022 (7 yrs 2 mos)",
        ritechIntro: "Independently managed and grew the RITECH07 YouTube channel focusing on light educational content, unique facts, and infotainment compilations:",
        ritechB1: "Conducted trending topic research, scriptwriting, and engaging narration tailored for broad audiences.",
        ritechB2: "Produced end-to-end audio and visual materials, from voice-over recording and footage sourcing to video editing and click-worthy thumbnails.",
        ritechB3: "Optimized video performance using YouTube SEO strategies (title, tag, and description research) to boost views and audience retention.",
        ritechB4: "Analyzed content metrics via YouTube Studio to consistently guide upcoming video concepts.",
        iainRole: "IT Support / Video Editor",
        iainDate: "Jan 2019 - Mar 2019 (3 mos)",
        iainIntro: "Completed a Field Work Practice (PKL) internship in the institution's IT and web development unit with key responsibilities:",
        iainB1: "Designed and built a web-based correspondence application to streamline internal campus document administration.",
        iainB2: "Updated and maintained the official institutional website, including adding new navigation tabs and information pages.",
        iainB3: "Handled technical troubleshooting for desktop/laptop hardware, OS installations, and office printer maintenance.",
        iainB4: "Inspected and repaired local network and Wi-Fi connectivity across the campus work environment.",
        secSkillsTitle: "Skills & Technologies",
        secEduTitle: "Educational Background",
        pensDept: "Focused Studies in Informatics Engineering",
        pensDesc: "Studied software architecture, data structures, object-oriented programming, database management, and technical problem-solving analysis.",
        smkDept: "Major in Software Engineering",
        smkDesc: "Studied programming algorithms, web & desktop application development, and the Software Development Life Cycle (SDLC)."
    }
};

function toggleLanguage() {
    lang = lang === 'ID' ? 'EN' : 'ID';
    document.getElementById('lang-label').innerText = lang === 'ID' ? 'ID | EN' : 'EN | ID';
    const d = copy[lang];

    document.getElementById('nav-summary').innerText = d.navSummary;
    document.getElementById('nav-exp').innerText = d.navExp;
    document.getElementById('nav-skills').innerText = d.navSkills;
    document.getElementById('nav-edu').innerText = d.navEdu;

    document.getElementById('card-exp-years').innerText = d.cardExpYears;

    document.getElementById('sec-summary-title').innerHTML = `<i class="fa-solid fa-user-tie"></i> ${d.secSummaryTitle}`;
    document.getElementById('sec-summary-body').innerText = d.secSummaryBody;

    document.getElementById('sec-exp-title').innerHTML = `<i class="fa-solid fa-briefcase"></i> ${d.secExpTitle}`;
    document.getElementById('exp-rndr-date').innerText = d.rndrDate;
    document.getElementById('exp-rndr-intro').innerText = d.rndrIntro;
    document.getElementById('exp-rndr-b1').innerHTML = d.rndrB1;
    document.getElementById('exp-rndr-b2').innerHTML = d.rndrB2;
    document.getElementById('exp-rndr-b3').innerHTML = d.rndrB3;
    document.getElementById('exp-rndr-b4').innerHTML = d.rndrB4;

    document.getElementById('exp-4a-date').innerText = d.faDate;
    document.getElementById('exp-4a-intro').innerText = d.faIntro;
    document.getElementById('exp-4a-b1').innerText = d.faB1;
    document.getElementById('exp-4a-b2').innerText = d.faB2;
    document.getElementById('exp-4a-b3').innerText = d.faB3;

    document.getElementById('exp-ritech-date').innerText = d.ritechDate;
    document.getElementById('exp-ritech-intro').innerText = d.ritechIntro;
    document.getElementById('exp-ritech-b1').innerText = d.ritechB1;
    document.getElementById('exp-ritech-b2').innerText = d.ritechB2;
    document.getElementById('exp-ritech-b3').innerText = d.ritechB3;
    document.getElementById('exp-ritech-b4').innerText = d.ritechB4;

    document.getElementById('exp-iain-role').innerText = d.iainRole;
    document.getElementById('exp-iain-date').innerText = d.iainDate;
    document.getElementById('exp-iain-intro').innerText = d.iainIntro;
    document.getElementById('exp-iain-b1').innerText = d.iainB1;
    document.getElementById('exp-iain-b2').innerText = d.iainB2;
    document.getElementById('exp-iain-b3').innerText = d.iainB3;
    document.getElementById('exp-iain-b4').innerText = d.iainB4;

    document.getElementById('sec-skills-title').innerHTML = `<i class="fa-solid fa-layer-group"></i> ${d.secSkillsTitle}`;
    document.getElementById('sec-edu-title').innerHTML = `<i class="fa-solid fa-graduation-cap"></i> ${d.secEduTitle}`;
    document.getElementById('edu-pens-dept').innerText = d.pensDept;
    document.getElementById('edu-pens-desc').innerText = d.pensDesc;
    document.getElementById('edu-smk-dept').innerText = d.smkDept;
    document.getElementById('edu-smk-desc').innerText = d.smkDesc;
}
```[cite: 1]

Pastikan ketiga file tersebut (`index.html`, `style.css`, dan `script.js`) disimpan dalam satu folder yang sama agar terhubung dengan benar.
