const STORAGE_KEY = "people-notebook-card-v2";

const MBTI_OPTIONS = [
  ["E", "외향"], ["I", "내향"],
  ["S", "감각"], ["N", "직관"],
  ["T", "사고"], ["F", "감정"],
  ["J", "판단"], ["P", "인식"]
];

const defaultCard = {
  name: "",
  title: "",
  age: "",
  birthday: "",
  job: "",
  position: "",
  company: "",
  team: "",
  relationship: "",
  firstMet: "",
  phone: "",
  email: "",
  slack: "",
  otherContacts: [],
  personalityTags: "",
  personalityMemo: "",
  caution: "",
  memo: "",
  mbti: [],
  photoDataUrl: "",
  preferences: {
    favoriteFood: "",
    coffee: "",
    cannotEat: "",
    music: "",
    extra: ""
  }
};

let card = loadCard();
let isEditMode = false;

const root = document.body;
const saveButton = document.getElementById("saveButton");
const toggleEditButton = document.getElementById("toggleEditButton");
const photoInput = document.getElementById("photoInput");
const photoPreview = document.getElementById("photoPreview");
const modal = document.getElementById("preferencesModal");
const openPreferences = document.getElementById("openPreferences");
const closePreferences = document.getElementById("closePreferences");
const summary = document.getElementById("preferencesSummary");
const viewTemplate = document.getElementById("viewTemplate");
const mbtiKeywords = document.getElementById("mbtiKeywords");
const addContactButton = document.getElementById("addContactButton");
const otherContactsWrap = document.getElementById("otherContacts");
const birthdayInput = document.getElementById("birthdayInput");
const ageInput = document.getElementById("ageInput");
const modeBanner = document.getElementById("modeBanner");

function loadCard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultCard);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultCard),
      ...parsed,
      otherContacts: Array.isArray(parsed.otherContacts) ? parsed.otherContacts : [],
      preferences: { ...defaultCard.preferences, ...(parsed.preferences || {}) }
    };
  } catch {
    return structuredClone(defaultCard);
  }
}

function persistCard() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(card));
}

function renderMBTIOptions() {
  mbtiKeywords.innerHTML = "";
  const selected = new Set(card.mbti || []);

  MBTI_OPTIONS.forEach(([code, label]) => {
    const item = document.createElement("label");
    item.className = "mbti-item";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = code;
    input.checked = selected.has(code);
    input.addEventListener("change", () => {
      if (!isEditMode) return;
      const next = new Set(card.mbti || []);
      if (input.checked) next.add(code);
      else next.delete(code);
      card.mbti = [...next];
    });

    const text = document.createElement("span");
    text.textContent = `${code} (${label})`;

    item.appendChild(input);
    item.appendChild(text);
    mbtiKeywords.appendChild(item);
  });
}

