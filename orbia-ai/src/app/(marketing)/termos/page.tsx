import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = { title: "Termos de uso" };

export default function TermsPage() {
  return (
    <LegalPage title="Termos de uso" updated="10 de dezembro de 2026">
      <p>Ao criar uma conta ou usar a ORBIA AI, você concorda com estes termos.</p>
      <h2>1. O serviço</h2>
      <p>
        A ORBIA AI é uma plataforma de ferramentas de inteligência artificial para criação de conteúdo, planejamento, estudos,
        negócios e desenvolvimento. Os resultados são gerados automaticamente e servem como apoio: revise-os antes de usar.
      </p>
      <h2>2. Limitações da IA</h2>
      <ul>
        <li>As respostas podem conter erros, imprecisões ou informações desatualizadas.</li>
        <li>Valores financeiros, preços e projeções são <strong>estimativas</strong> e não constituem consultoria financeira, contábil ou jurídica.</li>
        <li>A ORBIA não executa ações externas (publicar sites, enviar mensagens, realizar pagamentos). Planos gerados são recomendações.</li>
        <li>Conteúdos de saúde, direito ou finanças não substituem profissionais habilitados.</li>
      </ul>
      <h2>3. Sua conta</h2>
      <p>Você é responsável por manter suas credenciais seguras e por toda atividade realizada na sua conta.</p>
      <h2>4. Uso aceitável</h2>
      <p>É proibido usar a plataforma para:</p>
      <ul>
        <li>Atividades ilegais, fraudes, golpes ou violação de direitos de terceiros;</li>
        <li>Gerar conteúdo de ódio, assédio, violência ou exploração;</li>
        <li>Tentar burlar limites de uso, a segurança ou acessar dados de outros usuários;</li>
        <li>Automatizar o uso de forma abusiva.</li>
      </ul>
      <h2>5. Conteúdo</h2>
      <p>
        O conteúdo que você envia e os resultados gerados para você ficam disponíveis para seu uso. Você é responsável por
        verificar se o uso desse conteúdo (por exemplo, nomes de marca) não viola direitos de terceiros, como marcas registradas.
      </p>
      <h2>6. Planos e limites</h2>
      <p>
        O plano Free possui limites diários de uso. O plano Premium está em desenvolvimento e nenhuma cobrança é realizada no
        momento. Quando houver planos pagos, as condições serão apresentadas antes de qualquer contratação.
      </p>
      <h2>7. Disponibilidade</h2>
      <p>Trabalhamos para manter o serviço disponível, mas ele pode passar por interrupções, manutenções e mudanças de funcionalidades.</p>
      <h2>8. Encerramento</h2>
      <p>Você pode excluir sua conta a qualquer momento. Contas que violem estes termos podem ser suspensas.</p>
      <h2>9. Legislação</h2>
      <p>Estes termos são regidos pelas leis da República Federativa do Brasil.</p>
    </LegalPage>
  );
}
