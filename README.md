# Race Auction
Leilão de automobilismo com corrida simulada e salas online (Supabase Realtime), publicado na Vercel.

## Estrutura
- `public/js/data.js`: pilotos, carros, equipes e calendários
- `public/js/engine.js`: motor de corrida e regras por categoria (sem DOM)
- `public/js/app.js`: leilão, conector com o motor e telas
- `public/js/supabase-room.js`: salas em tempo real
- `public/js/persist.js`: salvar e retomar a partida
- `public/js/design.js`: visual de transmissão, garagem, mapa e hall da fama compartilhado
- `public/js/tracks.js`: traçados (bacinger/f1-circuits, MIT; TUMFTM/racetrack-database, LGPL-3.0; chendo/opentrackdata, ODbL 1.0)
- `public/js/extras.js`: convite, VENDIDO e narração
- `public/js/leilao.js`: próximos lotes, lance automático e chamada
- `supabase/migrations`: banco
- `tests`: `npm test`

A ordem dos scripts no `index.html` importa: eles compartilham o escopo global.

## Próximos passos
1. Trocar as sobrescritas de `persist.js` e `design.js` por módulos com interfaces claras.
2. Elencos no banco.
3. Corrida reproduzível por semente.

A chave do Supabase no código é a publicável; o acesso é limitado por RLS.
