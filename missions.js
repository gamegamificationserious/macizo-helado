"use strict";

const vector = (label, expected, unit = false) => ({ label, expected, type: "vector", unit });
const scalar = (label, expected) => ({ label, expected, type: "number" });
const choice = (label, expected, options) => ({ label, expected, options, type: "choice" });

const exponential = Math.exp(1.5);
const tangent = [1 / Math.sqrt(17), 4 / Math.sqrt(17)];

const missions = [
  {
    short: "Viento helado",
    title: "El viento helado",
    brief: "La brújula sugiere cruzar una zona expuesta. Calcula cómo cambia la temperatura al dar el primer paso.",
    intel: [["Temperatura", "T(x, y) = 20 − 3x² − 2y²"], ["Posición", "P(1, 2)"], ["Brújula", "v = (3, 4)"]],
    question: "¿Cuántos grados por unidad de distancia cambia la temperatura y ese paso enfría o calienta al equipo?",
    fields: [
      vector("Gradiente en P", [-6, -8]),
      vector("Vector unitario de avance", [3/5, 4/5], true),
      scalar("Derivada direccional (°C/unidad)", -10),
      choice("Efecto de la ruta", 1, ["La temperatura aumenta", "La temperatura disminuye", "La temperatura permanece constante al inicio"])
    ],
    hint: "Deriva T con respecto a x e y. Luego divide v por √(3² + 4²) y calcula el producto escalar.",
    explanation: [
      ["Deriva respecto a x y a y", "En cada derivada parcial, mantén fija la otra variable. El gradiente reúne las dos derivadas.",
        "∂T/∂x = −6x", "∂T/∂y = −4y", "∇T(x, y) = (−6x, −4y)"],
      ["Evalúa el gradiente en P(1, 2)", "Sustituye x = 1 y y = 2 en las componentes del gradiente.",
        "∇T(1, 2) = (−6·1, −4·2) = (−6, −8)"],
      ["Normaliza el vector de la brújula", "Divide las dos componentes de v por su longitud para obtener un vector unitario.",
        "‖v‖ = √(3² + 4²) = √25 = 5", "u = v/‖v‖ = (3/5, 4/5)"],
      ["Calcula e interpreta la derivada direccional", "Multiplica las componentes correspondientes y suma. El signo negativo indica que la temperatura disminuye inicialmente.",
        "DᵤT(1, 2) = ∇T(1, 2) · u",
        "= (−6)(3/5) + (−8)(4/5) = −18/5 − 32/5",
        "= −10 °C por unidad de distancia"]
    ]
  },
  {
    short: "Ascenso al refugio",
    title: "Ascenso al refugio de emergencia",
    brief: "La nieve cubrió el sendero. Usa el campo de elevación para encontrar el ascenso más pronunciado desde tu posición.",
    intel: [["Elevación", "h(x, y) = 1500 − 2x² − 3y² + 4xy"], ["Posición", "P(2, 1)"]],
    question: "¿En qué dirección aumenta más rápido la altura y cuál es la ganancia inicial por unidad recorrida?",
    fields: [
      choice("Expresión de ∇h(x, y)", 2, ["(−4x, −6y)", "(−4x + 4y, −6y − 4x)", "(−4x + 4y, −6y + 4x)"]),
      vector("Vector de máximo ascenso ∇h(2, 1)", [-4, 2]),
      scalar("Pendiente máxima (m/unidad)", Math.sqrt(20))
    ],
    hint: "El término 4xy aporta 4y a la primera parcial y 4x a la segunda. La pendiente máxima es la norma del gradiente.",
    explanation: [
      ["Calcula las dos derivadas parciales", "Cuando derivas 4xy respecto a x, y se queda fija y obtienes 4y. Cuando derivas respecto a y, x se queda fija y obtienes 4x.",
        "∂h/∂x = −4x + 4y", "∂h/∂y = −6y + 4x",
        "∇h(x, y) = (−4x + 4y, −6y + 4x)"],
      ["Sustituye el punto P(2, 1)", "El gradiente evaluado apunta hacia el ascenso más pronunciado desde ese punto.",
        "∇h(2, 1) = (−4·2 + 4·1, −6·1 + 4·2)",
        "= (−8 + 4, −6 + 8) = (−4, 2)"],
      ["Halla la pendiente máxima", "En la dirección unitaria del gradiente, la pendiente es igual a su longitud. El equipo gana inicialmente unos 4,472 metros de altura por unidad recorrida.",
        "‖∇h(2, 1)‖ = √((−4)² + 2²)",
        "= √(16 + 4) = 2√5 ≈ 4,472 m por unidad"]
    ]
  },
  {
    short: "Evitando la grieta",
    title: "Evitando la grieta",
    brief: "Una grieta bloquea la travesía. Encuentra las dos direcciones tangentes a la curva de nivel que pasa por el equipo.",
    intel: [["Elevación", "f(x, y) = x²y − 3y²"], ["Posición", "P(3, 2)"]],
    question: "¿Qué dos vectores unitarios producen una tasa inicial de cambio de altura igual a cero?",
    fields: [
      vector("Gradiente en P", [12, -3]),
      scalar("Derivada direccional sobre la curva de nivel", 0),
      vector("Primera dirección unitaria", tangent, true),
      vector("Segunda dirección unitaria", tangent.map(value => -value), true)
    ],
    unordered: [2, 3],
    hint: "Iguala a cero el producto escalar del gradiente con u. Busca un vector perpendicular, normalízalo y toma también su opuesto. Puedes ingresar las direcciones en cualquier orden.",
    explanation: [
      ["Calcula el gradiente en P(3, 2)", "Deriva primero con respecto a x y luego con respecto a y. Sustituye el punto en ambas componentes.",
        "∇f(x, y) = (2xy, x² − 6y)",
        "∇f(3, 2) = (2·3·2, 3² − 6·2) = (12, −3)"],
      ["Iguala a cero el producto escalar", "Si la tasa inicial de cambio de altura es cero, el vector de avance debe ser perpendicular al gradiente.",
        "Dᵤf(3, 2) = (12, −3) · (uₓ, uᵧ) = 0",
        "12uₓ − 3uᵧ = 0  ⇒  uᵧ = 4uₓ"],
      ["Normaliza una dirección y toma su opuesta", "El vector v = (1, 4) cumple la relación anterior. Divide por su longitud y cambia ambos signos para obtener la segunda dirección.",
        "‖v‖ = √(1² + 4²) = √17",
        "u₁ = (1/√17, 4/√17)",
        "u₂ = (−1/√17, −4/√17)"],
      ["Comprueba el cambio de altura", "El producto escalar también da cero con el vector opuesto. Para conservar la altura durante todo el recorrido, sigue la curva de nivel.",
        "(12, −3) · u₁ = 12/√17 − 12/√17 = 0"]
    ]
  },
  {
    short: "Avalancha",
    title: "Amenaza de avalancha",
    brief: "La ladera empieza a ceder. Calcula el descenso más pronunciado aplicando la regla de la cadena.",
    intel: [["Elevación", "f(x, y) = 800 − exp(x² + 0,5y²)"], ["Posición", "P(1, 1)"], ["Exponente", "q = x² + 0,5y²"]],
    question: "¿Cuál es el rumbo unitario de máxima caída y cuánta altura se pierde inicialmente por unidad de distancia?",
    fields: [
      choice("Derivada parcial ∂f/∂x", 1, ["−x·e^q", "−2x·e^q", "2x·e^q"]),
      choice("Derivada parcial ∂f/∂y", 2, ["−2y·e^q", "y·e^q", "−y·e^q"]),
      vector("Gradiente en P", [-2*exponential, -exponential]),
      vector("Vector de descenso −∇f(1, 1)", [2*exponential, exponential]),
      vector("Vector unitario de descenso", [2/Math.sqrt(5), 1/Math.sqrt(5)], true),
      scalar("Magnitud de la pérdida (m/unidad)", Math.sqrt(5)*exponential)
    ],
    hint: "Multiplica −e^q por cada derivada parcial de q. El rumbo de descenso apunta en sentido contrario al gradiente.",
    explanation: [
      ["Aplica la regla de la cadena", "Define q = x² + 0,5y². Deriva la función exterior −e^q y multiplica por la derivada parcial correspondiente de q.",
        "∂q/∂x = 2x   y   ∂q/∂y = y",
        "∂f/∂x = −e^q · 2x = −2xe^q",
        "∂f/∂y = −e^q · y = −ye^q"],
      ["Evalúa el gradiente en P(1, 1)", "Sustituye x = y = 1 tanto en el exponente como en las componentes.",
        "q(1, 1) = 1² + 0,5·1² = 3/2",
        "∇f(1, 1) = (−2e^(3/2), −e^(3/2))"],
      ["Invierte el gradiente y calcula su longitud", "El descenso más pronunciado apunta en sentido opuesto al gradiente. Factoriza e^(3/2) antes de calcular la norma.",
        "v = −∇f(1, 1) = e^(3/2)(2, 1)",
        "‖v‖ = e^(3/2)√(2² + 1²) = e^(3/2)√5"],
      ["Normaliza el rumbo e interpreta la caída", "El factor exponencial se cancela al dividir. La tasa lleva signo negativo porque la altura disminuye.",
        "u = v/‖v‖ = (2/√5, 1/√5)",
        "Dᵤf(1, 1) = −‖∇f(1, 1)‖ = −e^(3/2)√5",
        "Pérdida ≈ 10,021 m por unidad de distancia"]
    ]
  },
  {
    short: "Fumarola térmica",
    title: "Rastreo de la fumarola térmica",
    brief: "Los sensores detectan una fuente de calor. Determina el rumbo de máximo aumento térmico y evalúa un desvío a 45°.",
    intel: [["Campo térmico", "C(x, y) = 100 / (1 + x² + 2y²)"], ["Posición", "P(2, −1)"], ["Dirección alternativa", "θ = 45° desde el eje x positivo"]],
    question: "¿En qué sentido aumenta más rápido el calor cerca de P y qué sucede al desviarse 45°?",
    fields: [
      vector("Gradiente térmico en P", [-400/49, 400/49]),
      vector("Unitario de máximo aumento térmico", [-1/Math.sqrt(2), 1/Math.sqrt(2)], true),
      scalar("Derivada a 45° (°C/unidad)", 0),
      choice("Efecto inicial a 45°", 0, ["El cambio térmico inicial es cero", "La temperatura aumenta", "La temperatura disminuye"])
    ],
    hint: "En P, el denominador de C vale 7. Las dos componentes del vector unitario a 45° son iguales.",
    explanation: [
      ["Reescribe el campo y aplica la regla de la cadena", "Sea g = 1 + x² + 2y². Escribe C = 100g⁻¹. La derivada exterior es −100g⁻² y se multiplica por las parciales de g.",
        "∂g/∂x = 2x   y   ∂g/∂y = 4y",
        "∇C(x, y) = (−200x/g², −400y/g²)"],
      ["Evalúa en P(2, −1)", "Calcula el denominador y reemplaza las coordenadas. El signo de la segunda componente cambia porque y = −1.",
        "g(2, −1) = 1 + 2² + 2(−1)² = 7",
        "∇C(2, −1) = (−400/49, 400/49)"],
      ["Normaliza la dirección de máximo aumento", "El gradiente apunta hacia el máximo aumento local de temperatura.",
        "‖∇C(2, −1)‖ = (400/49)√2",
        "u = ∇C(2, −1)/‖∇C(2, −1)‖ = (−1/√2, 1/√2)"],
      ["Evalúa el desvío a 45°", "El coseno y el seno de 45° son iguales. Los productos se cancelan y el cambio de temperatura de primer orden es cero.",
        "u₄₅ = (cos 45°, sen 45°) = (1/√2, 1/√2)",
        "∇C(2, −1) · u₄₅ = −400/(49√2) + 400/(49√2)",
        "= 0 °C por unidad de distancia"]
    ]
  }
];

