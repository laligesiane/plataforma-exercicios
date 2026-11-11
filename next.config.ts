import type { NextConfig } from "next";

/**
 * Cabeçalhos de segurança em todas as páginas.
 * - nosniff: o navegador não "adivinha" o tipo de um arquivo enviado (evita rodar um upload como script).
 * - SAMEORIGIN: outro site não consegue abrir a Repasa dentro de um iframe para enganar cliques.
 * - Referrer: links para fora levam só o domínio, nunca o caminho (que pode ter o id de um resumo ou turma).
 * - Permissions-Policy: microfone só para a própria Repasa (gravação oral); câmera, localização e pagamento desligados.
 * O HTTPS obrigatório (HSTS) a Vercel já manda sozinha no domínio próprio.
 */
const cabecalhosDeSeguranca = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), microphone=(self)" },
];

const nextConfig: NextConfig = {
  experimental: {
    // PDF escaneado (até 3 MB, em base64) vai para a IA ler como imagem ao gerar um resumo.
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: cabecalhosDeSeguranca }];
  },
};

export default nextConfig;
