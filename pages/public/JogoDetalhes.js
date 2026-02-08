import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import OfflineBanner from '../../components/OfflineBanner'; // ✅ IMPORT ADICIONADO

export default function JogoDetalhes({ route, navigation }) {
  const { jogo } = route.params;
  const [activeTab, setActiveTab] = useState('resumo');

  const getStatusColor = (status) => {
    switch (status) {
      case 'finalizado': return '#28a745';
      case 'em_andamento': return '#ffc107';
      case 'agendado': return '#007bff';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'finalizado': return 'Finalizado';
      case 'em_andamento': return 'Ao Vivo';
      case 'agendado': return 'Agendado';
      default: return 'Desconhecido';
    }
  };

  const handleOpenVideo = async () => {
    if (!jogo.videoUrl) {
      Alert.alert('Aviso', 'Link do vídeo não disponível');
      return;
    }

    const supported = await Linking.canOpenURL(jogo.videoUrl);
    if (supported) {
      await Linking.openURL(jogo.videoUrl);
    } else {
      Alert.alert('Erro', 'Não foi possível abrir o link');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <OfflineBanner /> {/* ✅ BANNER ADICIONADO */}
      
      {/* Header do Jogo */}
      <View style={styles.header}>
        <View style={styles.competicaoContainer}>
          <Text style={styles.competicao}>{jogo.competicao || 'Amistoso'}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(jogo.status) }]}>
            <Text style={styles.statusText}>{getStatusText(jogo.status)}</Text>
          </View>
        </View>

        <View style={styles.partidaContainer}>
          <View style={styles.time}>
            <Text style={styles.timeNome}>{jogo.timeCasa}</Text>
            <Text style={styles.placar}>{jogo.golsCasa || '0'}</Text>
          </View>

          <Text style={styles.vs}>X</Text>

          <View style={styles.time}>
            <Text style={styles.timeNome}>{jogo.timeVisitante}</Text>
            <Text style={styles.placar}>{jogo.golsVisitante || '0'}</Text>
          </View>
        </View>

        <View style={styles.infoJogo}>
          <View style={styles.infoItem}>
            <FontAwesome5 name="calendar-alt" size={14} color="#666" />
            <Text style={styles.infoText}>{jogo.data}</Text>
          </View>
          {jogo.horario && (
            <View style={styles.infoItem}>
              <FontAwesome5 name="clock" size={14} color="#666" />
              <Text style={styles.infoText}>{jogo.horario}</Text>
            </View>
          )}
          {jogo.local && (
            <View style={styles.infoItem}>
              <FontAwesome5 name="map-marker-alt" size={14} color="#666" />
              <Text style={styles.infoText}>{jogo.local}</Text>
            </View>
          )}
        </View>

        {/* Botão de Vídeo */}
        {jogo.videoUrl && (
          <TouchableOpacity style={styles.videoButton} onPress={handleOpenVideo}>
            <FontAwesome5 name="play-circle" size={20} color="#fff" />
            <Text style={styles.videoButtonText}>Assistir Jogo</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'resumo' && styles.tabActive]}
          onPress={() => setActiveTab('resumo')}
        >
          <FontAwesome5 
            name="file-alt" 
            size={16} 
            color={activeTab === 'resumo' ? '#667eea' : '#999'} 
          />
          <Text style={[styles.tabText, activeTab === 'resumo' && styles.tabTextActive]}>
            Resumo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'eventos' && styles.tabActive]}
          onPress={() => setActiveTab('eventos')}
        >
          <FontAwesome5 
            name="list" 
            size={16} 
            color={activeTab === 'eventos' ? '#667eea' : '#999'} 
          />
          <Text style={[styles.tabText, activeTab === 'eventos' && styles.tabTextActive]}>
            Eventos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'estatisticas' && styles.tabActive]}
          onPress={() => setActiveTab('estatisticas')}
        >
          <FontAwesome5 
            name="chart-bar" 
            size={16} 
            color={activeTab === 'estatisticas' ? '#667eea' : '#999'} 
          />
          <Text style={[styles.tabText, activeTab === 'estatisticas' && styles.tabTextActive]}>
            Stats
          </Text>
        </TouchableOpacity>
      </View>

      {/* Conteúdo */}
      <View style={styles.content}>
        {activeTab === 'resumo' && (
          <View>
            {/* Gols */}
            {jogo.gols && jogo.gols.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <FontAwesome5 name="futbol" size={18} color="#667eea" />
                  <Text style={styles.sectionTitle}>Gols da Partida</Text>
                </View>
                {jogo.gols.map((gol, index) => (
                  <View key={index} style={styles.golCard}>
                    <View style={styles.golIcon}>
                      <FontAwesome5 name="futbol" size={16} color="#28a745" />
                    </View>
                    <View style={styles.golInfo}>
                      <Text style={styles.golJogador}>{gol.jogador}</Text>
                      <Text style={styles.golTime}>{gol.time}</Text>
                    </View>
                    <Text style={styles.golMinuto}>{gol.minuto}'</Text>
                  </View>
                ))}
              </View>
            ) : (
              jogo.status === 'finalizado' && (
                <View style={styles.emptySection}>
                  <FontAwesome5 name="futbol" size={32} color="#ccc" />
                  <Text style={styles.emptyText}>Nenhum gol marcado</Text>
                </View>
              )
            )}

            {/* Cartões */}
            {((jogo.cartoesAmarelos && jogo.cartoesAmarelos.length > 0) || 
              (jogo.cartoesVermelhos && jogo.cartoesVermelhos.length > 0)) && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <FontAwesome5 name="id-card" size={18} color="#667eea" />
                  <Text style={styles.sectionTitle}>Cartões</Text>
                </View>

                {/* Amarelos */}
                {jogo.cartoesAmarelos && jogo.cartoesAmarelos.length > 0 && (
                  <View style={styles.cartoesContainer}>
                    <View style={styles.cartaoTipo}>
                      <View style={[styles.cartaoIcon, { backgroundColor: '#ffc107' }]} />
                      <Text style={styles.cartaoLabel}>Amarelos</Text>
                    </View>
                    {jogo.cartoesAmarelos.map((cartao, index) => (
                      <View key={index} style={styles.cartaoCard}>
                        <Text style={styles.cartaoJogador}>{cartao.jogador}</Text>
                        <Text style={styles.cartaoTime}>{cartao.time}</Text>
                        <Text style={styles.cartaoMinuto}>{cartao.minuto}'</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Vermelhos */}
                {jogo.cartoesVermelhos && jogo.cartoesVermelhos.length > 0 && (
                  <View style={styles.cartoesContainer}>
                    <View style={styles.cartaoTipo}>
                      <View style={[styles.cartaoIcon, { backgroundColor: '#dc3545' }]} />
                      <Text style={styles.cartaoLabel}>Vermelhos</Text>
                    </View>
                    {jogo.cartoesVermelhos.map((cartao, index) => (
                      <View key={index} style={styles.cartaoCard}>
                        <Text style={styles.cartaoJogador}>{cartao.jogador}</Text>
                        <Text style={styles.cartaoTime}>{cartao.time}</Text>
                        <Text style={styles.cartaoMinuto}>{cartao.minuto}'</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}

            {/* Narração */}
            {jogo.narracao && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <FontAwesome5 name="comment-dots" size={18} color="#667eea" />
                  <Text style={styles.sectionTitle}>Narração</Text>
                </View>
                <View style={styles.narracaoCard}>
                  <Text style={styles.narracaoText}>{jogo.narracao}</Text>
                </View>
              </View>
            )}

            {/* Detalhes gerais */}
            {jogo.detalhes && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <FontAwesome5 name="info-circle" size={18} color="#667eea" />
                  <Text style={styles.sectionTitle}>Informações Adicionais</Text>
                </View>
                <View style={styles.detalhesCard}>
                  <Text style={styles.detalhesText}>{jogo.detalhes}</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {activeTab === 'eventos' && (
          <View>
            {jogo.eventos && jogo.eventos.length > 0 ? (
              <View style={styles.timelineContainer}>
                {jogo.eventos.map((evento, index) => (
                  <View key={index} style={styles.timelineItem}>
                    <View style={styles.timelineMinuto}>
                      <Text style={styles.timelineMinutoText}>{evento.minuto}'</Text>
                    </View>
                    <View style={styles.timelineLine} />
                    <View style={styles.timelineContent}>
                      <View style={[
                        styles.timelineIcon,
                        evento.tipo === 'gol' && styles.timelineIconGol,
                        evento.tipo === 'cartao_amarelo' && styles.timelineIconAmarelo,
                        evento.tipo === 'cartao_vermelho' && styles.timelineIconVermelho,
                        evento.tipo === 'substituicao' && styles.timelineIconSubstituicao,
                      ]}>
                        <FontAwesome5 
                          name={
                            evento.tipo === 'gol' ? 'futbol' :
                            evento.tipo === 'cartao_amarelo' ? 'id-card' :
                            evento.tipo === 'cartao_vermelho' ? 'id-card' :
                            'exchange-alt'
                          }
                          size={12}
                          color="#fff"
                        />
                      </View>
                      <View style={styles.timelineTexto}>
                        <Text style={styles.timelineJogador}>{evento.jogador}</Text>
                        <Text style={styles.timelineDescricao}>{evento.descricao}</Text>
                        <Text style={styles.timelineTime}>{evento.time}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptySection}>
                <FontAwesome5 name="list" size={32} color="#ccc" />
                <Text style={styles.emptyText}>Nenhum evento registrado</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'estatisticas' && (
          <View>
            {jogo.estatisticas ? (
              <View>
                {/* Posse de Bola */}
                {jogo.estatisticas.posseBola && (
                  <View style={styles.statSection}>
                    <Text style={styles.statLabel}>Posse de Bola</Text>
                    <View style={styles.statBar}>
                      <View style={[styles.statBarFill, { 
                        width: `${jogo.estatisticas.posseBola.casa}%`,
                        backgroundColor: '#667eea'
                      }]}>
                        <Text style={styles.statBarText}>{jogo.estatisticas.posseBola.casa}%</Text>
                      </View>
                      <View style={[styles.statBarFill, { 
                        width: `${jogo.estatisticas.posseBola.visitante}%`,
                        backgroundColor: '#dc3545'
                      }]}>
                        <Text style={styles.statBarText}>{jogo.estatisticas.posseBola.visitante}%</Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Finalizações */}
                <View style={styles.statComparison}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {jogo.estatisticas?.finalizacoes?.casa || 0}
                    </Text>
                    <Text style={styles.statName}>Finalizações</Text>
                    <Text style={styles.statValue}>
                      {jogo.estatisticas?.finalizacoes?.visitante || 0}
                    </Text>
                  </View>

                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {jogo.estatisticas?.finalizacoesNoGol?.casa || 0}
                    </Text>
                    <Text style={styles.statName}>No Gol</Text>
                    <Text style={styles.statValue}>
                      {jogo.estatisticas?.finalizacoesNoGol?.visitante || 0}
                    </Text>
                  </View>

                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {jogo.estatisticas?.escanteios?.casa || 0}
                    </Text>
                    <Text style={styles.statName}>Escanteios</Text>
                    <Text style={styles.statValue}>
                      {jogo.estatisticas?.escanteios?.visitante || 0}
                    </Text>
                  </View>

                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {jogo.estatisticas?.faltas?.casa || 0}
                    </Text>
                    <Text style={styles.statName}>Faltas</Text>
                    <Text style={styles.statValue}>
                      {jogo.estatisticas?.faltas?.visitante || 0}
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.emptySection}>
                <FontAwesome5 name="chart-bar" size={32} color="#ccc" />
                <Text style={styles.emptyText}>Estatísticas não disponíveis</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  competicaoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  competicao: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  partidaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  time: {
    flex: 1,
    alignItems: 'center',
  },
  timeNome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  placar: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#667eea',
  },
  vs: {
    fontSize: 16,
    color: '#999',
    fontWeight: 'bold',
    paddingHorizontal: 20,
  },
  infoJogo: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
  },
  videoButton: {
    backgroundColor: '#dc3545',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 8,
  },
  videoButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#667eea',
  },
  tabText: {
    fontSize: 14,
    color: '#999',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#667eea',
    fontWeight: 'bold',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  golCard: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    elevation: 1,
  },
  golIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e8f5e9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  golInfo: {
    flex: 1,
  },
  golJogador: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  golTime: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  golMinuto: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
  },
  cartoesContainer: {
    marginBottom: 16,
  },
  cartaoTipo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cartaoIcon: {
    width: 20,
    height: 28,
    borderRadius: 2,
  },
  cartaoLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  cartaoCard: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 6,
    elevation: 1,
  },
  cartaoJogador: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  cartaoTime: {
    fontSize: 12,
    color: '#666',
    marginRight: 12,
  },
  cartaoMinuto: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#667eea',
  },
  narracaoCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    elevation: 1,
  },
  narracaoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  detalhesCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    elevation: 1,
  },
  detalhesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  timelineContainer: {
    paddingLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timelineMinuto: {
    width: 50,
    alignItems: 'flex-end',
    paddingRight: 12,
  },
  timelineMinutoText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#667eea',
  },
  timelineLine: {
    width: 2,
    backgroundColor: '#ddd',
    marginHorizontal: 8,
  },
  timelineContent: {
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  timelineIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineIconGol: {
    backgroundColor: '#28a745',
  },
  timelineIconAmarelo: {
    backgroundColor: '#ffc107',
  },
  timelineIconVermelho: {
    backgroundColor: '#dc3545',
  },
  timelineIconSubstituicao: {
    backgroundColor: '#007bff',
  },
  timelineTexto: {
    flex: 1,
  },
  timelineJogador: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  timelineDescricao: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  timelineTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  statSection: {
    marginBottom: 24,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  statBar: {
    flexDirection: 'row',
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
  },
  statBarFill: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statBarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  statComparison: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    elevation: 1,
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
    width: 60,
    textAlign: 'center',
  },
  statName: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  emptySection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
});