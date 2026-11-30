// Smart fallback AI generator for MasakYuk
// Generates accurate, tailored Indonesian home dishes matching the user's specific fridge ingredients and preferences.
// CONSTRAINT: bahanUtama HANYA dari input user; bahanTambahan HANYA bumbu dasar (air, garam, gula, minyak goreng, merica, lada, kaldu).

export function generateSmartAiRecipe(ingredientsText, options = {}) {
  const {
    servings = "2-3 porsi",
    difficulty = "Mudah",
    maxTime = "25 menit",
    dietary = "Umum"
  } = options;

  const userItems = String(ingredientsText || "")
    .split(/[,+\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const primaryList = userItems.length > 0 ? userItems : ["Bahan pilihan kulkasmu"];

  const first = primaryList[0];
  const second = primaryList[1] || first;
  const shortList = primaryList.slice(0, 3).join(", ");

  const basicSeasoningOnly = ["garam", "gula", "minyak goreng"];
  const soupSeasoning = ["air", "garam", "gula"];

  function titleCase(text) {
    const value = String(text || "").trim();
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : "Bahan";
  }

  const recipes = [];

  recipes.push({
    id: "ai-1",
    nama: `${titleCase(first)} Tumis Gurih`,
    deskripsi: `Tumisan cepat memanfaatkan ${shortList} dengan bumbu dasar dapur.`,
    waktu: maxTime,
    porsi: servings,
    kesulitan: difficulty,
    kalori: "340 kkal",
    cocokUntuk: "Makan siang atau malam kilat",
    bahanUtama: primaryList,
    bahanTambahan: basicSeasoningOnly,
    langkah: [
      "Cuci bersih lalu potong semua bahan sesuai selera.",
      "Panaskan minyak goreng di wajan.",
      `Masukkan ${first} beserta bahan lainnya, masak sambil diaduk hingga matang.`,
      "Bumbui garam dan gula secukupnya, aduk rata.",
      "Angkat dan sajikan selagi hangat."
    ],
    tipsChef: "Gunakan api sedang-besar dan aduk cepat agar bahan tidak lembek."
  });

  recipes.push({
    id: "ai-2",
    nama: `${titleCase(second)} Sup Bening`,
    deskripsi: `Sup bening hangat dari ${shortList} dengan bumbu dasar sederhana.`,
    waktu: "25 menit",
    porsi: servings,
    kesulitan: difficulty,
    kalori: "210 kkal",
    cocokUntuk: "Menu sehat menghangatkan",
    bahanUtama: primaryList,
    bahanTambahan: soupSeasoning,
    langkah: [
      "Didihkan air di panci ukuran sedang.",
      `Masukkan ${second} dan bahan lain yang perlu dimasak lebih lama.`,
      "Masak hingga seluruh bahan empuk.",
      "Bumbui garam dan gula secukupnya, lalu cicipi hingga rasanya pas.",
      "Angkat dan sajikan selagi hangat."
    ],
    tipsChef: "Masukkan bahan bertekstur keras lebih dulu agar matang merata."
  });

  recipes.push({
    id: "ai-3",
    nama: `${titleCase(first)} Orak-Arik Spesial`,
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
      `Masukkan ${first} beserta bahan lainnya, masak sambil diaduk.`,
      "Tambahkan garam secukupnya, masak hingga seluruh bahan matang.",
      "Angkat dan sajikan selagi hangat."
    ],
    tipsChef: "Aduk terus saat memasak agar bahan matang merata dan tidak gosong."
  });

  return recipes;
}
