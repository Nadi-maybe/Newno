export interface TextColorOption {
  label: string;
  value: string | null;
}

export const TEXT_COLORS: TextColorOption[] = [
  { label: "Padrão", value: null },
  { label: "Cinza", value: "#6b6b68" },
  { label: "Marrom", value: "#8a5e3b" },
  { label: "Vermelho", value: "#c23b3b" },
  { label: "Laranja", value: "#c9701f" },
  { label: "Amarelo", value: "#a8811f" },
  { label: "Verde", value: "#2f8551" },
  { label: "Azul", value: "#2f6fb0" },
  { label: "Roxo", value: "#7548b5" },
  { label: "Rosa", value: "#b4468a" },
];
