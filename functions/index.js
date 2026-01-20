const functions = require('firebase-functions');
const admin = require('firebase-admin');
const { Expo } = require('expo-server-sdk');

// Inicializar Firebase Admin
admin.initializeApp();

const db = admin.firestore();
const expo = new Expo();

// ========== FUNÇÕES AUXILIARES ==========

/**
 * Busca todos os tokens de dispositivos com preferências específicas
 */
async function getTokensWithPreference(preferenciaChave) {
  try {
    const tokensSnapshot = await db.collection('tokens').get();
    const tokens = [];

    tokensSnapshot.forEach(doc => {
      const data = doc.data();
      const preferencias = data.preferencias || {};
      
      // Verifica se o usuário quer receber este tipo de notificação
      if (preferencias.todas && preferencias[preferenciaChave]) {
        if (Expo.isExpoPushToken(data.token)) {
          tokens.push(data.token);
        }
      }
    });

    console.log(`Tokens encontrados para ${preferenciaChave}:`, tokens.length);
    return tokens;
  } catch (error) {
    console.error('Erro ao buscar tokens:', error);
    return [];
  }
}

/**
 * Envia notificações em lote
 */
async function sendPushNotifications(tokens, title, body, data = {}) {
  if (tokens.length === 0) {
    console.log('Nenhum token para enviar notificações');
    return;
  }

  // Criar mensagens
  const messages = tokens.map(token => ({
    to: token,
    sound: 'default',
    title: title,
    body: body,
    data: data,
    priority: 'high',
    channelId: 'default',
  }));

  // Dividir em chunks de 100 (limite do Expo)
  const chunks = expo.chunkPushNotifications(messages);
  const tickets = [];

  for (const chunk of chunks) {
    try {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
      console.log('Chunk enviado:', ticketChunk.length);
    } catch (error) {
      console.error('Erro ao enviar chunk:', error);
    }
  }

  console.log(`Total de notificações enviadas: ${tickets.length}`);
  return tickets;
}

// ========== CLOUD FUNCTIONS ==========

/**
 * 1. NOTIFICAÇÃO AO CADASTRAR PLACAR
 */
exports.onPlacarCreated = functions.firestore
  .document('placares/{placarId}')
  .onCreate(async (snap, context) => {
    const placar = snap.data();
    
    console.log('Novo placar criado:', placar);

    // Buscar tokens de quem quer receber placares
    const tokens = await getTokensWithPreference('placares');

    if (tokens.length === 0) {
      console.log('Nenhum usuário quer receber notificações de placares');
      return null;
    }

    // Criar mensagem
    const title = '🏆 Novo Resultado!';
    const body = `${placar.timeCasa} ${placar.golsCasa || 0} x ${placar.golsVisitante || 0} ${placar.timeVisitante}`;
    const data = {
      tipo: 'placar',
      placarId: context.params.placarId,
      timeCasa: placar.timeCasa,
      timeVisitante: placar.timeVisitante,
    };

    // Enviar notificações
    await sendPushNotifications(tokens, title, body, data);

    console.log('Notificações de placar enviadas com sucesso!');
    return null;
  });

/**
 * 2. NOTIFICAÇÕES AO AGENDAR JOGO
 */
exports.onJogoAgendado = functions.firestore
  .document('calendario/{jogoId}')
  .onCreate(async (snap, context) => {
    const jogo = snap.data();
    
    console.log('Novo jogo agendado:', jogo);

    // Converter data DD/MM/YYYY para Date
    let dataJogo;
    if (jogo.data.includes('/')) {
      const [dia, mes, ano] = jogo.data.split('/');
      dataJogo = new Date(`${ano}-${mes}-${dia}`);
    } else {
      dataJogo = new Date(jogo.data);
    }

    // Adicionar horário se existir
    if (jogo.horario) {
      const [horas, minutos] = jogo.horario.split(':');
      dataJogo.setHours(parseInt(horas), parseInt(minutos), 0, 0);
    } else {
      dataJogo.setHours(15, 0, 0, 0); // Padrão 15h
    }

    const agora = new Date();
    const timeCasa = jogo.timeCasa || '';
    const timeVisitante = jogo.timeVisitante || '';

    // ====== NOTIFICAÇÃO 1: 1 DIA ANTES ======
    const umDiaAntes = new Date(dataJogo.getTime() - 24 * 60 * 60 * 1000);
    
    if (umDiaAntes > agora) {
      const tokens1dia = await getTokensWithPreference('jogos_1dia');
      
      if (tokens1dia.length > 0) {
        await db.collection('scheduled_notifications').add({
          tipo: 'jogo_1dia',
          jogoId: context.params.jogoId,
          tokens: tokens1dia,
          title: '📅 Jogo Amanhã!',
          body: `${timeCasa} vs ${timeVisitante} às ${jogo.horario || '15:00'}`,
          data: { tipo: 'jogo', jogoId: context.params.jogoId },
          scheduledFor: umDiaAntes,
          sent: false,
        });
        console.log('Notificação de 1 dia antes agendada');
      }
    }

    // ====== NOTIFICAÇÃO 2: 1 HORA ANTES ======
    const umaHoraAntes = new Date(dataJogo.getTime() - 60 * 60 * 1000);
    
    if (umaHoraAntes > agora) {
      const tokens1hora = await getTokensWithPreference('jogos_1hora');
      
      if (tokens1hora.length > 0) {
        await db.collection('scheduled_notifications').add({
          tipo: 'jogo_1hora',
          jogoId: context.params.jogoId,
          tokens: tokens1hora,
          title: '⏰ Falta 1 Hora!',
          body: `${timeCasa} vs ${timeVisitante} começa em breve!`,
          data: { tipo: 'jogo', jogoId: context.params.jogoId },
          scheduledFor: umaHoraAntes,
          sent: false,
        });
        console.log('Notificação de 1 hora antes agendada');
      }
    }

    // ====== NOTIFICAÇÃO 3: AO VIVO ======
    if (dataJogo > agora) {
      const tokensAoVivo = await getTokensWithPreference('jogos_aovivo');
      
      if (tokensAoVivo.length > 0) {
        await db.collection('scheduled_notifications').add({
          tipo: 'jogo_aovivo',
          jogoId: context.params.jogoId,
          tokens: tokensAoVivo,
          title: '🔴 JOGO COMEÇANDO AGORA!',
          body: `${timeCasa} vs ${timeVisitante} - AO VIVO`,
          data: { tipo: 'jogo', jogoId: context.params.jogoId },
          scheduledFor: dataJogo,
          sent: false,
        });
        console.log('Notificação ao vivo agendada');
      }
    }

    console.log('Todas as notificações do jogo foram agendadas!');
    return null;
  });