function renderContacts() {
  otherContactsWrap.innerHTML = "";
  if (!card.otherContacts.length) {
    const empty = document.createElement("p");
    empty.className = "hint";
    empty.textContent = "추가된 기타 연락처가 없습니다.";
    otherContactsWrap.appendChild(empty);
    return;
  }

  card.otherContacts.forEach((value, index) => {
    const row = document.createElement("div");
    row.className = "stack-item";

    const input = document.createElement("input");
    input.type = "text";
    input.value = value;
    input.placeholder = "예: 텔레그램 @username";
    input.addEventListener("input", () => {
      if (!isEditMode) return;
      card.otherContacts[index] = input.value;
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.textContent = "삭제";
    remove.addEventListener("click", () => {
      if (!isEditMode) return;
      card.otherContacts.splice(index, 1);
      renderContacts();
      applyReadonlyState();
    });

    row.appendChild(input);
    row.appendChild(remove);
    otherContactsWrap.appendChild(row);
  });
}

function calculateAgeFromBirthday(birthdayValue) {
  if (!birthdayValue) return "";
  const birthDate = new Date(birthdayValue);
  if (Number.isNaN(birthDate.getTime())) return "";

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const hasNotHadBirthday =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate());
  if (hasNotHadBirthday) age -= 1;
  return Math.max(age, 0).toString();
}

function deriveBirthdayYearFromAge(ageValue) {
  if (ageValue === "" || ageValue === null) return "";
  const age = Number(ageValue);
  if (!Number.isFinite(age) || age < 0) return "";

  const today = new Date();
  const year = today.getFullYear() - Math.floor(age);
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function render() {
  document.querySelectorAll("[data-field]").forEach((el) => {
    const key = el.dataset.field;
    el.value = card[key] ?? "";
  });

  document.querySelectorAll("[data-pref]").forEach((el) => {
    const key = el.dataset.pref;
    el.value = card.preferences[key] || "";
  });

  photoPreview.src = card.photoDataUrl || "https://placehold.co/320x320/e8eef8/6d7784?text=Profile";
  renderMBTIOptions();
  renderContacts();
  renderPreferenceSummary();
  applyReadonlyState();
}

function renderPreferenceSummary() {
  summary.innerHTML = "";
  const labels = {
    favoriteFood: "음식",
    coffee: "커피",
    cannotEat: "못 먹는 것",
    music: "음악",
    extra: "추가"
  };

  Object.entries(card.preferences).forEach(([key, value]) => {
    if (!value.trim()) return;
    const chip = viewTemplate.content.firstElementChild.cloneNode(true);
    chip.textContent = `${labels[key]}: ${value.replace(/\n/g, ", ")}`;
    summary.appendChild(chip);
  });

  if (!summary.children.length) {
    const chip = viewTemplate.content.firstElementChild.cloneNode(true);
    chip.textContent = "기록된 취향 정보가 없습니다.";
    summary.appendChild(chip);
  }
}

function applyReadonlyState() {
  root.classList.toggle("readonly", !isEditMode);
  root.classList.toggle("mode-editing", isEditMode);
  toggleEditButton.textContent = isEditMode ? "편집 잠금" : "편집 활성화";
  toggleEditButton.setAttribute("aria-pressed", String(isEditMode));
  saveButton.disabled = !isEditMode;
  addContactButton.disabled = !isEditMode;
  modeBanner.textContent = isEditMode
    ? "편집 모드가 활성화되었습니다. 변경 후 저장 버튼을 눌러 주세요."
    : "현재 읽기 전용(편집 비활성화) 상태입니다. '편집 활성화'를 눌러야 수정할 수 있습니다.";
}

function bindInputs() {
  document.querySelectorAll("[data-field]").forEach((el) => {
    el.addEventListener("input", () => {
      if (!isEditMode) return;
      card[el.dataset.field] = el.value;
    });
  });

  birthdayInput.addEventListener("input", () => {
    if (!isEditMode) return;
    card.birthday = birthdayInput.value;
    const nextAge = calculateAgeFromBirthday(birthdayInput.value);
    card.age = nextAge;
    ageInput.value = nextAge;
  });

  ageInput.addEventListener("input", () => {
    if (!isEditMode) return;
    card.age = ageInput.value;
    if (ageInput.value === "") return;
    const inferredBirthday = deriveBirthdayYearFromAge(ageInput.value);
    if (!inferredBirthday) return;
    card.birthday = inferredBirthday;
    birthdayInput.value = inferredBirthday;
  });

  document.querySelectorAll("[data-pref]").forEach((el) => {
    el.addEventListener("input", () => {
      if (!isEditMode) return;
      card.preferences[el.dataset.pref] = el.value;
      renderPreferenceSummary();
    });
  });

  addContactButton.addEventListener("click", () => {
    if (!isEditMode) return;
    card.otherContacts.push("");
    renderContacts();
    applyReadonlyState();
  });

  photoInput.addEventListener("change", async () => {
    if (!isEditMode) return;
    const file = photoInput.files?.[0];
    if (!file) return;
    card.photoDataUrl = await fileToDataUrl(file);
    photoPreview.src = card.photoDataUrl;
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

toggleEditButton.addEventListener("click", () => {
  isEditMode = !isEditMode;
  applyReadonlyState();
});

saveButton.addEventListener("click", () => {
  persistCard();
  isEditMode = false;
  applyReadonlyState();
});

openPreferences.addEventListener("click", () => {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
});

closePreferences.addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

bindInputs();
render();
