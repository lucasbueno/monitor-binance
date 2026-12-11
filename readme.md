# Monitor Binance Spot

Painel responsivo que acompanha cotações e indicadores de pares da Binance em uma tabela ordenável. Também pode ser instalado como PWA em dispositivos Android.

## Como usar

Não é necessário instalar dependências nem configurar uma chave de API. A página consulta a Binance e carrega o Tailwind CSS e as fontes do Google pela internet.

Para executar localmente, sirva esta pasta por HTTP em vez de abrir o HTML diretamente:

```sh
python3 -m http.server 8000
```

Então abra `http://localhost:8000` no navegador.

### Instalar no Android

Publique esta pasta em um endereço HTTPS. No Android, abra o endereço no Chrome e escolha **Instalar app** quando o botão aparecer, ou use o menu do navegador e toque em **Instalar app** / **Adicionar à tela inicial**. O manifesto e o service worker permitem abrir a interface instalada e armazenar o shell e os recursos estáticos em cache. Cotações e indicadores continuam dependendo de conexão com a internet; as respostas da Binance não são armazenadas em cache.

- A tabela inicia ordenada pelo volume de 24 horas, em ordem decrescente. Clique nos cabeçalhos para alterar a ordenação. **Atratividade** começa pela ordem verde forte, azul, amarelo, vermelho e sem classificação; outro clique inverte essa ordem. Em caso de empate, prioriza a menor posição no range de 24h; posições indisponíveis ficam por último no empate e pares sem cotação ficam no final.
- As cotações são consultadas 10 segundos após o término da consulta anterior. As velas e o RSI são reutilizados até o primeiro ciclo após 30 segundos. Use **Pausar** / **Retomar** para controlar as consultas ou **Atualizar** para forçar cotações, velas e RSI, inclusive quando estiver pausada. Se uma consulta estiver em andamento, a atualização manual ocorre em seguida.
- Clique em **Ativar alertas** e permita notificações no navegador para receber um aviso quando um par passar a verde forte. No Android, permita também as notificações do Chrome ou do app instalado nas configurações do aparelho. O primeiro carregamento apenas estabelece os sinais atuais; alertas são enviados nas mudanças posteriores para verde forte.
- Os alertas dependem das consultas feitas pela página aberta. Ao fechar o app ou a aba, ou quando o Android suspender a execução em segundo plano, os sinais não são monitorados; este aplicativo não usa notificações push.
- A data e a hora exibidas usam o horário local do computador.
- Para capturar o cabeçalho e a tabela juntos no Firefox, selecione a área do painel com a ferramenta de captura de tela.

Os pares configurados são BTC/USDT, ETH/USDT, BNB/USDT, SOL/USDT, ZEC/USDT, LINK/USDT e USDT/BRL. Para alterar a lista, edite `COINS_CONFIG` no HTML.

## Indicadores

- **Posição no range de 24h:** `(preço atual − mínima) / (máxima − mínima) × 100`.
- **Amplitude de 24h:** `(máxima − mínima) / mínima × 100`.
- **RSI (1h):** 14 períodos, com suavização de Wilder e inclusão da vela em andamento.
- **Vela 15m / 1h:** variação percentual da vela atual e da anterior, nessa ordem. O símbolo `↟` indica pavio inferior maior que 1,5 vez o corpo.
- **Volume 24h (USD):** usa o volume cotado em USDT como aproximação em dólares. Para USDT/BRL, divide o volume em BRL pelo preço do par.

Valores indisponíveis ou que não podem ser calculados são apresentados como `--`.

## Filtro BTC

O filtro usa posição no range, RSI e vela de 1h do BTC/USDT. As condições são avaliadas nesta ordem:

1. **Desfavorável:** posição no range ≥ 85%, RSI ≥ 70, ou posição ≤ 8% com vela de 1h negativa.
2. **Favorável:** vela de 1h positiva, posição > 15% e RSI entre 35 e 68.
3. **Cauteloso:** posição entre 8% e 80% e RSI ≥ 30.
4. **Indefinido / Aguardar:** dados insuficientes ou nenhuma das condições anteriores.

## Cores das linhas

As regras abaixo são avaliadas em ordem para os pares cripto em USDT:

1. **Amarelo — Aguardar confirmação:** filtro BTC desfavorável ou indefinido, RSI < 30 ou variação da vela atual de 1h ≤ −1,5%.
2. **Vermelho — Esticado / Evitar:** posição no range ≥ 75% ou RSI ≥ 70.
3. **Sem cor — Dados insuficientes:** não há dados suficientes para classificar.
4. **Verde forte — Gatilho / Reteste favorável:** filtro BTC favorável, posição ≤ 25%, RSI entre 30 e 48 e ao menos uma vela atual positiva.
5. **Azul — Base em observação:** posição ≤ 35%, RSI entre 30 e 60 e filtro BTC cauteloso ou nenhuma das velas atuais positiva.
6. **Amarelo — Aguardar confirmação:** demais situações.

USDT/BRL permanece sem cor, pois representa câmbio. A classificação é informativa e não constitui recomendação de investimento.

## Dados e falhas

O painel utiliza os endpoints públicos `/api/v3/ticker/24hr` e `/api/v3/klines`. Para cada par, consulta três velas de 15 minutos e até 500 velas de 1 hora; a mesma resposta de 1 hora alimenta o RSI e a leitura das velas. As velas e o RSI podem estar defasados em relação às cotações entre consultas; a data e hora do painel indicam a última atualização de cotações.

Cada requisição tem limite de oito segundos. Se uma consulta falhar, o painel exibe um aviso; falhas de velas afetam somente os indicadores correspondentes. Se a consulta de cotações falhar, as últimas cotações permanecem visíveis com a data e hora anteriores, mas o RSI e as velas são ocultados e os sinais ficam indisponíveis. As consultas automáticas são retomadas enquanto não estiverem pausadas.
