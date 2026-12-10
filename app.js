"use strict";

const testAnswers = [
  [
    0,
    "1469"
  ],
  [
    1,
    "Una monarquía con coronas e instituciones diferenciadas"
  ],
  [
    1,
    "Alcaçovas"
  ],
  [
    0,
    "La Santa Hermandad"
  ],
  [
    1,
    "El corregidor"
  ],
  [
    0,
    "1478"
  ],
  [
    1,
    "Boabdil"
  ],
  [
    0,
    "Capitulaciones de Santa Fe"
  ],
  [
    1,
    "Tordesillas"
  ],
  [
    2,
    "1515"
  ]
];
const trueFalseAnswers = [
  [
    0,
    null
  ],
  [
    1,
    "La Concordia de Segovia organizó el gobierno de Isabel y Fernando en Castilla. Las dos coronas conservaron sus leyes e instituciones."
  ],
  [
    0,
    null
  ],
  [
    1,
    "El nuevo tribunal fue autorizado por el papado y quedó bajo fuerte control de la monarquía."
  ],
  [
    0,
    null
  ],
  [
    0,
    null
  ],
  [
    1,
    "El Tratado de Tordesillas fue acordado por los Reyes Católicos y Juan II de Portugal."
  ],
  [
    0,
    null
  ],
  [
    1,
    "Isabel I de Castilla falleció en 1504. Fernando II de Aragón falleció en 1516."
  ],
  [
    0,
    null
  ]
];
const number = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

document.querySelectorAll(".interactive").forEach(element => { element.hidden = false; });

const copyStatus = document.querySelector("#aviso-copia");
document.querySelectorAll("[data-copy]").forEach(button => {
  button.addEventListener("click", async () => {
    const prompt = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(prompt.textContent.trim());
      button.textContent = "Copiado";
      copyStatus.textContent = "Prompt copiado al portapapeles.";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(prompt);
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "Texto seleccionado";
      copyStatus.textContent = "Texto seleccionado. Usa el atajo de copiar de tu dispositivo.";
    }
    window.clearTimeout(button.resetLabel);
    button.resetLabel = window.setTimeout(() => { button.textContent = "Copiar prompt"; }, 2300);
  });
});

const metric = document.querySelector("#metrica");
const chart = document.querySelector(".chart");
const bars = Array.from(chart.querySelectorAll(".chart-row"));
metric.addEventListener("change", () => {
  const total = metric.value === "total";
  const maximum = total ? 20 : 5;
  const values = bars.map(row => {
    const scores = row.dataset.scores.split(",").map(Number);
    return total ? scores.reduce((sum, score) => sum + score, 0) : scores[Number(metric.value)];
  });
  const metricLabel = metric.selectedOptions[0].textContent;
  chart.setAttribute("aria-label", metricLabel + " sobre " + maximum);
  bars.forEach((row, i) => {
    row.classList.toggle("is-best", values[i] === Math.max(...values));
    row.querySelector(".bar").style.setProperty("--score", (values[i] / maximum * 100) + "%");
    row.querySelector(".bar-value").textContent = values[i] + "/" + maximum;
  });
  document.querySelector("#aviso-grafico").textContent = "Gráfico actualizado. " + metricLabel + " sobre " + maximum + ".";
});

const indexLinks = Array.from(document.querySelectorAll(".page-index a"));
const sections = indexLinks.map(link => document.querySelector(link.hash));
let checkingScroll = false;
function updateIndex() {
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= 160) current = i;
  });
  indexLinks.forEach((link, i) => {
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  checkingScroll = false;
}
window.addEventListener("scroll", () => {
  if (!checkingScroll) {
    checkingScroll = true;
    window.requestAnimationFrame(updateIndex);
  }
}, { passive: true });
updateIndex();

function setupCorrections(form, answers, isTrueFalse) {
  const cards = Array.from(form.querySelectorAll(".question"));
  const result = form.querySelector(".quiz-result");
  const maxAutomatic = isTrueFalse ? answers.reduce((sum, [answer]) => sum + (answer === 0 ? 2 : 1), 0) : answers.length * 2;

  form.addEventListener("submit", event => {
    event.preventDefault();
    let correct = 0;
    let answered = 0;
    let tenths = 0;
    cards.forEach((card, i) => {
      const [expected, explanation] = answers[i];
      const selected = card.querySelector("input[type=radio]:checked");
      const feedback = card.querySelector(".feedback");
      const matches = selected !== null && Number(selected.value) === expected;
      const solution = isTrueFalse ? (expected === 0 ? "Verdadero" : "Falso") : explanation;
      if (selected) answered += 1;
      if (matches) {
        correct += 1;
        tenths += isTrueFalse && expected === 1 ? 1 : 2;
      }
      feedback.dataset.state = !selected ? "empty" : matches ? "correct" : "incorrect";
      const outcome = !selected ? "Sin responder." : matches ? "Correcta." : "Incorrecta.";
      feedback.textContent = outcome + " Respuesta: " + solution + "." + (isTrueFalse && explanation ? " " + explanation : "");
      feedback.hidden = false;
    });
    const details = isTrueFalse ? " Puntos por clasificación: " + number.format(tenths / 10) + " de " + number.format(maxAutomatic / 10) + ". Revisa aparte el texto de las correcciones." : " Puntuación: " + number.format(tenths / 10) + " de 2.";
    result.textContent = correct + " de " + answers.length + " correctas. " + (answers.length - answered) + " sin responder." + details;
    result.hidden = false;
    result.focus();
  });

  form.addEventListener("reset", () => {
    result.hidden = true;
    result.textContent = "";
    cards.forEach(card => {
      const feedback = card.querySelector(".feedback");
      feedback.hidden = true;
      feedback.textContent = "";
      delete feedback.dataset.state;
    });
  });
}

setupCorrections(document.querySelector("#form-test"), testAnswers, false);
setupCorrections(document.querySelector("#form-vf"), trueFalseAnswers, true);

const examParts = Array.from(document.querySelectorAll(".exam-part"));
let printStates = [];
window.addEventListener("beforeprint", () => {
  printStates = examParts.map(detail => detail.open);
  examParts.forEach(detail => { detail.open = true; });
});
window.addEventListener("afterprint", () => {
  examParts.forEach((detail, i) => { detail.open = printStates[i]; });
});
document.querySelector("#imprimir").addEventListener("click", () => window.print());
