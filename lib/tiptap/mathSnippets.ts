export interface MathSnippet {
  label: string;
  symbol: string; // visual preview
  template: string; // "|" marks where the cursor should land after insertion
}

export const MATH_SNIPPETS: MathSnippet[] = [
  { label: "Ao quadrado", symbol: "x²", template: "^{2}|" },
  { label: "Ao cubo", symbol: "x³", template: "^{3}|" },
  { label: "Expoente", symbol: "xⁿ", template: "^{|}" },
  { label: "Subscrito", symbol: "xₙ", template: "_{|}" },
  { label: "Raiz quadrada", symbol: "√", template: "\\sqrt{|}" },
  { label: "Raiz n-ésima", symbol: "ⁿ√", template: "\\sqrt[n]{|}" },
  { label: "Fração", symbol: "a/b", template: "\\frac{|}{}" },
  { label: "Divisão", symbol: "÷", template: "\\div |" },
  { label: "Multiplicação", symbol: "×", template: "\\times |" },
  { label: "Mais ou menos", symbol: "±", template: "\\pm |" },
  { label: "Somatório", symbol: "Σ", template: "\\sum_{|}^{}" },
  { label: "Integral", symbol: "∫", template: "\\int_{|}^{}" },
  { label: "Limite", symbol: "lim", template: "\\lim_{|\\to }" },
  { label: "Infinito", symbol: "∞", template: "\\infty |" },
  { label: "Pi", symbol: "π", template: "\\pi |" },
  { label: "Aproximado", symbol: "≈", template: "\\approx |" },
  { label: "Diferente", symbol: "≠", template: "\\neq |" },
  { label: "Menor ou igual", symbol: "≤", template: "\\leq |" },
  { label: "Maior ou igual", symbol: "≥", template: "\\geq |" },
  { label: "Vetor", symbol: "→", template: "\\vec{|}" },
];
