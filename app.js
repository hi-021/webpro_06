"use strict";

const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// データは配列に保存する。サーバーを再起動すると初期状態に戻る。
let tamagotchis = [
  { id: 1, name: "まめっち", personality: "まじめ", favoriteFood: "オムライス", dislikedFood: "ピーマン", description: "勉強が得意で、いつも前向き。" },
  { id: 2, name: "くちぱっち", personality: "のんびり", favoriteFood: "たこやき", dislikedFood: "からいもの", description: "食べることが大好き。" },
  { id: 3, name: "めめっち", personality: "明るい", favoriteFood: "プリン", dislikedFood: "納豆", description: "おしゃれが好き。" }
];

let convenienceStores = [
  { id: 1, name: "蘇我駅西口店", brand: "セブンイレブン", address: "蘇我駅西口", businessHours: "24時間", facilities: "コピー機" },
  { id: 2, name: "蘇我駅西口店", brand: "ローソン", address: "蘇我駅西口", businessHours: "24時間", facilities: "Loppi" },
  { id: 3, name: "千葉末広四丁目店", brand: "ファミリーマート", address: "くすりの福太郎の隣", businessHours: "24時間", facilities: "ゆうちょATM" }
];

let members = [
  { id: 1, name: "カイ", carNumber: 2, performanceRole: "メインダンサー", personalRole: "神秘担当", color: "青", birthday: "1994-09-27", birthplace: "神奈川県", description: "ミスタートップバッター" },
  { id: 2, name: "リョウガ", carNumber: 3, performanceRole: "メインダンサー", personalRole: "ガリガリ担当", color: "紫", birthday: "1994-10-23", birthplace: "神奈川県", description: "リーダー" },
  { id: 3, name: "タクヤ", carNumber: 4, performanceRole: "メインダンサー", personalRole: "筋肉担当", color: "緑", birthday: "1994-11-24", birthplace: "東京都", description: "みどりの窓口" }
];

function getNextId(data) {
  let id = 1;
  for (let row of data) {
    if (row.id >= id) id = row.id + 1;
  }
  return id;
}

app.get("/", (req, res) => {
  res.render("apps_home");
});

// たまごっち一覧・詳細・追加・編集・削除
app.get("/tamagotchi/data", (req, res) => {
  res.render("tamagotchi", { data: tamagotchis });
});

app.get("/tamagotchi/data/create", (req, res) => {
  const data = { name: "", personality: "", favoriteFood: "", dislikedFood: "", description: "" };
  res.render("tamagotchi_form", { data: data, action: "/tamagotchi/data", title: "キャラクターを追加", error: "" });
});

app.post("/tamagotchi/data", (req, res) => {
  const data = {
    name: req.body.name,
    personality: req.body.personality,
    favoriteFood: req.body.favoriteFood,
    dislikedFood: req.body.dislikedFood,
    description: req.body.description
  };
  if (!data.name || !data.personality || !data.favoriteFood || !data.dislikedFood || !data.description) {
    res.status(400).render("tamagotchi_form", { data: data, action: "/tamagotchi/data", title: "キャラクターを追加", error: "すべての項目を入力してください。" });
    return;
  }
  data.id = getNextId(tamagotchis);
  tamagotchis.push(data);
  res.redirect("/tamagotchi/data");
});

app.get("/tamagotchi/data/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = tamagotchis[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  res.render("tamagotchi_form", { data: data, action: "/tamagotchi/data/update/" + number, title: "キャラクターを編集", error: "" });
});

app.post("/tamagotchi/data/update/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = tamagotchis[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  const updated = {
    name: req.body.name,
    personality: req.body.personality,
    favoriteFood: req.body.favoriteFood,
    dislikedFood: req.body.dislikedFood,
    description: req.body.description
  };
  if (!updated.name || !updated.personality || !updated.favoriteFood || !updated.dislikedFood || !updated.description) {
    res.status(400).render("tamagotchi_form", { data: updated, action: "/tamagotchi/data/update/" + number, title: "キャラクターを編集", error: "すべての項目を入力してください。" });
    return;
  }
  data.name = updated.name;
  data.personality = updated.personality;
  data.favoriteFood = updated.favoriteFood;
  data.dislikedFood = updated.dislikedFood;
  data.description = updated.description;
  res.redirect("/tamagotchi/data");
});

app.get("/tamagotchi/data/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = tamagotchis[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  res.render("tamagotchi_delete", { data: data, number: number });
});

app.post("/tamagotchi/data/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (tamagotchis[number] === undefined) return res.status(404).send("データが見つかりません");
  tamagotchis.splice(number, 1);
  res.redirect("/tamagotchi/data");
});

app.get("/tamagotchi/data/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = tamagotchis[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  res.render("tamagotchi_detail", { data: data, number: number });
});

// 近所のコンビニ一覧・詳細・追加・編集・削除
app.get("/convenience/data", (req, res) => {
  res.render("convenience", { data: convenienceStores });
});

app.get("/convenience/data/create", (req, res) => {
  const data = { name: "", brand: "", address: "", businessHours: "", facilities: "" };
  res.render("convenience_form", { data: data, action: "/convenience/data", title: "店舗を追加", error: "" });
});

