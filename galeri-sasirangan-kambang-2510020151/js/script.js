// ===== 1. Menu hamburger (semua halaman) =====
const hamburger = document.getElementById("hamburger");
const menu = document.getElementById("menu");

hamburger.addEventListener("click", function () {
    menu.classList.toggle("tampil");
});

// ===== 2. Fungsi format Rupiah =====
function formatRupiah(angka) {
    return "Rp" + angka.toLocaleString("id-ID");
}

// CHANGED: ubah 08xxxx menjadi 628xxxx (format internasional untuk wa.me)
function keFormatInternasional(nomor) {
    return nomor.replace(/^0/, "62");
}

// ===== 3. Hitung total (hanya di halaman pesan.html) =====
const form = document.getElementById("formPesan");

if (form) {
    const kue = document.getElementById("kue");
    const jumlah = document.getElementById("jumlah");
    const subtotalEl = document.getElementById("subtotal");
    const ongkirEl = document.getElementById("ongkir");
    const total = document.getElementById("total");

    // Latihan 4.2: subtotal + ongkir
    function hitungTotal() {
        const harga = parseInt(kue.value);
        const qty = parseInt(jumlah.value) || 0;
        const subtotal = harga * qty;
        // ongkir Rp10.000 jika subtotal di bawah Rp100.000
        const ongkir = (subtotal > 0 && subtotal < 100000) ? 10000 : 0;
        const hasil = subtotal + ongkir;

        subtotalEl.textContent = formatRupiah(subtotal);
        ongkirEl.textContent = formatRupiah(ongkir);
        total.textContent = formatRupiah(hasil);

        return { subtotal: subtotal, ongkir: ongkir, total: hasil };
    }

    kue.addEventListener("change", hitungTotal);
    jumlah.addEventListener("input", hitungTotal);
    form.addEventListener("reset", function () {
        setTimeout(hitungTotal, 0); // tunggu form selesai di-reset
    });
    hitungTotal(); // hitung saat halaman pertama dibuka

    // ===== 4. Validasi, ringkasan, dan kirim ke WhatsApp =====
    form.addEventListener("submit", function (event) {
        event.preventDefault(); // cegah halaman reload

        const nama = document.getElementById("nama").value.trim();
        const wa = document.getElementById("wa").value.trim();
        const alamat = document.getElementById("alamat").value.trim();
        const catatan = document.getElementById("catatan").value.trim();
        const tanggal = document.getElementById("tanggal").value;
        const error = document.getElementById("pesanError");

        if (nama.length < 3) {
            error.textContent = "Nama minimal 3 huruf.";
            return;
        }
        if (!/^08[0-9]{8,11}$/.test(wa)) {
            error.textContent = "Nomor WhatsApp harus diawali 08 dan berisi 10-13 angka.";
            return;
        }

        // Latihan 4.3: tanggal antar minimal besok
        if (tanggal === "") {
            error.textContent = "Tanggal antar wajib diisi.";
            return;
        }
        const besok = new Date();
        besok.setHours(0, 0, 0, 0);          // jam 00:00 hari ini
        besok.setDate(besok.getDate() + 1);  // maju 1 hari = besok
        const dipilih = new Date(tanggal + "T00:00:00");
        if (dipilih < besok) {
            error.textContent = "Tanggal antar minimal besok.";
            return;
        }

        error.textContent = "";

        const namaKue = kue.options[kue.selectedIndex].text.split(" - ")[0];
        const ringkasan = document.getElementById("ringkasan");
        const hasil = hitungTotal();

        const metode = document.querySelector('input[name="bayar"]:checked').value === "cod"
            ? "Bayar di tempat (COD)"
            : "Transfer bank";
        const kartu = document.querySelector('input[name="kartu"]').checked ? "Ya" : "Tidak";
        const [thn, bln, tgl] = tanggal.split("-");
        const tanggalIndo = tgl + "/" + bln + "/" + thn;

        // Susun isi pesan WhatsApp (*teks* = tebal di WhatsApp)
        const pesan =
            "Halo, saya ingin memesan:\n\n" +
            "*Data Pemesan*\n" +
            "Nama: " + nama + "\n" +
            "No. WhatsApp: " + wa + "\n" +
            "Alamat: " + alamat + "\n\n" +
            "*Detail Pesanan*\n" +
            "Produk: " + namaKue + "\n" +
            "Jumlah: " + jumlah.value + "\n" +
            "Catatan motif/warna: " + (catatan || "-") + "\n" +
            "Tanggal antar: " + tanggalIndo + "\n" +
            "Pembayaran: " + metode + "\n" +
            "Kartu ucapan: " + kartu + "\n\n" +
            "Subtotal: " + formatRupiah(hasil.subtotal) + "\n" +
            "Ongkir: " + formatRupiah(hasil.ongkir) + "\n" +
            "*Total bayar: " + formatRupiah(hasil.total) + "*\n\n" +
            "Terima kasih.";

        // CHANGED: tujuan = nomor WhatsApp yang diisi di formulir
        const linkWA = "https://wa.me/" + keFormatInternasional(wa) + "?text=" + encodeURIComponent(pesan);

        ringkasan.innerHTML =
            "<h3>Terima kasih, " + nama + "!</h3>" +
            "<p>Pesanan: " + jumlah.value + " x " + namaKue + "</p>" +
            "<p>Subtotal: " + formatRupiah(hasil.subtotal) + "</p>" +
            "<p>Ongkir: " + formatRupiah(hasil.ongkir) + "</p>" +
            "<p>Total bayar: <strong>" + formatRupiah(hasil.total) + "</strong></p>" +
            "<p>Pesanan dikirim ke WhatsApp " + wa + ".</p>" +   // CHANGED
            '<p><a class="tombol" href="' + linkWA + '" target="_blank" rel="noopener">Buka WhatsApp</a></p>';
        ringkasan.style.display = "block";

        // Buka WhatsApp di tab baru
        window.open(linkWA, "_blank");
    });
}

// ===== 5. Latihan 4.4: tombol "Ke Atas" (semua halaman) =====
const btnAtas = document.createElement("button");
btnAtas.textContent = "↑ Ke Atas";
btnAtas.className = "ke-atas";
document.body.appendChild(btnAtas);

window.addEventListener("scroll", function () {
    btnAtas.style.display = window.scrollY > 300 ? "block" : "none";
});

btnAtas.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});