import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const keys = [
  { label: "AC", kind: "utility" },
  { label: "±", kind: "utility" },
  { label: "%", kind: "utility" },
  { label: "÷", kind: "operator" },
  { label: "7" },
  { label: "8" },
  { label: "9" },
  { label: "×", kind: "operator" },
  { label: "4" },
  { label: "5" },
  { label: "6" },
  { label: "−", kind: "operator" },
  { label: "1" },
  { label: "2" },
  { label: "3" },
  { label: "+", kind: "operator" },
  { label: "0", wide: true },
  { label: "." },
  { label: "=", kind: "equals" },
];

function format(n) {
  if (!Number.isFinite(n)) return "Error";
  const rounded = Number.parseFloat(n.toPrecision(10));
  return String(rounded).length > 12
    ? rounded.toExponential(5)
    : String(rounded);
}

function Calculator() {
  const [display, setDisplay] = useState("0");
  const [stored, setStored] = useState(null);
  const [operator, setOperator] = useState(null);
  const [fresh, setFresh] = useState(false);
  const [expression, setExpression] = useState("");

  const clear = () => {
    setDisplay("0");
    setStored(null);
    setOperator(null);
    setFresh(false);
    setExpression("");
  };
  const calculate = (a, b, op) =>
    ({ "+": a + b, "−": a - b, "×": a * b, "÷": b === 0 ? NaN : a / b })[op];
  const press = (key) => {
    if (/^\d$/.test(key)) {
      setDisplay((d) =>
        fresh || d === "0" || d === "Error" ? key : d.length < 12 ? d + key : d,
      );
      setFresh(false);
      if (fresh) setExpression("");
      return;
    }
    if (key === ".") {
      setDisplay((d) =>
        fresh || d === "Error" ? "0." : d.includes(".") ? d : d + ".",
      );
      setFresh(false);
      return;
    }
    if (key === "AC") {
      clear();
      return;
    }
    if (key === "±") {
      setDisplay((d) =>
        d === "0" || d === "Error"
          ? d
          : d.startsWith("-")
            ? d.slice(1)
            : "-" + d,
      );
      return;
    }
    if (key === "%") {
      setDisplay((d) => format(Number(d) / 100));
      return;
    }
    if (key === "=") {
      if (operator && stored !== null) {
        const result = calculate(stored, Number(display), operator);
        setExpression(`${format(stored)} ${operator} ${display} =`);
        setDisplay(format(result));
        setStored(null);
        setOperator(null);
        setFresh(true);
      }
      return;
    }
    if (["+", "−", "×", "÷"].includes(key)) {
      const current = Number(display);
      if (operator && stored !== null && !fresh) {
        const result = calculate(stored, current, operator);
        setDisplay(format(result));
        setStored(result);
        setExpression(`${format(result)} ${key}`);
      } else {
        setStored(current);
        setExpression(`${display} ${key}`);
      }
      setOperator(key);
      setFresh(true);
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === ".") press(".");
      else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        press("=");
      } else if (e.key === "Escape" || e.key === "Backspace") clear();
      else if (e.key === "+") press("+");
      else if (e.key === "-") press("−");
      else if (e.key === "*") press("×");
      else if (e.key === "/") {
        e.preventDefault();
        press("÷");
      } else if (e.key === "%") press("%");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <main className="page">
      <div className="topline">
        <div className="brand">
          <span className="brand-icon">⌗</span>
          <span>CALCULATOR</span>
        </div>
        <span className="badge">BASIC</span>
      </div>
      <section className="calculator" aria-label="Calculator">
        <div className="screen">
          <div className="expression">
            {expression || (
              <span className="hint">Your calculations, made simple</span>
            )}
          </div>
          <div className="display" aria-live="polite">
            {display}
          </div>
        </div>
        <div className="keypad">
          {keys.map(({ label, kind, wide }) => (
            <button
              key={label}
              className={`key ${kind || ""} ${wide ? "wide" : ""}`}
              onClick={() => press(label)}
              aria-label={
                label === "÷" ? "divide" : label === "×" ? "multiply" : label
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div className="footnote">
          <span className="dot" /> Ready when you are{" "}
          <span className="shortcut">⌨ Keyboard supported</span>
        </div>
      </section>
      <div className="credit">A little clarity, one number at a time.</div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Calculator />);