app.post("/convenience/data", (req, res) => {
  const data = {
    name: req.body.name,
    brand: req.body.brand,
    address: req.body.address,
    businessHours: req.body.businessHours,
    facilities: req.body.facilities
  };
  if (!data.name || !data.brand || !data.address || !data.businessHours || !data.facilities) {
    res.status(400).render("convenience_form", { data: data, action: "/convenience/data", title: "店舗を追加", error: "すべての項目を入力してください。" });
    return;
  }
  data.id = getNextId(convenienceStores);
  convenienceStores.push(data);
  res.redirect("/convenience/data");
});

app.get("/convenience/data/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = convenienceStores[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  res.render("convenience_form", { data: data, action: "/convenience/data/update/" + number, title: "店舗情報を編集", error: "" });
});

app.post("/convenience/data/update/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = convenienceStores[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  const updated = {
    name: req.body.name,
    brand: req.body.brand,
    address: req.body.address,
    businessHours: req.body.businessHours,
    facilities: req.body.facilities
  };
  if (!updated.name || !updated.brand || !updated.address || !updated.businessHours || !updated.facilities) {
    res.status(400).render("convenience_form", { data: updated, action: "/convenience/data/update/" + number, title: "店舗情報を編集", error: "すべての項目を入力してください。" });
    return;
  }
  data.name = updated.name;
  data.brand = updated.brand;
  data.address = updated.address;
  data.businessHours = updated.businessHours;
  data.facilities = updated.facilities;
  res.redirect("/convenience/data");
});

app.get("/convenience/data/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = convenienceStores[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  res.render("convenience_delete", { data: data, number: number });
});

app.post("/convenience/data/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (convenienceStores[number] === undefined) return res.status(404).send("データが見つかりません");
  convenienceStores.splice(number, 1);
  res.redirect("/convenience/data");
});

app.get("/convenience/data/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = convenienceStores[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  res.render("convenience_detail", { data: data, number: number });
});

// 超特急メンバー一覧・詳細・追加・編集・削除
app.get("/bullettrain/data", (req, res) => {
  res.render("bullettrain", { data: members });
});

app.get("/bullettrain/data/create", (req, res) => {
  const data = { name: "", carNumber: "", performanceRole: "", personalRole: "", color: "", birthday: "", birthplace: "", description: "" };
  res.render("bullettrain_form", { data: data, action: "/bullettrain/data", title: "メンバーを追加", error: "" });
});

app.post("/bullettrain/data", (req, res) => {
  const data = {
    name: req.body.name,
    carNumber: Number(req.body.carNumber),
    performanceRole: req.body.performanceRole,
    personalRole: req.body.personalRole,
    color: req.body.color,
    birthday: req.body.birthday,
    birthplace: req.body.birthplace,
    description: req.body.description
  };
  if (!data.name || !data.carNumber || data.carNumber < 1 || data.carNumber % 1 !== 0 || !data.performanceRole || !data.personalRole || !data.color || !data.birthday || !data.birthplace || !data.description) {
    res.status(400).render("bullettrain_form", { data: data, action: "/bullettrain/data", title: "メンバーを追加", error: "各項目を入力してください。号車番号は1以上の整数にしてください。" });
    return;
  }
  data.id = getNextId(members);
  members.push(data);
  res.redirect("/bullettrain/data");
});

app.get("/bullettrain/data/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = members[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  res.render("bullettrain_form", { data: data, action: "/bullettrain/data/update/" + number, title: "メンバー情報を編集", error: "" });
});

app.post("/bullettrain/data/update/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = members[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  const updated = {
    name: req.body.name,
    carNumber: Number(req.body.carNumber),
    performanceRole: req.body.performanceRole,
    personalRole: req.body.personalRole,
    color: req.body.color,
    birthday: req.body.birthday,
    birthplace: req.body.birthplace,
    description: req.body.description
  };
  if (!updated.name || !updated.carNumber || updated.carNumber < 1 || updated.carNumber % 1 !== 0 || !updated.performanceRole || !updated.personalRole || !updated.color || !updated.birthday || !updated.birthplace || !updated.description) {
    res.status(400).render("bullettrain_form", { data: updated, action: "/bullettrain/data/update/" + number, title: "メンバー情報を編集", error: "各項目を入力してください。号車番号は1以上の整数にしてください。" });
    return;
  }
  data.name = updated.name;
  data.carNumber = updated.carNumber;
  data.performanceRole = updated.performanceRole;
  data.personalRole = updated.personalRole;
  data.color = updated.color;
  data.birthday = updated.birthday;
  data.birthplace = updated.birthplace;
  data.description = updated.description;
  res.redirect("/bullettrain/data");
});

app.get("/bullettrain/data/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = members[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  res.render("bullettrain_delete", { data: data, number: number });
});

app.post("/bullettrain/data/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (members[number] === undefined) return res.status(404).send("データが見つかりません");
  members.splice(number, 1);
  res.redirect("/bullettrain/data");
});

app.get("/bullettrain/data/:number", (req, res) => {
  const number = Number(req.params.number);
  const data = members[number];
  if (data === undefined) return res.status(404).send("データが見つかりません");
  res.render("bullettrain_detail", { data: data, number: number });
});

app.use((req, res) => {
  res.status(404).send("ページが見つかりません");
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
