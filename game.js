"use strict";

const get = id => document.getElementById(id);
const reserve = 90 * 60 * 1000;
const penalty = 15 * 60 * 1000;
const storageKey = "macizo-helado-v1";
const newState = () => ({ index: 0, phase: "ready", deadline: 0, remaining: reserve, errors: 0 });
const closeEnough = (actual, expected) => Math.abs(actual - expected) <= .00051;
let state = restore();
let groups = [];

function restore() {
  try {
    const loaded = JSON.parse(localStorage.getItem(storageKey));
    if (loaded && Number.isInteger(loaded.index) && loaded.index >= 0 && loaded.index < missions.length &&
        ["ready","active","passed","failed","won"].includes(loaded.phase) &&
        [loaded.deadline, loaded.remaining, loaded.errors].every(Number.isFinite)) return loaded;
  } catch {}
  return newState();
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
}

function remainingTime() {
  return ["active","passed"].includes(state.phase) ? Math.max(0, state.deadline - Date.now()) : state.remaining;
}

function clockText(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  return [Math.floor(seconds/60), seconds%60].map(value => String(value).padStart(2,"0")).join(":");
}

function tick() {
  const remaining = remainingTime();
  get("clock").textContent = clockText(remaining);
  get("clock").classList.toggle("urgent", remaining <= penalty);
  if (remaining === 0 && ["active","passed"].includes(state.phase)) {
    finish("failed", 0);
  }
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function updateRoute() {
  const done = state.phase === "won" ? missions.length : state.index + (state.phase === "passed" ? 1 : 0);
  const rows = missions.map((mission, index) => {
    const cleared = index < done;
    const current = index === state.index && !cleared;
    const row = node("li", undefined, `route-row ${cleared ? "done" : current ? "current" : ""}`);
    if (current) row.setAttribute("aria-current","step");
    const number = node("span", cleared ? "✓" : String(index + 1).padStart(2,"0"), "num");
    const description = node("div");
    description.append(node("strong", mission.short), node("small", cleared ? "Superado" : current ? "Puesto actual" : "Bloqueado"));
    row.append(number, description);
    return row;
  });
  get("route").replaceChildren(...rows);
  get("count").textContent = `${done} / ${missions.length}`;
  get("progress").value = done;
  get("map-points").replaceChildren(...checkpoints.map(([x,y], index) => {
    const point = node("span", String(index+1), "point");
    if (index < done) point.classList.add("done");
    if (index === state.index && index >= done) point.classList.add("active");
    point.style.left = `${x*100}%`;
    point.style.top = `${y*100}%`;
    return point;
  }));
}

function fieldInput(id, caption, definition) {
  const label = node("label", caption);
  label.htmlFor = id;
  const control = document.createElement(definition.type === "choice" ? "select" : "input");
  control.id = id;
  control.required = true;
  if (definition.type === "choice") {
    const placeholder = new Option("Selecciona una opción", "");
    placeholder.disabled = true;
    placeholder.selected = true;
    control.append(placeholder, ...definition.options.map((text, i) => new Option(text, String(i))));
  } else {
    control.autocomplete = "off";
    control.spellcheck = false;
    control.maxLength = 96;
    control.placeholder = "Escribe el valor";
  }
  const wrapper = node("div", undefined, "field");
  wrapper.append(label, control);
  return {wrapper, control};
}

function renderFields(mission) {
  groups = mission.fields.map((definition, index) => {
    const id = `answer-${index}`;
    if (definition.type !== "vector") {
      const {wrapper, control} = fieldInput(id, definition.label, definition);
      return {wrapper, controls: [control]};
    }
    const wrapper = node("fieldset", undefined, "field-grid");
    wrapper.append(node("legend", definition.label));
    const components = ["x","y"].map(axis => fieldInput(`${id}-${axis}`, `Componente ${axis}`, definition));
    wrapper.append(...components.map(component => component.wrapper));
    return {wrapper, controls: components.map(component => component.control)};
  });
  get("fields").replaceChildren(...groups.map(group => group.wrapper));
}

function render(focus = false) {
  const mission = missions[state.index];
  const terminal = ["failed","won"].includes(state.phase);
  updateRoute();
  get("stage-label").textContent = `PUESTO ${String(state.index+1).padStart(2,"0")} / 05`;
  get("stage-title").textContent = mission.title;
  get("stage-brief").textContent = mission.brief;
  get("stage-question").textContent = mission.question;
  get("intel").replaceChildren(...mission.intel.map(([label,value]) => {
    const item = node("div");
    item.append(node("dt",label), node("dd",value));
    return item;
  }));
  get("before").hidden = state.phase !== "ready";
  get("answers").hidden = state.phase !== "active";
  get("result").hidden = !["passed","won"].includes(state.phase);
  get("ending").hidden = !terminal;
  get("next").hidden = state.phase !== "passed";
  get("hint").hidden = true;
  get("hint").textContent = mission.hint;
  get("hint-button").setAttribute("aria-expanded", "false");
  get("hint-button").textContent = "Ver pista";
  get("feedback").textContent = "";
  get("console-title").textContent = ({ready:"Validar ruta", active:"Validar ruta", passed:"Puesto superado", won:"Rescate completado", failed:"Reserva agotada"})[state.phase];
  if (state.phase === "active") renderFields(mission);
  if (["passed","won"].includes(state.phase)) {
    get("result-message").textContent = state.phase === "won" ? "Quinto puesto validado. El equipo llegó al refugio." : "Ruta confirmada. Revisa el cálculo antes de continuar.";
    get("explanation").replaceChildren(...mission.explanation.map(([title, description, ...equations]) => {
      const step = node("li");
      step.append(node("h4", title), node("p", description));
      const calculation = node("div", undefined, "calculation");
      calculation.append(...equations.map(equation => node("div", equation)));
      step.append(calculation);
      return step;
    }));
  }
  if (terminal) {
    get("ending-text").textContent = state.phase === "won"
      ? `Tiempo restante: ${clockText(state.remaining)}. Intentos incorrectos: ${state.errors}.`
      : `La tormenta detuvo el operativo. Puestos superados: ${get("progress").value} de ${missions.length}. Intentos incorrectos: ${state.errors}.`;
  }
  if (focus) get("console-title").focus();
}

function finish(phase, remaining) {
  if (phase === "failed" && state.phase === "passed") state.index++;
  state.phase = phase;
  state.remaining = remaining;
  save();
  render(true);
  tick();
}

function submit(event) {
  event.preventDefault();
  if (state.phase !== "active") return;
  if (!remainingTime()) { tick(); return; }
  const mission = missions[state.index];
  const invalid = [];
  const answers = groups.map(({controls}, index) => {
    const values = controls.map(control => {
      const value = mission.fields[index].type === "choice"
        ? (control.value === "" ? NaN : Number(control.value))
        : evaluateNumber(control.value);
      control.setAttribute("aria-invalid", String(!Number.isFinite(value)));
      if (!Number.isFinite(value)) invalid.push(control);
      return value;
    });
    return controls.length === 1 ? values[0] : values;
  });
  if (invalid.length) {
    get("feedback").textContent = "Completa los campos marcados con una opción o un número válido.";
    invalid[0].focus();
    return;
  }

  const matches = (actual, expected) => Array.isArray(expected)
    ? expected.every((component, i) => closeEnough(actual[i], component))
    : closeEnough(actual, expected);
  const expected = mission.fields.map(definition => definition.expected);
  if (mission.unordered) {
    const [first, second] = mission.unordered;
    if (matches(answers[first], expected[second]) && matches(answers[second], expected[first])) {
      [expected[first], expected[second]] = [expected[second], expected[first]];
    }
  }

  const mistakes = [];
  mission.fields.forEach((definition, index) => {
    const answer = answers[index];
    const nonunit = definition.unit && Math.abs(Math.hypot(...answer) - 1) > .001;
    if (nonunit || !matches(answer, expected[index])) {
      for (const control of groups[index].controls) control.setAttribute("aria-invalid","true");
      mistakes.push(nonunit ? `${definition.label} (su longitud debe ser 1)` : definition.label);
    }
  });
  if (mistakes.length) {
    state.deadline -= penalty;
    state.errors++;
    save();
    get("feedback").textContent = `Se descontaron 15 minutos. Revisa: ${mistakes.join(", ")}.`;
    tick();
    return;
  }
  if (state.index === missions.length-1) {
    finish("won", remainingTime());
    return;
  }
  state.phase = "passed";
  save();
  render(true);
}

get("start").addEventListener("click", () => {
  state = {...newState(), phase: "active", deadline: Date.now()+reserve};
  save();
  render(true);
  tick();
});
get("answers").addEventListener("submit", submit);
get("hint-button").addEventListener("click", event => {
  const hint = get("hint");
  hint.hidden = !hint.hidden;
  event.currentTarget.setAttribute("aria-expanded", String(!hint.hidden));
  event.currentTarget.textContent = hint.hidden ? "Ver pista" : "Ocultar pista";
});
get("next").addEventListener("click", () => {
  if (!remainingTime()) { tick(); return; }
  state.index++;
  state.phase = "active";
  save();
  render(true);
  tick();
});
get("restart").addEventListener("click", () => {
  state = newState();
  save();
  render(true);
  tick();
});
get("manual").addEventListener("click", () => get("guide").showModal());
const terrain = get("terrain");
new ResizeObserver(() => drawTerrain(terrain)).observe(terrain);
render();
tick();
setInterval(tick, 250);
