"use strict";

const tamagotchis = [
  { id: 1, name: "まめっち", personality: "まじめ", favoriteFood: "オムライス", dislikedFood: "ピーマン", description: "勉強が得意で、いつも前向き。" },
  { id: 2, name: "くちぱっち", personality: "のんびり", favoriteFood: "たこやき", dislikedFood: "からいもの", description: "食べることが大好き。" },
  { id: 3, name: "めめっち", personality: "明るい", favoriteFood: "プリン", dislikedFood: "納豆", description: "おしゃれが好き。" }
];
let editingId = null;

const fields = ["name", "personality", "favoriteFood", "dislikedFood", "description"];
const labels = { name: "キャラクター名", personality: "性格", favoriteFood: "好きな食べ物", dislikedFood: "嫌いな食べ物", description: "特徴" };
const list = document.getElementById("data-list");
const form = document.getElementById("data-form");
const detail = document.getElementById("detail");
const formTitle = document.getElementById("form-title");
const message = document.getElementById("form-message");

function displayList() {
  list.replaceChildren();
  for (const item of tamagotchis) {
    const row = document.createElement("tr");
    [item.id, item.name, item.personality].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });
    const actions = document.createElement("td");
    actions.className = "actions";
    actions.append(
      makeButton("詳細", () => displayDetail(item.id), "secondary"),
      makeButton("編集", () => startEdit(item.id), "secondary"),
      makeButton("削除", () => deleteTamagotchi(item.id), "danger")
    );
    row.appendChild(actions);
    list.appendChild(row);
  }
  document.getElementById("empty-state").hidden = tamagotchis.length !== 0;
}

function makeButton(label, action, style) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.className = style;
  button.addEventListener("click", action);
  return button;
}

function displayDetail(id) {
  const item = tamagotchis.find((entry) => entry.id === id);
  if (!item) return;
  detail.replaceChildren();
  const heading = document.createElement("h2");
  heading.textContent = `${item.name} のプロフィール`;
  detail.appendChild(heading);
  const dl = document.createElement("dl");
  for (const field of fields) {
    const dt = document.createElement("dt");
    dt.textContent = labels[field];
    const dd = document.createElement("dd");
    dd.textContent = item[field];
    dl.append(dt, dd);
  }
  detail.append(dl);
  detail.hidden = false;
  detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function startEdit(id) {
  const item = tamagotchis.find((entry) => entry.id === id);
  if (!item) return;
  editingId = id;
  for (const field of fields) form.elements[field].value = item[field];
  formTitle.textContent = "キャラクターを編集";
  message.textContent = "";
  form.scrollIntoView({ behavior: "smooth", block: "center" });
}

function saveTamagotchi(event) {
  event.preventDefault();
  const values = Object.fromEntries(fields.map((field) => [field, form.elements[field].value.trim()]));
  if (fields.some((field) => !values[field])) {
    message.textContent = "すべての項目を入力してください。";
    return;
  }
  if (editingId === null) {
    const id = tamagotchis.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    tamagotchis.push({ id, ...values });
  } else {
    const item = tamagotchis.find((entry) => entry.id === editingId);
    if (!item) return;
    Object.assign(item, values);
  }
  clearForm();
  displayList();
}

function deleteTamagotchi(id) {
  const item = tamagotchis.find((entry) => entry.id === id);
  if (!item || !window.confirm(`${item.name} を削除しますか？`)) return;
  tamagotchis.splice(tamagotchis.indexOf(item), 1);
  if (editingId === id) clearForm();
  if (!detail.hidden) detail.hidden = true;
  displayList();
}

function clearForm() {
  form.reset();
  editingId = null;
  formTitle.textContent = "新しいキャラクターを追加";
  message.textContent = "";
}

document.getElementById("add-button").addEventListener("click", () => {
  clearForm();
  form.scrollIntoView({ behavior: "smooth", block: "center" });
  form.elements.name.focus();
});
document.getElementById("cancel-button").addEventListener("click", clearForm);
form.addEventListener("submit", saveTamagotchi);
displayList();
