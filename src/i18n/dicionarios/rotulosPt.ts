/**
 * Nomes das categorias, etapas e tipos de exercício em português. Ficam num arquivo pequeno porque
 * src/lib/atividades usa como padrão (sem carregar o dicionário inteiro). O pt.ts reaproveita.
 */
export const rotulosPt = {
  categorias: {
    gramatica: "Gramática",
    vocabulario: "Vocabulário",
    funcoes: "Funções comunicativas",
    ortografia: "Ortografia",
    cultura: "Cultura",
  },
  etapas: {
    infantil: "Educação Infantil",
    fundamental_1: "Fundamental I",
    fundamental_2: "Fundamental II",
    medio: "Ensino Médio",
    vestibular: "Enem e vestibular",
    superior: "Ensino Superior",
    concursos: "Concursos",
    livre: "Curso livre",
  },
  tipos: {
    lacuna: "Completar lacunas",
    multipla_escolha: "Múltipla escolha",
    arrastar: "Arrastar palavras",
    classificar: "Classificar em colunas",
    relacionar: "Relacionar",
    producao: "Produção escrita ou oral",
    kahoot: "Kahoot",
  },
  midias: { imagem: "Imagem", audio: "Áudio", video: "Vídeo" },
};

export type TextosRotulos = typeof rotulosPt;
