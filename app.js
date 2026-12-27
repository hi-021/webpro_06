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

const systems = {
  tamagotchi: {
    title: "たまごっち図鑑",
    singular: "キャラクター",
    records: tamagotchis,
    columns: [
      { key: "id", label: "ID" },
      { key: "name", label: "キャラクター名" },
      { key: "personality", label: "性格" }
    ],
    fields: [
      { key: "name", label: "キャラクター名", type: "text" },
      { key: "personality", label: "性格", type: "text" },
      { key: "favoriteFood", label: "好きな食べ物", type: "text" },
      { key: "dislikedFood", label: "嫌いな食べ物", type: "text" },
      { key: "description", label: "特徴", type: "textarea" }
    ]
  },
  convenience: {
    title: "近所のコンビニ一覧",
    singular: "店舗",
    records: convenienceStores,
    columns: [
      { key: "id", label: "ID" },
      { key: "name", label: "店舗名" },
      { key: "brand", label: "コンビニの種類" }
    ],
    fields: [
      { key: "name", label: "店舗名", type: "text" },
      { key: "brand", label: "コンビニの種類", type: "text" },
      { key: "address", label: "住所", type: "text" },
      { key: "businessHours", label: "営業時間", type: "text" },
      { key: "facilities", label: "店舗の設備", type: "text" }
    ]
  },
  bullettrain: {
    title: "超特急メンバー紹介",
    singular: "メンバー",
    records: members,
    columns: [
      { key: "carNumber", label: "号車" },
      { key: "name", label: "名前" },
      { key: "personalRole", label: "個人担当" },
      { key: "color", label: "メンバーカラー" }
    ],
    fields: [
      { key: "name", label: "メンバー名", type: "text" },
      { key: "carNumber", label: "号車番号", type: "number" },
      { key: "performanceRole", label: "パフォーマンス担当", type: "text" },
      { key: "personalRole", label: "個人担当", type: "text" },
      { key: "color", label: "メンバーカラー", type: "text" },
      { key: "birthday", label: "生年月日", type: "date" },
      { key: "birthplace", label: "出身地", type: "text" },
      { key: "description", label: "紹介文", type: "textarea" }
    ]
  }
};

function getSystem(name) {
  if (!Object.prototype.hasOwnProperty.call(systems, name)) return null;
  return systems[name];
}

function findRecord(system, id) {
  for (const record of system.records) {
    if (record.id === Number(id)) return record;
  }
  return null;
}

function getNextId(records) {
  let maxId = 0;
  for (const record of records) {
    if (record.id > maxId) maxId = record.id;
  }
  return maxId + 1;
}

function getBaseUrl(name) {
  return "/" + name;
}

function showList(req, res) {
  const system = getSystem(req.params.system);
  if (system === null) return res.status(404).send("ページが見つかりません");
  res.render("crud_list", {
    system: system,
    baseUrl: getBaseUrl(req.params.system)
  });
}

function showDetail(req, res) {
  const system = getSystem(req.params.system);
  if (system === null) return res.status(404).send("ページが見つかりません");
  const record = findRecord(system, req.params.id);
  if (record === null) return res.status(404).send("データが見つかりません");
  res.render("crud_detail", {
    system: system,
    record: record,
    baseUrl: getBaseUrl(req.params.system)
  });
}

function showForm(req, res) {
  const system = getSystem(req.params.system);
  if (system === null) return res.status(404).send("ページが見つかりません");
  res.render("crud_form", {
    system: system,
    record: null,
    baseUrl: getBaseUrl(req.params.system),
    action: getBaseUrl(req.params.system),
    error: ""
  });
}

function startEdit(req, res) {
  const system = getSystem(req.params.system);
  if (system === null) return res.status(404).send("ページが見つかりません");
  const record = findRecord(system, req.params.id);
  if (record === null) return res.status(404).send("データが見つかりません");
  res.render("crud_form", {
    system: system,
    record: record,
    baseUrl: getBaseUrl(req.params.system),
    action: getBaseUrl(req.params.system) + "/" + record.id + "/update",
    error: ""
  });
}

function saveRecord(req, res) {
  const system = getSystem(req.params.system);
  if (system === null) return res.status(404).send("ページが見つかりません");

  const newRecord = {};
  newRecord.id = getNextId(system.records);
  let hasError = false;
  for (const field of system.fields) {
    const value = String(req.body[field.key] || "").trim();
    newRecord[field.key] = value;
    if (value === "") hasError = true;
  }
  if (system === systems.bullettrain) {
    newRecord.carNumber = Number(newRecord.carNumber);
    if (!Number.isInteger(newRecord.carNumber) || newRecord.carNumber < 1) hasError = true;
  }

  if (hasError) {
    res.status(400).render("crud_form", {
      system: system,
      record: newRecord,
      baseUrl: getBaseUrl(req.params.system),
      action: getBaseUrl(req.params.system),
      error: "各項目を正しく入力してください。号車番号は1以上の整数にしてください。"
    });
    return;
  }

  system.records.push(newRecord);
  res.redirect(getBaseUrl(req.params.system));
}

function updateRecord(req, res) {
  const system = getSystem(req.params.system);
  if (system === null) return res.status(404).send("ページが見つかりません");
  const record = findRecord(system, req.params.id);
  if (record === null) return res.status(404).send("データが見つかりません");

  const updatedRecord = {};
  let hasError = false;
  for (const field of system.fields) {
    const value = String(req.body[field.key] || "").trim();
    if (value === "") hasError = true;
    updatedRecord[field.key] = value;
  }
  if (system === systems.bullettrain) {
    updatedRecord.carNumber = Number(updatedRecord.carNumber);
    if (!Number.isInteger(updatedRecord.carNumber) || updatedRecord.carNumber < 1) hasError = true;
  }

  if (hasError) {
    res.status(400).render("crud_form", {
      system: system,
      record: updatedRecord,
      baseUrl: getBaseUrl(req.params.system),
      action: getBaseUrl(req.params.system) + "/" + record.id + "/update",
      error: "各項目を正しく入力してください。号車番号は1以上の整数にしてください。"
    });
    return;
  }
  for (const field of system.fields) {
    record[field.key] = updatedRecord[field.key];
  }
  res.redirect(getBaseUrl(req.params.system));
}

function confirmDelete(req, res) {
  const system = getSystem(req.params.system);
  if (system === null) return res.status(404).send("ページが見つかりません");
  const record = findRecord(system, req.params.id);
  if (record === null) return res.status(404).send("データが見つかりません");
  res.render("crud_delete", {
    system: system,
    record: record,
    baseUrl: getBaseUrl(req.params.system)
  });
}

function deleteRecord(req, res) {
  const system = getSystem(req.params.system);
  if (system === null) return res.status(404).send("ページが見つかりません");
  const record = findRecord(system, req.params.id);
  if (record === null) return res.status(404).send("データが見つかりません");
  const index = system.records.indexOf(record);
  system.records.splice(index, 1);
  res.redirect(getBaseUrl(req.params.system));
}

app.get("/", (req, res) => {
  res.render("apps_home", { systems: systems });
});

app.get("/:system", showList);
app.get("/:system/create", showForm);
app.post("/:system", saveRecord);
app.get("/:system/:id/edit", startEdit);
app.post("/:system/:id/update", updateRecord);
app.get("/:system/:id/delete", confirmDelete);
app.post("/:system/:id/delete", deleteRecord);
app.get("/:system/:id", showDetail);

app.use((req, res) => {
  res.status(404).send("ページが見つかりません");
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