function evaluateNumber(source) {
  if (source.length > 96) return NaN;
  const normalized = source.toLowerCase().replaceAll("−", "-").replaceAll(",", ".")
    .replace(/[×·]/g, "*").replaceAll("÷", "/").replaceAll("²", "^2").replaceAll("³", "^3")
    .replace(/\s/g, "");
  const tokens = normalized.match(/\d+(?:\.\d*)?|\.\d+|sqrt|exp|[eπ√+*/^()-]/g) ?? [];
  if (tokens.join("") !== normalized || !tokens.length) return NaN;
  let at = 0;

  function atom() {
    const token = tokens[at++];
    if (token === "(") {
      const value = sum();
      if (tokens[at++] !== ")") throw new Error("Paréntesis sin cerrar");
      return value;
    }
    if (token === "e") return Math.E;
    if (token === "π") return Math.PI;
    if (token === "sqrt" || token === "√") return Math.sqrt(atom());
    if (token === "exp") return Math.exp(atom());
    if (token && /^[\d.]/.test(token)) return Number(token);
    throw new Error("Número esperado");
  }

  function signedPower() {
    if (tokens[at] === "+") { at++; return signedPower(); }
    if (tokens[at] === "-") { at++; return -signedPower(); }
    const value = atom();
    if (tokens[at] !== "^") return value;
    at++;
    return value ** signedPower();
  }

  function product() {
    let value = signedPower();
    while (tokens[at]) {
      const token = tokens[at];
      if (token === "*" || token === "/") {
        at++;
        const factor = signedPower();
        value = token === "*" ? value * factor : value / factor;
      } else if (/^(?:e$|π$|√$|\($|sqrt$|exp$)/.test(token)) {
        value *= signedPower();
      } else break;
    }
    return value;
  }

  function sum() {
    let value = product();
    while (tokens[at] === "+" || tokens[at] === "-") {
      const sign = tokens[at++];
      const term = product();
      value += sign === "+" ? term : -term;
    }
    return value;
  }

  try {
    const value = sum();
    return at === tokens.length && Number.isFinite(value) ? value : NaN;
  } catch {
    return NaN;
  }
}
