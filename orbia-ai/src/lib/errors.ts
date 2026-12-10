/** Extrai a mensagem amigável de erros das rotas de API ({ error: { message } }). */
export function friendlyError(err: unknown, fallback = "Algo deu errado. Tente novamente.") {
  if (!err) return fallback;
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) return String(parsed.error.message);
  } catch {
    /* não é JSON */
  }
  if (/failed to fetch|network/i.test(raw)) return "Sem conexão com o servidor. Verifique sua internet.";
  return raw && raw.length < 240 ? raw : fallback;
}

export async function readApiError(res: Response) {
  try {
    const data = await res.json();
    return data?.error?.message ?? "Algo deu errado. Tente novamente.";
  } catch {
    return "Algo deu errado. Tente novamente.";
  }
}
