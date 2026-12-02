# 3D Manager — entrega da Etapa 2

## Funcionalidades disponíveis

**Filamentos:** resumo com indicadores reais, catálogo pesquisável, filtros por tipo/fabricante/cor/status/estoque, ordenação, cadastro e edição, inativação/reativação, imagens privadas, tipos e fabricantes reutilizáveis, cores com hexadecimal e referência, estoque mínimo por material.

**Estoque:** rolos individuais com código automático, peso líquido original, saldo em gramas, custo histórico por grama, fornecedor, lote e compra. Compra manual gera vários rolos em uma transação. Movimentos de entrada, consumo, perda e ajustes; prévia de saldo; correções por movimento inverso com justificativa e vínculo ao original. Histórico por material e rolo. Alertas de material abaixo do mínimo/esgotado e rolos com até 10% do peso original. Relatórios de estoque, consumo, perdas e compras; exportação CSV.

**Impressoras:** cadastro e edição, fabricante/modelo/série, aquisição, imagem opcional e quatro status operacionais. Bambu Lab A1 Mini aparece como sugestão editável no formulário, sem inventar custos ou consumo. Configuração de depreciação/h, potência nominal informativa, consumo médio e reserva de manutenção/h. Tarifa vem das Configurações da empresa. Fórmulas visíveis. Versões de parâmetros preservadas. Manutenção manual com custo, peças e próxima previsão. Registro de horas/minutos e correções justificadas; horas acumuladas calculadas a partir do saldo inicial e registros.

## Estrutura de dados

Tabelas novas: `filament_types`, `filament_brands`, `filament_colors`, `filaments`, `filament_spools`, `filament_purchases`, `inventory_movements`, `printers`, `printer_cost_versions`, `printer_maintenance`, `printer_operation_logs`.

Visões de leitura: `filament_stock`, `printer_overview`.

Não foi duplicada uma tabela de itens de compra: nesta etapa, cada compra registra um material e sua quantidade de rolos. A estrutura mantém um campo reservado para futuro vínculo financeiro, sem gerar contas a pagar.

Alteração de acesso em `profiles`: membros da mesma empresa podem ler o perfil de colegas para identificar responsáveis no histórico. A interface de histórico consulta apenas identificação e nome.

Fotos ficam no armazenamento privado `item-images`, em pastas por organização, com endereços temporários assinados.

## Interface e rotas

Mantidas as rotas `/filamentos` e `/impressoras`; suas áreas internas usam abas com estado no endereço. Os detalhes abrem em janelas com histórico, sem duplicar navegação. Menu, login e funcionalidades anteriores foram preservados. Ajustada somente a largura mínima da área de trabalho para que tabelas extensas tenham rolagem local no celular.

Arquivos principais novos:
- `src/services/operations.ts`: leitura e gravação.
- `src/components/common/OperationsUI.tsx`: formulários, tabelas, indicadores, filtros e exportação.
- `src/components/filaments/FilamentForm.tsx` e `FilamentsPage.tsx`.
- `src/components/printers/PrintersPage.tsx`.
- `src/lib/calc.ts` e `calc.test.ts`.

## Segurança

- Todas as tabelas privadas têm organização e proteção de acesso no banco.
- Membros podem consultar e registrar operações da empresa. Exclusões permitidas de cadastros sem histórico exigem proprietário/administrador; a interface prioriza inativação.
- Relações compostas incluem organização, impedindo vínculos entre dados de empresas diferentes.
- Saldo só muda por operações transacionais com bloqueio de rolo. Atualização direta de saldo é proibida.
- Compras, movimentos, parâmetros de custo e registros de horas não podem ser apagados/editados pelo usuário.
- Histórico de manutenção é preservado; não há exclusão silenciosa.
- Autor de registros é derivado da pessoa conectada.
- Horas são serializadas por impressora; correções não podem criar total negativo.

## Verificações realizadas

26 testes automáticos passaram: cálculos de custo/g, saldo, ajustes, depreciação, energia, alertas, regionalização, papéis, empresa ativa, identificador e navegação.

Com uma empresa de teste separada:
- Tipos, fabricantes, cores e filamento cadastrados pela tela.
- Compra de 2 rolos de 1.000 g a R$ 120/rolo resultou em R$ 240 e dois rolos.
- Consumo de 150 g persistiu após recarregar, mostrando 850 g no rolo.
- Perda, ajuste positivo, ajuste negativo e entrada foram salvos; saldo esperado confirmado.
- Consumo maior que o saldo foi recusado pela tela e pelo banco.
- Correção deixou o original identificado como corrigido e criou registro rastreável.
- Edição, inativação e reativação do material confirmadas.
- Impressora cadastrada com parâmetros informados apenas para teste; 2h30 registradas e lidas após recarregar; manutenção registrada.
- (2.000 − 400) / 4.000 resultou em 0,4000 R$/h; acumulada de 2h30 em R$ 1,00.
- Consumo médio 0,08 kWh/h × tarifa 0,90 resultou em 0,0720 R$/h.
- Mudança de residual preservou duas versões de parâmetros.
- Imagem enviada e renderizada através de endereço privado assinado.
- Atualização direta de saldo, exclusão de movimento/rolo com histórico, edição de custo antigo e alteração de horas iniciais recusadas.
- Dois consumos simultâneos de 75% do saldo: somente um aceito; saldo final consistente.
- Segunda empresa de teste não conseguiu ler filamentos, rolos, movimentos, impressoras, custos, manutenção ou horas da primeira; tampouco editar ou consumir seus registros.
- Telas verificadas em 1036×577 e 390×844, sem alargar a página; tabelas têm rolagem horizontal interna e formulários rolagem vertical.
- Sem erros de execução no fluxo principal verificado.

## Problemas encontrados e tratados

Permissões automáticas do banco permitiam alteração direta de saldo apesar das permissões declaradas inicialmente. Foram removidas explicitamente e o teste repetido confirmou o bloqueio. Corrigida expansão de largura causada por tabelas extensas.

## Limites e itens fora desta etapa

Não foram implementadas transferências, integração fiscal/financeira, produção automática, comunicação Bambu Lab, alertas automáticos por horas ou medições reais de energia — conforme o documento.

O dashboard geral da Etapa 1 permanece preservado; os indicadores operacionais reais desta entrega estão nos resumos de Filamentos e Impressoras. Detalhes usam janelas, não novas URLs individuais.

As verificações de imagem foram feitas no catálogo de filamentos; o envio de imagem de impressora usa o mesmo caminho, mas não foi repetido separadamente. Não foram simuladas todas as combinações de fabricantes/modelos nem todos os papéis em cada formulário.

## Decisões técnicas

Estoque usa operações de banco transacionais; custos dos rolos são históricos, e parâmetros de impressora têm versões imutáveis. Leituras são agrupadas por organização e mantidas na camada de serviços. Horas futuras poderão receber referência a execução de produção; campos reservados não fazem integrações agora.
