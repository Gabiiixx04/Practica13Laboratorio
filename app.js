"use strict";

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

