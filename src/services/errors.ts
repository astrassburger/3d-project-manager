/** Traduz erros técnicos em mensagens claras em português. */
export function friendlyError(error: unknown): string {
  const msg = error instanceof Error ? error.message : typeof error === "object" && error && "message" in error ? String((error as { message: unknown }).message) : String(error);
  const map: Array<[RegExp, string]> = [
    [/already_owner/, "Você já possui uma empresa cadastrada."],
    [/slug_taken|duplicate key.*slug/, "Já existe uma empresa com esse identificador. Escolha outro."],
    [/Invalid login credentials/i, "E-mail ou senha incorretos."],
    [/Email not confirmed/i, "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada."],
    [/User already registered/i, "Este e-mail já está cadastrado. Tente entrar."],
    [/Password should be at least/i, "A senha deve ter pelo menos 8 caracteres."],
    [/weak|pwned|compromised/i, "Esta senha é fraca ou já vazou em outros sites. Escolha outra."],
    [/rate limit/i, "Muitas tentativas. Aguarde alguns minutos e tente novamente."],
    [/row-level security|permission denied/i, "Você não tem permissão para realizar esta ação."],
    [/Failed to fetch|NetworkError/i, "Falha de conexão. Verifique sua internet."],
  ];
  for (const [re, text] of map) if (re.test(msg)) return text;
  return "Não foi possível concluir a operação. Tente novamente.";
}
