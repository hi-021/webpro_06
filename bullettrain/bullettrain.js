"use strict";

const members = [
  { id: 1, name: "カイ", carNumber: 2, performanceRole: "メインダンサー", personalRole: "神秘担当", color: "青", birthday: "1994-09-27", birthplace: "神奈川県", description: "ミスタートップバッター" },
  { id: 2, name: "リョウガ", carNumber: 3, performanceRole: "メインダンサー", personalRole: "ガリガリ担当", color: "紫", birthday: "1994-10-23", birthplace: "神奈川県", description: "リーダー" },
  { id: 3, name: "タクヤ", carNumber: 4, performanceRole: "メインダンサー", personalRole: "筋肉担当", color: "緑", birthday: "1994-11-24", birthplace: "東京都", description: "みどりの窓口" }
];
let editingId = null;
const fields = ["name", "carNumber", "performanceRole", "personalRole", "color", "birthday", "birthplace", "description"];
const labels = { name: "メンバー名", carNumber: "号車番号", performanceRole: "パフォーマンス担当", personalRole: "個人担当", color: "メンバーカラー", birthday: "生年月日", birthplace: "出身地", description: "紹介文" };
const list = document.getElementById("data-list"), form = document.getElementById("data-form"), detail = document.getElementById("detail"), formTitle = document.getElementById("form-title"), message = document.getElementById("form-message");

function makeButton(label, action, style) { const button = document.createElement("button"); button.type = "button"; button.textContent = label; button.className = style; button.addEventListener("click", action); return button; }
function displayList() {
  list.replaceChildren();
  for (const item of members) {
    const row = document.createElement("tr");
    [item.carNumber, item.name, item.personalRole, item.color].forEach((value) => { const cell = document.createElement("td"); cell.textContent = value; row.appendChild(cell); });
    const actions = document.createElement("td"); actions.className = "actions";
    actions.append(makeButton("詳細", () => displayDetail(item.id), "secondary"), makeButton("編集", () => startEdit(item.id), "secondary"), makeButton("削除", () => deleteMember(item.id), "danger"));
    row.appendChild(actions); list.appendChild(row);
  }
  document.getElementById("empty-state").hidden = members.length !== 0;
}
function displayDetail(id) {
  const item = members.find((entry) => entry.id === id); if (!item) return;
  detail.replaceChildren(); const heading = document.createElement("h2"); heading.textContent = `${item.name} のプロフィール`; detail.appendChild(heading);
  const dl = document.createElement("dl"); for (const field of fields) { const dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = labels[field]; dd.textContent = field === "carNumber" ? `${item[field]}号車` : item[field]; dl.append(dt, dd); }
  detail.append(dl); detail.hidden = false; detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function startEdit(id) {
  const item = members.find((entry) => entry.id === id); if (!item) return; editingId = id;
  for (const field of fields) form.elements[field].value = item[field]; formTitle.textContent = "メンバー情報を編集"; message.textContent = ""; form.scrollIntoView({ behavior: "smooth", block: "center" });
}
function saveMember(event) {
  event.preventDefault(); const values = Object.fromEntries(fields.map((field) => [field, form.elements[field].value.trim()]));
  if (fields.some((field) => !values[field])) { message.textContent = "すべての項目を入力してください。"; return; }
  values.carNumber = Number(values.carNumber);
  if (!Number.isInteger(values.carNumber) || values.carNumber < 1) { message.textContent = "号車番号は1以上の整数で入力してください。"; return; }
  if (editingId === null) { const id = members.reduce((max, item) => Math.max(max, item.id), 0) + 1; members.push({ id, ...values }); }
  else { const item = members.find((entry) => entry.id === editingId); if (!item) return; Object.assign(item, values); }
  clearForm(); displayList();
}
function deleteMember(id) {
  const item = members.find((entry) => entry.id === id); if (!item || !window.confirm(`${item.name} を削除しますか？`)) return;
  members.splice(members.indexOf(item), 1); if (editingId === id) clearForm(); detail.hidden = true; displayList();
}
function clearForm() { form.reset(); editingId = null; formTitle.textContent = "新しいメンバーを追加"; message.textContent = ""; }
document.getElementById("add-button").addEventListener("click", () => { clearForm(); form.scrollIntoView({ behavior: "smooth", block: "center" }); form.elements.name.focus(); });
document.getElementById("cancel-button").addEventListener("click", clearForm); form.addEventListener("submit", saveMember); displayList();
