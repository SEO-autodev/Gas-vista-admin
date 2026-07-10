const form = document.querySelector("#surveyForm");
const progressBar = document.querySelector("#progressBar");
const progressText = document.querySelector("#progressText");
const severity = document.querySelector("#severity");
const severityValue = document.querySelector("#severityValue");
const saveDraft = document.querySelector("#saveDraft");
const successState = document.querySelector("#successState");
const downloadResponse = document.querySelector("#downloadResponse");
const newResponse = document.querySelector("#newResponse");

const storageKey = "gasVistaSurveyDraft";
const responsesKey = "gasVistaSurveyResponses";
let latestResponse = null;

function groupedFields() {
  const names = new Set();
  form.querySelectorAll("input[name], textarea[name]").forEach((field) => names.add(field.name));
  return [...names].map((name) => [...form.querySelectorAll(`[name="${CSS.escape(name)}"]`)]);
}

function fieldHasValue(fields) {
  const first = fields[0];

  if (first.type === "radio" || first.type === "checkbox") {
    return fields.some((field) => field.checked);
  }

  return first.value.trim().length > 0;
}

function isRequiredGroup(fields) {
  return fields.some((field) => field.required);
}

function updateProgress() {
  const requiredGroups = groupedFields().filter(isRequiredGroup);
  const completed = requiredGroups.filter(fieldHasValue).length;
  const percent = requiredGroups.length ? Math.round((completed / requiredGroups.length) * 100) : 0;

  progressBar.style.width = `${percent}%`;
  progressText.textContent = `${percent}% complete`;
}

function showError(fields, message) {
  const container = fields[0].closest(".field");
  if (!container || container.querySelector(".field-error")) return;

  fields.forEach((field) => field.classList.add("invalid"));
  const error = document.createElement("p");
  error.className = "field-error";
  error.textContent = message;
  container.appendChild(error);
}

function clearErrors() {
  form.querySelectorAll(".invalid").forEach((field) => field.classList.remove("invalid"));
  form.querySelectorAll(".field-error").forEach((error) => error.remove());
}

function validateForm() {
  clearErrors();

  const missing = groupedFields()
    .filter(isRequiredGroup)
    .filter((fields) => !fieldHasValue(fields));

  missing.forEach((fields) => showError(fields, "Please answer this question."));

  if (missing.length) {
    missing[0][0].closest(".field").scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }

  return true;
}

function getFormData() {
  const data = {};

  groupedFields().forEach((fields) => {
    const name = fields[0].name;

    if (fields[0].type === "checkbox") {
      data[name] = fields.filter((field) => field.checked).map((field) => field.value);
      return;
    }

    if (fields[0].type === "radio") {
      const checked = fields.find((field) => field.checked);
      data[name] = checked ? checked.value : "";
      return;
    }

    data[name] = fields[0].value.trim();
  });

  data.submittedAt = new Date().toISOString();
  return data;
}

function restoreDraft() {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return;

  try {
    const draft = JSON.parse(raw);

    Object.entries(draft).forEach(([name, value]) => {
      const fields = [...form.querySelectorAll(`[name="${CSS.escape(name)}"]`)];
      if (!fields.length) return;

      if (fields[0].type === "checkbox") {
        fields.forEach((field) => {
          field.checked = Array.isArray(value) && value.includes(field.value);
        });
        return;
      }

      if (fields[0].type === "radio") {
        fields.forEach((field) => {
          field.checked = field.value === value;
        });
        return;
      }

      fields[0].value = value;
    });
  } catch {
    localStorage.removeItem(storageKey);
  }
}

function saveCurrentDraft() {
  localStorage.setItem(storageKey, JSON.stringify(getFormData()));
  saveDraft.textContent = "Draft saved";
  window.setTimeout(() => {
    saveDraft.textContent = "Save draft";
  }, 1600);
}

function downloadJson(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `gas-vista-response-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function saveResponse(data) {
  const raw = localStorage.getItem(responsesKey);
  let responses = [];

  try {
    responses = raw ? JSON.parse(raw) : [];
  } catch {
    responses = [];
  }

  responses.push(data);
  localStorage.setItem(responsesKey, JSON.stringify(responses));
}

form.addEventListener("input", () => {
  clearErrors();
  updateProgress();
});

form.addEventListener("change", updateProgress);

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateForm()) return;

  latestResponse = getFormData();
  saveResponse(latestResponse);
  localStorage.removeItem(storageKey);
  form.hidden = true;
  successState.hidden = false;
  successState.scrollIntoView({ behavior: "smooth", block: "start" });
});

severity.addEventListener("input", () => {
  severityValue.textContent = severity.value;
});

saveDraft.addEventListener("click", saveCurrentDraft);

downloadResponse.addEventListener("click", () => {
  if (latestResponse) downloadJson(latestResponse);
});

newResponse.addEventListener("click", () => {
  latestResponse = null;
  form.reset();
  severityValue.textContent = severity.value;
  form.hidden = false;
  successState.hidden = true;
  updateProgress();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

restoreDraft();
severityValue.textContent = severity.value;
updateProgress();
