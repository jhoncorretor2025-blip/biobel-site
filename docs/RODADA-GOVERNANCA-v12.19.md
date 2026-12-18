# Biobel v12.19 — governança
- Módulo aditivo com origem/identificador/abas/horário da última leitura disponível.
- Auditoria local e lixeira com restauração por 30 dias para chamadas setItem/removeItem capturadas.
- IndexedDB v1 recebe cópia transacional por lotes; localStorage permanece intacto e primário (migração reversível nesta fase).
- Service Worker cacheia somente rotas previstas com respostas same-origin HTTP 200 basic; aviso de atualização e status offline.
- Conciliação soma das linhas × total oficial pendente: o snapshot existente não fornece total bruto confiável da aba; não se inventou cálculo.
- Revisão estática apenas; sem Node/browser nesta sessão.