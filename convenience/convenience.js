"use strict";

const convenienceStores = [
  { id: 1, name: "蘇我駅西口店", brand: "セブンイレブン", address: "蘇我駅西口", businessHours: "24時間", facilities: "コピー機" },
  { id: 2, name: "蘇我駅西口店", brand: "ローソン", address: "蘇我駅西口", businessHours: "24時間", facilities: "Loppi" },
  { id: 3, name: "千葉末広四丁目店", brand: "ファミリーマート", address: "くすりの福太郎の隣", businessHours: "24時間", facilities: "ゆうちょATM" }
];
let editingId = null;
const fields = ["name", "brand", "address", "businessHours", "facilities"];
const labels = { name: "店舗名", brand: "コンビニの種類", address: "住所", businessHours: "営業時間", facilities: "店舗の設備" };
const list = document.getElementById("data-list"), form = document.getElementById("data-form"), detail = document.getElementById("detail"), formTitle = document.getElementById("form-title"), message = document.getElementById("form-message");

function makeButton(label, action, style) { const button = document.createElement("button"); button.type = "button"; button.textContent = label; button.className = style; button.addEventListener("click", action); return button; }
function displayList() {
  list.replaceChildren();
  for (const item of convenienceStores) {
    const row = document.createElement("tr");
    [item.id, item.name, item.brand].forEach((value) => { const cell = document.createElement("td"); cell.textContent = value; row.appendChild(cell); });
    const actions = document.createElement("td"); actions.className = "actions";
    actions.append(makeButton("詳細", () => displayDetail(item.id), "secondary"), makeButton("編集", () => startEdit(item.id), "secondary"), makeButton("削除", () => deleteConvenienceStore(item.id), "danger"));
    row.appendChild(actions); list.appendChild(row);
  }
  document.getElementById("empty-state").hidden = convenienceStores.length !== 0;
}
function displayDetail(id) {
  const item = convenienceStores.find((entry) => entry.id === id); if (!item) return;
  detail.replaceChildren(); const heading = document.createElement("h2"); heading.textContent = `${item.name} の店舗情報`; detail.appendChild(heading);
  const dl = document.createElement("dl"); for (const field of fields) { const dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = labels[field]; dd.textContent = item[field]; dl.append(dt, dd); }
  detail.append(dl); detail.hidden = false; detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function startEdit(id) {
  const item = convenienceStores.find((entry) => entry.id === id); if (!item) return; editingId = id;
  for (const field of fields) form.elements[field].value = item[field]; formTitle.textContent = "店舗情報を編集"; message.textContent = ""; form.scrollIntoView({ behavior: "smooth", block: "center" });
}
function saveConvenienceStore(event) {
  event.preventDefault(); const values = Object.fromEntries(fields.map((field) => [field, form.elements[field].value.trim()]));
  if (fields.some((field) => !values[field])) { message.textContent = "すべての項目を入力してください。"; return; }
  if (editingId === null) { const id = convenienceStores.reduce((max, item) => Math.max(max, item.id), 0) + 1; convenienceStores.push({ id, ...values }); }
  else { const item = convenienceStores.find((entry) => entry.id === editingId); if (!item) return; Object.assign(item, values); }
  clearForm(); displayList();
}
function deleteConvenienceStore(id) {
  const item = convenienceStores.find((entry) => entry.id === id); if (!item || !window.confirm(`${item.name} を削除しますか？`)) return;
  convenienceStores.splice(convenienceStores.indexOf(item), 1); if (editingId === id) clearForm(); detail.hidden = true; displayList();
}
function clearForm() { form.reset(); editingId = null; formTitle.textContent = "新しい店舗を追加"; message.textContent = ""; }
document.getElementById("add-button").addEventListener("click", () => { clearForm(); form.scrollIntoView({ behavior: "smooth", block: "center" }); form.elements.name.focus(); });
document.getElementById("cancel-button").addEventListener("click", clearForm); form.addEventListener("submit", saveConvenienceStore); displayList();