/**
 * 3. VERIFICAR E ENVIAR NOTIFICAÇÕES AGENDADAS
 * Roda a cada 5 minutos
 */
exports.sendScheduledNotifications = functions.pubsub
  .schedule('every 5 minutes')
  .onRun(async (context) => {
    const agora = new Date();
    
    console.log('Verificando notificações agendadas...', agora);

    // Buscar notificações pendentes
    const snapshot = await db.collection('scheduled_notifications')
      .where('sent', '==', false)
      .where('scheduledFor', '<=', agora)
      .get();

    if (snapshot.empty) {
      console.log('Nenhuma notificação agendada para enviar');
      return null;
    }

    const promises = [];

    snapshot.forEach(doc => {
      const notification = doc.data();
      
      console.log(`Enviando notificação agendada: ${notification.title}`);

      // Enviar notificação
      const promise = sendPushNotifications(
        notification.tokens,
        notification.title,
        notification.body,
        notification.data
      ).then(() => {
        // Marcar como enviada
        return doc.ref.update({ sent: true, sentAt: new Date() });
      });

      promises.push(promise);
    });

    await Promise.all(promises);
    console.log(`${promises.length} notificações agendadas enviadas!`);
    
    return null;
  });

/**
 * 4. NOTIFICAÇÃO AO ADICIONAR ATLETA
 */
exports.onAtletaAdded = functions.firestore
  .document('clubes/{clubeId}')
  .onUpdate(async (change, context) => {
    const antes = change.before.data();
    const depois = change.after.data();

    const atletasAntes = antes.atletas || [];
    const atletasDepois = depois.atletas || [];

    // Verificar se há novos atletas
    if (atletasDepois.length > atletasAntes.length) {
      const novosAtletas = atletasDepois.slice(atletasAntes.length);
      
      console.log('Novos atletas adicionados:', novosAtletas);

      // Buscar tokens
      const tokens = await getTokensWithPreference('atletas');

      if (tokens.length === 0) {
        console.log('Nenhum usuário quer receber notificações de atletas');
        return null;
      }

      // Enviar notificação para cada novo atleta
      for (const atleta of novosAtletas) {
        const title = '👤 Novo Reforço!';
        const body = `${atleta.nome} é o novo ${atleta.posicao} do ${depois.nome}`;
        const data = {
          tipo: 'atleta',
          clubeId: context.params.clubeId,
          atletaNome: atleta.nome,
        };

        await sendPushNotifications(tokens, title, body, data);
      }

      console.log('Notificações de novos atletas enviadas!');
    }

    return null;
  });

/**
 * 5. NOTIFICAÇÃO AO ADICIONAR PATROCINADOR
 */
exports.onPatrocinadorAdded = functions.firestore
  .document('patrocinadores/{patrocinadorId}')
  .onCreate(async (snap, context) => {
    const patrocinador = snap.data();
    
    console.log('Novo patrocinador adicionado:', patrocinador);

    // Buscar tokens
    const tokens = await getTokensWithPreference('patrocinadores');

    if (tokens.length === 0) {
      console.log('Nenhum usuário quer receber notificações de patrocinadores');
      return null;
    }

    // Criar mensagem
    const title = '🤝 Novo Apoiador!';
    const body = `${patrocinador.nome} agora apoia o NewCity F.C.`;
    const data = {
      tipo: 'patrocinador',
      patrocinadorId: context.params.patrocinadorId,
      nome: patrocinador.nome,
    };

    // Enviar notificações
    await sendPushNotifications(tokens, title, body, data);

    console.log('Notificações de novo patrocinador enviadas!');
    return null;
  });

/**
 * 6. LIMPAR NOTIFICAÇÕES ENVIADAS ANTIGAS (mensalmente)
 */
exports.cleanupOldNotifications = functions.pubsub
  .schedule('0 0 1 * *') // Primeiro dia de cada mês
  .onRun(async (context) => {
    const umMesAtras = new Date();
    umMesAtras.setMonth(umMesAtras.getMonth() - 1);

    console.log('Limpando notificações antigas...');

    const snapshot = await db.collection('scheduled_notifications')
      .where('sent', '==', true)
      .where('sentAt', '<', umMesAtras)
      .get();

    const batch = db.batch();
    snapshot.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();
    console.log(`${snapshot.size} notificações antigas removidas`);

    return null;
  });