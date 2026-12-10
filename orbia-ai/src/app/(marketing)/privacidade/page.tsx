import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = { title: "Política de privacidade" };

const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "o e-mail de contato informado no site";

export default function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidade" updated="10 de dezembro de 2026">
      <p>
        Esta política explica como a ORBIA AI coleta, usa e protege seus dados pessoais, em conformidade com a Lei Geral de
        Proteção de Dados (Lei nº 13.709/2018 — LGPD).
      </p>
      <h2>1. Dados que coletamos</h2>
      <ul>
        <li><strong>Dados de conta:</strong> nome, e-mail e, se você entrar com o Google, a foto de perfil fornecida pelo Google.</li>
        <li><strong>Conteúdo que você cria:</strong> mensagens do chat, objetivos enviados à ORBIA ONE, resultados das ferramentas, projetos e anotações.</li>
        <li><strong>Dados de uso:</strong> contagem diária de uso das ferramentas de IA, para aplicar os limites do seu plano.</li>
        <li><strong>Preferências:</strong> nível de estudo e estilo de resposta, se você informar.</li>
      </ul>
      <p>Senhas não são armazenadas por nós em texto: a autenticação é feita pelo Supabase Auth, que guarda apenas hashes seguros.</p>
      <h2>2. Como usamos seus dados</h2>
      <ul>
        <li>Para criar e manter sua conta e autenticar seu acesso.</li>
        <li>Para gerar respostas de IA: o conteúdo que você envia é processado por um provedor de inteligência artificial contratado pela ORBIA.</li>
        <li>Para salvar seu histórico e seus projetos.</li>
        <li>Para aplicar limites de uso e proteger a plataforma contra abusos.</li>
      </ul>
      <p>Não vendemos seus dados pessoais.</p>
      <h2>3. Compartilhamento</h2>
      <p>Compartilhamos dados apenas com operadores necessários ao funcionamento do serviço:</p>
      <ul>
        <li><strong>Supabase</strong> — banco de dados e autenticação.</li>
        <li><strong>Provedor de IA</strong> configurado pela plataforma — processamento das solicitações enviadas às ferramentas.</li>
        <li><strong>Google</strong> — somente se você escolher entrar com sua conta Google.</li>
        <li><strong>Provedor de hospedagem</strong> — execução da aplicação.</li>
      </ul>
      <h2>4. Segurança</h2>
      <p>
        Seus dados são isolados por regras de segurança no banco de dados (Row Level Security): cada registro pertence a um
        único usuário e não pode ser lido por outros. A comunicação é criptografada (HTTPS) e as chaves das APIs de IA ficam
        apenas no servidor.
      </p>
      <h2>5. Seus direitos</h2>
      <p>Você pode, a qualquer momento:</p>
      <ul>
        <li>Acessar e corrigir seus dados na página de Perfil;</li>
        <li>Excluir conversas, projetos e resultados individualmente ou de uma só vez em Configurações;</li>
        <li>Baixar uma cópia dos seus dados (portabilidade) em Configurações;</li>
        <li>Solicitar a exclusão da sua conta;</li>
        <li>Solicitar informações sobre o tratamento dos seus dados pelo contato: {CONTACT}.</li>
      </ul>
      <h2>6. Retenção</h2>
      <p>Mantemos seus dados enquanto sua conta estiver ativa. Ao excluir a conta, os dados associados são removidos.</p>
      <h2>7. Menores de idade</h2>
      <p>Menores de 18 anos devem usar a plataforma com o consentimento e acompanhamento dos pais ou responsáveis.</p>
      <h2>8. Alterações</h2>
      <p>Podemos atualizar esta política. Mudanças relevantes serão comunicadas na plataforma.</p>
    </LegalPage>
  );
}
