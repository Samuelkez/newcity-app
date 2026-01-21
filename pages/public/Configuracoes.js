import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFERENCIAS_KEY = '@newcity_notificacoes';

export default function Configuracoes({ navigation }) {
  const [preferencias, setPreferencias] = useState({
    todas: true,
    placares: true,
    jogos_1dia: true,
    jogos_1hora: true,
    jogos_aovivo: true,
    atletas: false,
    patrocinadores: false
  });

  // Carregar preferências ao iniciar
  useEffect(() => {
    carregarPreferencias();
  }, []);

  const carregarPreferencias = async () => {
    try {
      const dados = await AsyncStorage.getItem(PREFERENCIAS_KEY);
      if (dados) {
        const prefsCarregadas = JSON.parse(dados);
        console.log('📂 Carregadas do AsyncStorage:', prefsCarregadas);
        setPreferencias(prefsCarregadas);
      } else {
        console.log('📂 Nenhuma preferência salva');
      }
    } catch (error) {
      console.error('❌ Erro ao carregar:', error);
    }
  };

  const salvarPreferencias = async (novasPreferencias) => {
    try {
      console.log('💾 Salvando:', novasPreferencias);
      
      // Atualizar estado
      setPreferencias(novasPreferencias);
      
      // Salvar no AsyncStorage
      await AsyncStorage.setItem(PREFERENCIAS_KEY, JSON.stringify(novasPreferencias));
      console.log('✅ Salvo com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao salvar:', error);
    }
  };

  const handleToggle = (chave) => {
    console.log('🔘 Clicou em:', chave, '| Valor atual:', preferencias[chave]);
    
    const novasPreferencias = {
      ...preferencias,
      [chave]: !preferencias[chave]
    };

    // Se desligar "todas", desliga tudo
    if (chave === 'todas' && !novasPreferencias.todas) {
      console.log('🔴 Desligando todas as notificações');
      novasPreferencias.placares = false;
      novasPreferencias.jogos_1dia = false;
      novasPreferencias.jogos_1hora = false;
      novasPreferencias.jogos_aovivo = false;
      novasPreferencias.atletas = false;
      novasPreferencias.patrocinadores = false;
    }

    // Se ligar "todas", liga as principais (placares, jogos)
    if (chave === 'todas' && novasPreferencias.todas) {
      console.log('🟢 Ligando todas as notificações principais');
      novasPreferencias.placares = true;
      novasPreferencias.jogos_1dia = true;
      novasPreferencias.jogos_1hora = true;
      novasPreferencias.jogos_aovivo = true;
      // atletas e patrocinadores ficam como estão
    }

    // Se ligar qualquer notificação individual, liga "todas" também
    if (chave !== 'todas' && novasPreferencias[chave]) {
      console.log('🟢 Ligando "todas" porque ligou uma individual');
      novasPreferencias.todas = true;
    }

    // Se todas individuais OFF e clicou em uma individual (não no "todas"), desliga "todas"
    if (
      chave !== 'todas' &&  // ⬅️ SÓ APLICA SE NÃO FOR A CHAVE "TODAS"
      !novasPreferencias.placares &&
      !novasPreferencias.jogos_1dia &&
      !novasPreferencias.jogos_1hora &&
      !novasPreferencias.jogos_aovivo &&
      !novasPreferencias.atletas &&
      !novasPreferencias.patrocinadores
    ) {
      console.log('🔴 Todas individuais OFF, desligando "todas"');
      novasPreferencias.todas = false;
    }

    console.log('✅ Novo valor:', novasPreferencias);
    salvarPreferencias(novasPreferencias);
  };

  const limparCache = async () => {
    await AsyncStorage.removeItem(PREFERENCIAS_KEY);
    console.log('🗑️ Cache limpo!');
    Alert.alert('Cache limpo!', 'Feche e abra o app novamente');
  };

  console.log('🎨 RENDER - Estado:', preferencias);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f5f5' }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <FontAwesome5 name="cog" size={24} color="#667eea" />
            <Text style={styles.headerTitle}>Configurações (TESTE 1 - AsyncStorage)</Text>
          </View>
        </View>

        {/* Debug Card */}
        <View style={styles.debugCard}>
          <Text style={styles.debugTitle}>🔍 DEBUG:</Text>
          <Text style={styles.debugText}>Todas: {preferencias.todas ? '✅ LIGADO' : '❌ DESLIGADO'}</Text>
          <Text style={styles.debugText}>Placares: {preferencias.placares ? '✅ LIGADO' : '❌ DESLIGADO'}</Text>
          <Text style={styles.debugText}>Jogos 1 dia: {preferencias.jogos_1dia ? '✅ LIGADO' : '❌ DESLIGADO'}</Text>
          
          <TouchableOpacity style={styles.clearButton} onPress={limparCache}>
            <Text style={styles.clearButtonText}>🗑️ LIMPAR CACHE</Text>
          </TouchableOpacity>
        </View>

        {/* Seção de Notificações */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <FontAwesome5 name="bell" size={18} color="#667eea" />
            <Text style={styles.sectionTitle}>Notificações</Text>
          </View>

          {/* Switch TODAS */}
          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={styles.settingIcon}>
                <FontAwesome5 
                  name={preferencias.todas ? "bell" : "bell-slash"} 
                  size={20} 
                  color={preferencias.todas ? "#28a745" : "#999"} 
                />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Todas as Notificações</Text>
                <Text style={styles.settingSubtitle}>
                  {preferencias.todas ? 'Ativas' : 'Desativadas'}
                </Text>
              </View>
            </View>
            <Switch
              value={preferencias.todas}
              onValueChange={() => handleToggle('todas')}
              trackColor={{ false: '#ccc', true: '#28a745' }}
              thumbColor={preferencias.todas ? '#28a745' : '#999'}
            />
          </View>

          <View style={styles.divider} />

          {/* Placares */}
          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: '#e8f5e9' }]}>
                <FontAwesome5 name="trophy" size={20} color="#28a745" />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Resultados de Jogos</Text>
                <Text style={styles.settingSubtitle}>Receber quando sair resultado</Text>
              </View>
            </View>
            <Switch
              value={preferencias.placares}
              onValueChange={() => handleToggle('placares')}
              trackColor={{ false: '#ccc', true: '#28a745' }}
              thumbColor={preferencias.placares ? '#28a745' : '#999'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Jogos 1 dia */}
          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: '#e3f2fd' }]}>
                <FontAwesome5 name="calendar-day" size={20} color="#007bff" />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>1 Dia Antes do Jogo</Text>
                <Text style={styles.settingSubtitle}>Lembrete 24h antes</Text>
              </View>
            </View>
            <Switch
              value={preferencias.jogos_1dia}
              onValueChange={() => handleToggle('jogos_1dia')}
              trackColor={{ false: '#ccc', true: '#007bff' }}
              thumbColor={preferencias.jogos_1dia ? '#007bff' : '#999'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Jogos 1 hora */}
          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: '#fff3e0' }]}>
                <FontAwesome5 name="clock" size={20} color="#ff9800" />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>1 Hora Antes do Jogo</Text>
                <Text style={styles.settingSubtitle}>Lembrete de última hora</Text>
              </View>
            </View>
            <Switch
              value={preferencias.jogos_1hora}
              onValueChange={() => handleToggle('jogos_1hora')}
              trackColor={{ false: '#ccc', true: '#ff9800' }}
              thumbColor={preferencias.jogos_1hora ? '#ff9800' : '#999'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Jogos ao vivo */}
          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: '#ffebee' }]}>
                <FontAwesome5 name="circle" size={10} color="#dc3545" />
                <Text style={styles.liveText}>AO VIVO</Text>
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Quando o Jogo Começar</Text>
                <Text style={styles.settingSubtitle}>Aviso no horário do jogo</Text>
              </View>
            </View>
            <Switch
              value={preferencias.jogos_aovivo}
              onValueChange={() => handleToggle('jogos_aovivo')}
              trackColor={{ false: '#ccc', true: '#dc3545' }}
              thumbColor={preferencias.jogos_aovivo ? '#dc3545' : '#999'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Atletas */}
          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: '#f3e5f5' }]}>
                <FontAwesome5 name="user-plus" size={20} color="#9c27b0" />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Novos Atletas</Text>
                <Text style={styles.settingSubtitle}>Receber sobre novos reforços</Text>
              </View>
            </View>
            <Switch
              value={preferencias.atletas}
              onValueChange={() => handleToggle('atletas')}
              trackColor={{ false: '#ccc', true: '#9c27b0' }}
              thumbColor={preferencias.atletas ? '#9c27b0' : '#999'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Patrocinadores */}
          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: '#fff3e0' }]}>
                <FontAwesome5 name="handshake" size={20} color="#ff9800" />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Novos Patrocinadores</Text>
                <Text style={styles.settingSubtitle}>Receber sobre novos apoiadores</Text>
              </View>
            </View>
            <Switch
              value={preferencias.patrocinadores}
              onValueChange={() => handleToggle('patrocinadores')}
              trackColor={{ false: '#ccc', true: '#ff9800' }}
              thumbColor={preferencias.patrocinadores ? '#ff9800' : '#999'}
              disabled={!preferencias.todas}
            />
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <FontAwesome5 name="info-circle" size={16} color="#667eea" />
          <Text style={styles.infoText}>
            TESTE 1: AsyncStorage adicionado. Se funcionar, vamos adicionar Firestore.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  debugCard: {
    backgroundColor: '#fff3cd',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  debugTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  debugText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  clearButton: {
    backgroundColor: '#dc3545',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  clearButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  section: {
    marginHorizontal: 16,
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
  settingCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    elevation: 1,
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexDirection: 'row',
    gap: 4,
  },
  liveText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#dc3545',
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 8,
  },
  infoCard: {
    backgroundColor: '#e3f2fd',
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#007bff',
    flex: 1,
  },
});