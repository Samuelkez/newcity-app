import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useData } from '../../contexts/DataContext';
import OfflineBanner from '../../components/OfflineBanner'; // ✅ IMPORT ADICIONADO

export default function ClubeDetalhes({ route, navigation }) {
  const { clube } = route.params;
  const { placares } = useData();
  const [activeTab, setActiveTab] = useState('info');

  const jogosDoClube = placares.filter(
    placar => placar.timeCasa === clube.nome || placar.timeVisitante === clube.nome
  );

  return (
    <ScrollView style={styles.container}>
      <OfflineBanner /> {/* ✅ BANNER ADICIONADO */}
      
      {/* Header com escudo e nome */}
      <View style={styles.header}>
        {clube.fotoClube ? (
          <Image source={{ uri: clube.fotoClube }} style={styles.escudo} />
        ) : (
          <View style={styles.escudoPlaceholder}>
            <FontAwesome5 name="shield-alt" size={60} color="#ccc" />
          </View>
        )}
        
        <Text style={styles.nome}>{clube.nome}</Text>
        
        {clube.apelido && (
          <Text style={styles.apelido}>"{clube.apelido}"</Text>
        )}

        <View style={styles.localizacao}>
          <FontAwesome5 name="map-marker-alt" size={14} color="#666" />
          <Text style={styles.localizacaoText}>
            {clube.cidade}, {clube.estado}
          </Text>
        </View>
      </View>

      {/* Tabs de navegação */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'info' && styles.tabActive]}
          onPress={() => setActiveTab('info')}
        >
          <FontAwesome5 
            name="info-circle" 
            size={16} 
            color={activeTab === 'info' ? '#667eea' : '#999'} 
          />
          <Text style={[styles.tabText, activeTab === 'info' && styles.tabTextActive]}>
            Informações
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'atletas' && styles.tabActive]}
          onPress={() => setActiveTab('atletas')}
        >
          <FontAwesome5 
            name="users" 
            size={16} 
            color={activeTab === 'atletas' ? '#667eea' : '#999'} 
          />
          <Text style={[styles.tabText, activeTab === 'atletas' && styles.tabTextActive]}>
            Elenco
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'jogos' && styles.tabActive]}
          onPress={() => setActiveTab('jogos')}
        >
          <FontAwesome5 
            name="futbol" 
            size={16} 
            color={activeTab === 'jogos' ? '#667eea' : '#999'} 
          />
          <Text style={[styles.tabText, activeTab === 'jogos' && styles.tabTextActive]}>
            Jogos
          </Text>
        </TouchableOpacity>
      </View>

      {/* Conteúdo baseado na tab ativa */}
      <View style={styles.content}>
        {activeTab === 'info' && (
          <View>
            {/* Cards de informações */}
            <View style={styles.infoGrid}>
              {clube.anoFundacao && (
                <View style={styles.infoCard}>
                  <FontAwesome5 name="calendar-alt" size={24} color="#667eea" />
                  <Text style={styles.infoCardLabel}>Fundação</Text>
                  <Text style={styles.infoCardValue}>{clube.anoFundacao}</Text>
                </View>
              )}

              {clube.titulos && (
                <View style={styles.infoCard}>
                  <FontAwesome5 name="trophy" size={24} color="#ffd700" />
                  <Text style={styles.infoCardLabel}>Títulos</Text>
                  <Text style={styles.infoCardValue}>{clube.titulos}</Text>
                </View>
              )}

              {clube.atletas && clube.atletas.length > 0 && (
                <View style={styles.infoCard}>
                  <FontAwesome5 name="users" size={24} color="#28a745" />
                  <Text style={styles.infoCardLabel}>Atletas</Text>
                  <Text style={styles.infoCardValue}>{clube.atletas.length}</Text>
                </View>
              )}

              <View style={styles.infoCard}>
                <FontAwesome5 name="futbol" size={24} color="#dc3545" />
                <Text style={styles.infoCardLabel}>Jogos</Text>
                <Text style={styles.infoCardValue}>{jogosDoClube.length}</Text>
              </View>
            </View>

            {/* Estádio */}
            {clube.estadio && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <FontAwesome5 name="building" size={18} color="#667eea" />
                  <Text style={styles.sectionTitle}>Estádio</Text>
                </View>
                <View style={styles.estadioCard}>
                  <Text style={styles.estadioText}>{clube.estadio}</Text>
                </View>
              </View>
            )}

            {/* História */}
            {clube.historia && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <FontAwesome5 name="book" size={18} color="#667eea" />
                  <Text style={styles.sectionTitle}>História</Text>
                </View>
                <View style={styles.historiaCard}>
                  <Text style={styles.historiaText}>{clube.historia}</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {activeTab === 'atletas' && (
          <View>
            {clube.atletas && clube.atletas.length > 0 ? (
              <View style={styles.atletasGrid}>
                {clube.atletas.map((atleta) => (
                  <View key={atleta.id} style={styles.atletaCard}>
                    {atleta.foto ? (
                      <Image source={{ uri: atleta.foto }} style={styles.atletaFoto} />
                    ) : (
                      <View style={styles.atletaFotoPlaceholder}>
                        <FontAwesome5 name="user" size={30} color="#ccc" />
                      </View>
                    )}
                    
                    <View style={styles.atletaInfo}>
                      {atleta.numero && (
                        <View style={styles.atletaNumero}>
                          <Text style={styles.atletaNumeroText}>#{atleta.numero}</Text>
                        </View>
                      )}
                      <Text style={styles.atletaNome}>{atleta.nome}</Text>
                      <Text style={styles.atletaPosicao}>{atleta.posicao}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <FontAwesome5 name="users" size={48} color="#ccc" />
                <Text style={styles.emptyText}>Nenhum atleta cadastrado</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'jogos' && (
          <View>
            {jogosDoClube.length > 0 ? (
              <View>
                {jogosDoClube.map((jogo) => {
                  const isTimeCasa = jogo.timeCasa === clube.nome;
                  const golsDoClube = isTimeCasa ? jogo.golsCasa : jogo.golsVisitante;
                  const golsAdversario = isTimeCasa ? jogo.golsVisitante : jogo.golsCasa;
                  const adversario = isTimeCasa ? jogo.timeVisitante : jogo.timeCasa;
                  
                  let resultado = 'agendado';
                  let resultadoTexto = 'Agendado';
                  
                  if (jogo.status === 'finalizado') {
                    if (golsDoClube > golsAdversario) {
                      resultado = 'vitoria';
                      resultadoTexto = 'Vitória';
                    } else if (golsDoClube < golsAdversario) {
                      resultado = 'derrota';
                      resultadoTexto = 'Derrota';
                    } else {
                      resultado = 'empate';
                      resultadoTexto = 'Empate';
                    }
                  } else if (jogo.status === 'em_andamento') {
                    resultado = 'em_andamento';
                    resultadoTexto = 'Ao Vivo';
                  } else if (jogo.status === 'agendado') {
                    resultado = 'agendado';
                    resultadoTexto = 'Agendado';
                  }

                  return (
                    <View key={jogo.id} style={styles.jogoCard}>
                      <View style={styles.jogoHeader}>
                        <Text style={styles.jogoCompeticao}>{jogo.competicao || 'Amistoso'}</Text>
                        <View style={[
                          styles.jogoResultadoBadge,
                          resultado === 'vitoria' && styles.vitoriaBadge,
                          resultado === 'empate' && styles.empateBadge,
                          resultado === 'derrota' && styles.derrotaBadge,
                          resultado === 'agendado' && styles.agendadoBadge,
                          resultado === 'em_andamento' && styles.aoVivoBadge,
                        ]}>
                          <Text style={styles.jogoResultadoText}>
                            {resultadoTexto}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.jogoPartida}>
                        <View style={styles.jogoTime}>
                          <Text style={[
                            styles.jogoTimeNome,
                            isTimeCasa && styles.jogoTimeDestaque
                          ]}>
                            {jogo.timeCasa}
                          </Text>
                          <Text style={styles.jogoGols}>{jogo.golsCasa || '0'}</Text>
                        </View>

                        <Text style={styles.jogoVs}>X</Text>

                        <View style={styles.jogoTime}>
                          <Text style={[
                            styles.jogoTimeNome,
                            !isTimeCasa && styles.jogoTimeDestaque
                          ]}>
                            {jogo.timeVisitante}
                          </Text>
                          <Text style={styles.jogoGols}>{jogo.golsVisitante || '0'}</Text>
                        </View>
                      </View>

                      <View style={styles.jogoDetalhes}>
                        <View style={styles.jogoDetalheItem}>
                          <FontAwesome5 name="calendar-alt" size={12} color="#666" />
                          <Text style={styles.jogoDetalheText}>{jogo.data}</Text>
                        </View>
                        {jogo.local && (
                          <View style={styles.jogoDetalheItem}>
                            <FontAwesome5 name="map-marker-alt" size={12} color="#666" />
                            <Text style={styles.jogoDetalheText}>{jogo.local}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <FontAwesome5 name="futbol" size={48} color="#ccc" />
                <Text style={styles.emptyText}>Nenhum jogo registrado</Text>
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
    backgroundColor: '#667eea',
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  escudo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#fff',
    marginBottom: 16,
  },
  escudoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  nome: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  apelido: {
    fontSize: 16,
    color: '#e0e0e0',
    fontStyle: 'italic',
    marginTop: 4,
  },
  localizacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  localizacaoText: {
    fontSize: 14,
    color: '#fff',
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
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    elevation: 2,
  },
  infoCardLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  infoCardValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    marginBottom: 16,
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
  estadioCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  estadioText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  historiaCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  historiaText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  atletasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  atletaCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    width: '48%',
    elevation: 2,
    alignItems: 'center',
  },
  atletaFoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
    borderWidth: 3,
    borderColor: '#667eea',
  },
  atletaFotoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  atletaInfo: {
    alignItems: 'center',
    width: '100%',
  },
  atletaNumero: {
    backgroundColor: '#667eea',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  atletaNumeroText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  atletaNome: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  atletaPosicao: {
    fontSize: 12,
    color: '#666',
  },
  jogoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  jogoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  jogoCompeticao: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
  },
  jogoResultadoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  vitoriaBadge: {
    backgroundColor: '#28a745',
  },
  empateBadge: {
    backgroundColor: '#ffc107',
  },
  derrotaBadge: {
    backgroundColor: '#dc3545',
  },
  agendadoBadge: {
    backgroundColor: '#007bff',
  },
  aoVivoBadge: {
    backgroundColor: '#ffc107',
  },
  jogoResultadoText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  jogoPartida: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  jogoTime: {
    flex: 1,
    alignItems: 'center',
  },
  jogoTimeNome: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  jogoTimeDestaque: {
    fontWeight: 'bold',
    color: '#333',
  },
  jogoGols: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#667eea',
  },
  jogoVs: {
    fontSize: 12,
    color: '#999',
    fontWeight: 'bold',
    paddingHorizontal: 16,
  },
  jogoDetalhes: {
    flexDirection: 'row',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  jogoDetalheItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  jogoDetalheText: {
    fontSize: 12,
    color: '#666',
  },
  emptyState: {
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