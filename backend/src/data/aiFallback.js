// Generator cadangan bertema kuliner MasakYuk.
// Dipakai ketika Gemini gagal/timeout/keluar konteks.
// Constraint: bahanUtama HANYA dari input user, bahanTambahan HANYA bumbu dasar.

function splitIngredients(ingredients) {
  const list = String(ingredients || "")
    .split(/[,+\n;]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return list.length > 0 ? list : ["bahan pilihan kulkasmu"];
}

function titleCase(text) {
  const value = String(text || "").trim();
  if (!value) return "Bahan";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function buildFallbackRecipes(ingredients, defaults = {}) {
  const primaryList = splitIngredients(ingredients);
  const servings = defaults.servings || "2-3 porsi";
  const difficulty = defaults.difficulty || "Mudah";
  const maxTime = defaults.maxTime || "20 menit";

  const first = primaryList[0];
  const second = primaryList[1] || primaryList[0];
  const third = primaryList[2] || primaryList[0];
  const shortList = primaryList.slice(0, 3).join(", ");

  return [
    {
      id: "1",
      nama: `${titleCase(first)} Tumis Gurih`,
      deskripsi: `Tumisan cepat memanfaatkan ${shortList} dengan bumbu dasar dapur.`,
      waktu: maxTime,
      porsi: servings,
      kesulitan: difficulty,
      kalori: "340 kkal",
      cocokUntuk: "Makan siang atau malam kilat",
      bahanUtama: primaryList,
      bahanTambahan: ["garam", "gula", "minyak goreng"],
      langkah: [
        "Cuci bersih lalu potong semua bahan sesuai selera.",
        "Panaskan minyak goreng di wajan.",
        `Masukkan ${first} beserta bahan lainnya, masak sambil diaduk hingga matang.`,
        "Bumbui garam dan gula secukupnya, aduk rata.",
        "Angkat dan sajikan selagi hangat.",
      ],
      tipsChef: "Gunakan api sedang-besar dan aduk cepat agar bahan tidak lembek.",
    },
    {
      id: "2",
      nama: `${titleCase(second)} Sup Bening`,
      deskripsi: `Sup bening hangat dari ${shortList} dengan bumbu dasar sederhana.`,
      waktu: "25 menit",
      porsi: servings,
      kesulitan: difficulty,
      kalori: "210 kkal",
      cocokUntuk: "Menu sehat menghangatkan",
      bahanUtama: primaryList,
      bahanTambahan: ["air", "garam", "gula"],
      langkah: [
        "Didihkan air di panci ukuran sedang.",
        `Masukkan ${second} dan bahan lain yang perlu dimasak lebih lama.`,
        "Masak hingga seluruh bahan empuk.",
        "Bumbui garam dan gula secukupnya, lalu cicipi hingga rasanya pas.",
        "Angkat dan sajikan selagi hangat.",
      ],
      tipsChef: "Masukkan bahan bertekstur keras lebih dulu agar matang merata.",
    },
    {
      id: "3",
      nama: `${titleCase(third)} Orak-Arik Spesial`,
      deskripsi: `Olahan praktis dari ${shortList} dengan rasa gurih sederhana.`,
      waktu: "20 menit",
      porsi: servings,
      kesulitan: difficulty,
      kalori: "300 kkal",
      cocokUntuk: "Teman nasi hangat",
      bahanUtama: primaryList,
      bahanTambahan: ["garam", "minyak goreng"],
      langkah: [
        "Siapkan dan potong semua bahan sesuai ukuran.",
        "Panaskan minyak goreng di wajan.",
        `Masukkan ${third} beserta bahan lainnya, masak sambil diaduk.`,
        "Tambahkan garam secukupnya, masak hingga seluruh bahan matang.",
        "Angkat dan sajikan selagi hangat.",
      ],
      tipsChef: "Aduk terus saat memasak agar bahan matang merata dan tidak gosong.",
    },
  ];
}
