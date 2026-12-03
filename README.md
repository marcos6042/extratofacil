# Extrato Fácil

Ferramenta web para o cliente classificar o extrato bancário (tem nota fiscal?, categoria, fornecedor/cliente) e enviar a planilha ao contador.

**M Machado Contábil** · Marcos Antonio dos Santos Machado · CRC SP 265642/O-7

## Arquivos

```
index.html      a página
app.js          o funcionamento (no topo: e-mail, WhatsApp e categorias padrão)
clientes.js     cadastro de clientes, CRIPTOGRAFADO (gerado pela Área do escritório)
assets/         logo, ícone e bibliotecas de leitura de Excel e PDF
.nojekyll       faz o GitHub Pages servir os arquivos sem alteração
```

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `extrato`).
2. **Add file → Upload files**: arraste todo o conteúdo desta pasta (inclusive `assets`) e clique em **Commit changes**.
3. **Settings → Pages**: *Deploy from a branch*, branch **main**, pasta **/(root)**, **Save**.
4. Em 1–2 minutos o endereço aparece: `https://SEU-USUARIO.github.io/extrato/`

## Como cada cliente acessa

Cada cliente tem um código próprio. O link fica assim:

```
https://SEU-USUARIO.github.io/extrato/#acesso=XXXX-XXXX-XXXX
```

Com o link, o cliente vê **somente a própria empresa**. Não há lista de clientes visível: o cadastro no `clientes.js` é criptografado e cada empresa só abre com o próprio código. Os extratos nunca saem do navegador do cliente.

## Área do escritório

Abra `https://SEU-USUARIO.github.io/extrato/#escritorio` (ou o link no rodapé) e entre com a senha do escritório. Lá você:

- vê a lista de clientes e copia o link de cada um;
- cadastra cliente novo (pode ler o cartão CNPJ em PDF);
- gera novo código para um cliente (o link antigo deixa de funcionar);
- troca a senha.

Depois de qualquer alteração, clique em **Baixar clientes.js** e substitua o arquivo no GitHub (Add file → Upload files). As mudanças só valem depois disso.

**Guarde a senha do escritório.** Sem ela não é possível abrir o cadastro; seria preciso cadastrar os clientes de novo.

## E-mail e WhatsApp

Edite o início do `app.js` no GitHub (lápis), preencha `email` e `whatsapp` e faça **Commit changes**.

## Versão de dezembro/2026

- **Totais:** Recebimentos e Pagamentos não incluem mais aplicações, resgates nem transferências entre contas da própria empresa. Esses valores aparecem à parte ("Aplicações e transferências") na tela, no resumo e na planilha (coluna "Movimentação interna" e bloco próprio no "Resumo por categoria").
- **Mês do extrato:** cada mês fica separado. A tela e a planilha mostram só o mês escolhido.
- **Uma pergunta por vez:** o cliente responde um lançamento de cada vez; os iguais são preenchidos juntos, e o que se repete dos meses anteriores volta preenchido.
- **Nota fiscal:** opção "Não precisa" (automática em tarifas, impostos, aplicações, transferências, salários, empréstimos). Na planilha sai como "Não se aplica".
- **Não sei, perguntar ao contador:** o lançamento vai marcado como "Dúvida" na planilha.
- **Nome do fornecedor/cliente:** é sugerido a partir do extrato e deixou de ser obrigatório. Para voltar a exigir, mude `nomeObrigatorio` para `true` no início do `app.js`.
- **PDF da Stone/Ton:** agora lê o nome completo de cada lançamento. Quem já tinha importado pode enviar o mesmo PDF de novo: as descrições são atualizadas e as respostas são mantidas.
- **Envio:** preencha `email` e `whatsapp` no início do `app.js` para aparecerem os botões "Enviar pelo WhatsApp" e "Enviar por e-mail". No celular aparece o botão de compartilhar a planilha direto.

## Notas fiscais (XML) — carregadas pelo escritório

- Na **Área do escritório**, quadro "Notas fiscais (XML)": escolha a pasta com os XMLs (pode ser a pasta de todos os clientes de uma vez). Lê NF-e (completa ou resumo da SEFAZ), NFS-e do padrão nacional e CT-e. Cada nota vai para a empresa certa pelo CNPJ: destinatário/tomador = entrada (cruza com pagamentos); emitente = saída (cruza com recebimentos).
- Clique em **Baixar notas.js** e envie o arquivo ao GitHub. Ele é criptografado: cada empresa só abre as próprias notas, com o código de acesso dela.
- No extrato do cliente, o lançamento que casa com uma nota (nome ou CNPJ + valor, total ou parcela, até 120 dias depois da emissão ou do vencimento) já vem com "tem nota", número e fornecedor.
- A planilha traz a coluna "Nota no XML (escritório)" e a aba "Notas sem lançamento".
- Se gerar **novo código** para um cliente, baixe e envie de novo o `clientes.js` **e** o `notas.js`.
