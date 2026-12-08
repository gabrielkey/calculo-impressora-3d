import { MARKUP_PRESETS } from "./config/constants.js";
import { calculatePricing } from "./core/pricing.js";
import { extractPrintData } from "./services/printReader.js";
import { loadSettings, saveSettings } from "./services/settingsStorage.js";
import { byId } from "./ui/dom.js";
import { createJobForm } from "./ui/jobForm.js";
import { createPresetPicker } from "./ui/presetPicker.js";
import { createResultView } from "./ui/resultView.js";
import { createSettingsForm } from "./ui/settingsForm.js";
import { createStatus } from "./ui/status.js";
import { readFileAsBase64 } from "./utils/file.js";
import { formatDecimal, parseNumber } from "./utils/number.js";

const SAVED_MESSAGE_MS = 1600;
const TITLE_RESTORE_DELAY_MS = 800;
const FALLBACK_IMAGE_TYPE = "image/jpeg";

/* ---------- estado da tela ---------- */

const savedSettings = loadSettings();

const state = {
  /** @type {import("./core/pricing.js").Depreciation} */
  depreciation: { percent: 100, manualValue: null },
  markup: savedSettings.markup,
};

/* ---------- componentes ---------- */

const jobForm = createJobForm();
const resultView = createResultView();
const printStatus = createStatus(byId("printStatus"));
const settingsStatus = createStatus(byId("settingsStatus"));
const settingsForm = createSettingsForm(byId("settings"), { onChange: persistSettings });

createPresetPicker({
  group: byId("depreciationChips"),
  customBox: byId("depreciationCustomBox"),
  customInput: byId("depreciationCustom"),
  onChange({ option, isCustom, customText }) {
    if (isCustom) {
      // Campo vazio: continua valendo o último percentual escolhido.
      state.depreciation.manualValue = customText.trim() === "" ? null : parseNumber(customText);
    } else {
      state.depreciation = { percent: parseNumber(option), manualValue: null };
    }
  },
});

const markupPicker = createPresetPicker({
  group: byId("markupChips"),
  customBox: byId("markupCustomBox"),
  customInput: byId("markupCustom"),
  onChange({ option, isCustom, customText }) {
    state.markup = parseNumber(isCustom ? customText : option);
    persistSettings();
  },
});

/* ---------- ações ---------- */

function persistSettings() {
  saveSettings({ ...settingsForm.read(), markup: state.markup });
  settingsStatus.flash("valores guardados", SAVED_MESSAGE_MS);
}

function handleCalculate() {
  const job = jobForm.read();
  if (job.weightGrams <= 0 || job.hours <= 0) {
    printStatus.error("preencha o peso e o tempo da impressão");
    return;
  }

  const settings = settingsForm.read();
  const pricing = calculatePricing({ ...job, depreciation: state.depreciation, markup: state.markup }, settings);

  resultView.render({ job, settings, depreciation: state.depreciation, markup: state.markup, pricing });
  resultView.show();
  printStatus.clear();
  persistSettings();
  resultView.scrollIntoView();
}

/** Abre a janela de impressão; o nome da peça vira o nome sugerido do PDF. */
function handleExportPdf() {
  const { name } = jobForm.read();
  const originalTitle = document.title;
  if (name) document.title = `${toSafeFileName(name)} orçamento`;
  window.print();
  setTimeout(() => {
    document.title = originalTitle;
  }, TITLE_RESTORE_DELAY_MS);
}

function handleNewPart() {
  jobForm.reset();
  resultView.hide();
  printStatus.clear();
  window.scrollTo({ top: 0, behavior: "smooth" });
  jobForm.focusName();
}

/** @param {Event} event */
async function handlePrintFile(event) {
  const input = /** @type {HTMLInputElement} */ (event.currentTarget);
  const file = input.files?.[0];
  if (!file) return;
  input.value = ""; // permite escolher o mesmo arquivo de novo

  printStatus.info("lendo a imagem...");

  let base64;
  try {
    base64 = await readFileAsBase64(file);
  } catch {
    printStatus.error("não consegui abrir esse arquivo");
    return;
  }

  try {
    const { grams, hours } = await extractPrintData(base64, file.type || FALLBACK_IMAGE_TYPE);
    const found = [];

    if (grams !== null) {
      const text = formatDecimal(grams, 0);
      jobForm.setWeight(text);
      found.push(`${text} g`);
    }
    if (hours !== null) {
      const text = formatDecimal(hours, 2);
      jobForm.setTime(text);
      found.push(`${text} h`);
    }

    printStatus.info(
      found.length ? `peguei ${found.join(" e ")}, confira e calcule` : "não achei os dados nessa imagem",
    );
  } catch {
    printStatus.error("a leitura da foto precisa de internet, digite os dados na mão");
  }
}

/** Remove caracteres que não podem aparecer em nome de arquivo. */
function toSafeFileName(text) {
  return text.replace(/[\\/:*?"<>|]/g, "");
}

/* ---------- início ---------- */

function init() {
  settingsForm.fill(savedSettings);

  if (MARKUP_PRESETS.includes(state.markup)) {
    markupPicker.select(String(state.markup));
  } else {
    markupPicker.selectCustom(formatDecimal(state.markup, 0));
  }

  byId("calculateButton").addEventListener("click", handleCalculate);
  byId("pdfButton").addEventListener("click", handleExportPdf);
  byId("newPartButton").addEventListener("click", handleNewPart);
  byId("readPrintButton").addEventListener("click", () => byId("printFile").click());
  byId("printFile").addEventListener("change", handlePrintFile);
}

init();
