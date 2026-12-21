(() => {
  "use strict";
  const config = window.WORKSHOP || {};
  const deadline = Date.parse(config.registrationDeadline || "");
  let checkout = "";
  try { const url = new URL(config.paymentLink); if (url.protocol === "https:") checkout = url.href; } catch {}
  const ready = Boolean(config.date && config.time && config.price && Number.isFinite(deadline) && checkout);
  for (const key of ["date","time","break","price","format"]) {
    if (config[key]) document.querySelectorAll('[data-detail="'+key+'"]').forEach(el => el.textContent = config[key]);
  }
  const buttons = [...document.querySelectorAll("[data-register]")];
  const count = document.getElementById("countdown");
  const deadlineLabel = document.getElementById("deadline-label");
  const status = document.getElementById("registration-status");
  const final = document.querySelector("[data-final]");
  function updateDeadline() {
    const remaining = deadline - Date.now();
    const expired = Number.isFinite(deadline) && remaining <= 0;
    const open = ready && !expired;
    buttons.forEach(el => el.href = open ? checkout : "#register");
    if (open) final.removeAttribute("aria-disabled"); else final.setAttribute("aria-disabled","true");
    status.textContent = open ? "Continue to checkout to reserve your seat." : expired ? "Registration is closed." : "Registration details coming soon.";
    count.hidden = !Number.isFinite(deadline) || expired;
    deadlineLabel.textContent = expired ? "Registration has closed" : Number.isFinite(deadline) ? "Registration closes in" : "Registration details coming soon";
    if (count.hidden) return false;
    const seconds = Math.ceil(remaining / 1000);
    const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
    ["days","hours","minutes","seconds"].forEach((key,i) => { document.getElementById(key).textContent = String(parts[i]).padStart(2,"0"); });
    return true;
  }
  if (updateDeadline()) { const timer = setInterval(() => { if (!updateDeadline()) clearInterval(timer); },1000); }
  final.addEventListener("click",event => { if(final.getAttribute("aria-disabled")==="true") event.preventDefault(); });
  const sliders = ["health","purpose","joy"].map(id => document.getElementById(id));
  function updateScore() {
    let total = 0;
    sliders.forEach(slider => { const n = Number(slider.value); total += n; document.getElementById(slider.id+"-value").value = String(n); });
    document.getElementById("total").textContent = total;
    document.getElementById("score-track").setAttribute("aria-valuenow",String(total));
    document.getElementById("score-fill").style.width = (total / 30 * 100)+"%";
  }
  sliders.forEach(slider => slider.addEventListener("input",updateScore));
  updateScore();
})();
