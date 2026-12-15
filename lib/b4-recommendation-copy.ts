export function recommendationPeriod(item:{period:string|null;opens:string|null;closes:string|null}):string {
 const format=(date:string)=>new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));
 if(item.opens&&item.closes)return format(item.opens)+" – "+format(item.closes);
 if(item.opens)return "Mulai "+format(item.opens);
 if(item.closes)return "Sampai "+format(item.closes);
 const period=item.period?.trim();
 if(!period||/pengumuman resmi|tanggal belum|jadwal belum|jadwal mengikuti|belum ditetapkan/i.test(period))return "Menunggu jadwal resmi";
 return period.length>65?"Lihat jadwal di detail":period;
}
export function scholarshipChatFailure(status:number,detail=""):string {
 if(status===401)return "Sesi masukmu sudah berakhir. Masuk lagi, lalu coba kirim pertanyaan.";
 if(status===403)return "Chat beasiswa hanya bisa digunakan dengan akun siswa.";
 if(status===404)return "Akun ini belum terhubung ke data siswa sekolah. Minta Admin Sekolah atau Guru BK mengecek akunmu.";
 if(status===422&&detail.includes("siswa aktif SMA 8"))return "Rekomendasi pribadi hanya tersedia untuk siswa aktif SMA 8. Minta Admin Sekolah atau Guru BK memeriksa riwayat kelasmu.";
 if(status===422)return "Rekomendasi pribadi belum bisa dihitung. Pastikan akun dan riwayat kelasmu sudah tercatat di sekolah.";
 if(status===429)return "Pertanyaanmu belum bisa diproses karena batas penggunaan sementara tercapai. Tunggu sebentar, lalu kirim lagi.";
 if(status===503||status===502)return "Layanan beasiswa sedang tidak dapat dihubungi. Coba lagi sebentar; jawaban belum berhasil dimuat.";
 return "Jawaban belum berhasil dimuat. Periksa koneksi atau hubungi Admin Sekolah jika masalah berlanjut.";
}

/** An information question must not silently trigger a fresh calculation. */
export function isRecommendationRequest(message:string):boolean {
 const question=message.trim();
 return /^(?:rekomendasi\s+beasiswa|beasiswa\s+untuk(?:ku|\s+(?:aku|saya)))[.!?]*$/iu.test(question)
  || /beasiswa\s+(?:apa|mana)\b.*(?:cocok|sesuai|buat\s+aku|untuk(?:ku|\s+(?:aku|saya)))/iu.test(question)
  || /(?:aku|saya)\s+(?:cocok|sesuai)\b.*beasiswa/iu.test(question)
  || /(?:hitung(?:kan)?|buatkan|tampilkan|carikan|berikan|rekomendasikan)\b.*(?:rekomendasi|beasiswa)/iu.test(question);
}

/** Keep suggested questions aligned with what the latest answer actually established. */
export function scholarshipFollowups(options:{programSelected?:boolean;hasRecommendations?:boolean;hasRecipients?:boolean;question?:string}={}):string[] {
 const q=(options.question??"").toLocaleLowerCase("id-ID");
 if(/tersedia|jenjangku|program apa|beasiswa apa/.test(q))return ["Apa persyaratan beasiswa yang tersedia?","Program mana yang sedang dibuka?","Apa yang perlu disiapkan sebelum mendaftar?"];
 if(/persyaratan|syarat|kriteria/.test(q))return ["Program mana yang sedang dibuka?","Informasi profil apa yang perlu dilengkapi?","Dokumen apa yang harus disiapkan?"];
 if(/profil|dilengkapi|data apa/.test(q))return ["Bagaimana cara memperbarui data profil?","Beasiswa apa yang tersedia untuk jenjangku?","Apa persyaratan pendaftaran beasiswa?"];
 if(/jadwal|kapan|tenggat|dibuka|deadline/.test(q))return ["Apa persyaratan program yang sedang dibuka?","Bagaimana cara mendaftar?","Dokumen apa yang perlu disiapkan?"];
 if(/dokumen|siapkan|persiap/.test(q))return ["Apa persyaratan resmi program ini?","Program mana yang sedang dibuka?","Informasi profil apa yang perlu dilengkapi?"];
 if(/mengapa|kenapa|rekomendasi|terpenuhi|dipenuhi/.test(q))return ["Kriteria mana yang belum dapat dinilai?","Apa yang perlu disiapkan untuk program ini?","Kapan jadwal pendaftarannya?"];
 if(options.programSelected&&options.hasRecommendations)return ["Mengapa program ini masuk rekomendasi?","Kriteria mana yang sudah terpenuhi?","Dokumen apa yang perlu disiapkan?"];
 if(options.programSelected)return ["Apa persyaratan program ini?",...(options.hasRecipients?["Siapa alumni SMA 8 yang tercatat sebagai penerima?"]:[]),"Bagaimana cara mendaftar?"];
 if(options.hasRecommendations)return ["Mengapa program ini direkomendasikan?","Kriteria mana yang sudah terpenuhi?","Dokumen apa yang perlu disiapkan?"];
 return ["Beasiswa apa yang tersedia untuk jenjangku?","Apa persyaratan pendaftaran beasiswa?","Informasi profil apa yang perlu dilengkapi?"];
}
