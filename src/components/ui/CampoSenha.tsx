"use client";

import { useState, type InputHTMLAttributes } from "react";
import { useDicionario } from "@/i18n/cliente";
import { campo } from "./estilos";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className">;

/**
 * Campo de senha com botão de olho para mostrar ou esconder o que foi digitado.
 * Recebe os mesmos atributos de um <input> (id, name, autoComplete, minLength, required...).
 */
export function CampoSenha(props: Props) {
  const d = useDicionario();
  const [visivel, setVisivel] = useState(false);
  const texto = visivel ? d.auth.esconderSenha : d.auth.mostrarSenha;

  return (
    <div className="relative">
      <input {...props} type={visivel ? "text" : "password"} className={`${campo} pr-12`} />
      <button
        type="button"
        onClick={() => setVisivel((v) => !v)}
        aria-label={texto}
        aria-pressed={visivel}
        aria-controls={props.id}
        title={texto}
        className="absolute inset-y-0 right-1.5 my-auto flex h-9 w-9 items-center justify-center rounded-lg text-tinta-suave transition-colors hover:text-tinta focus-visible:outline-2 focus-visible:outline-primaria"
      >
        {visivel ? <IconeOlhoFechado /> : <IconeOlho />}
      </button>
    </div>
  );
}

function IconeOlho() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconeOlhoFechado() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.4 3.3" />
      <path d="M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.9 9.9 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="m2 2 20 20" />
    </svg>
  );
}
