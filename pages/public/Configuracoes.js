import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { useData } from '../../contexts/DataContext';

const PREFERENCIAS_KEY = '@newcity_notificacoes';
const TOKEN_KEY = '@newcity_push_token';

export default function Configuracoes({ navigation }) {
  const { saveNotificationToken, updateNotificationPreferences } = useData();
  const [preferencias, setPreferencias] = useState({
    placares: true,
    jogos_1dia: true,
    jogos_1hora: true,
    jogos_aovivo: true,
    atletas: false,
    patrocinadores: false,
    todas: true
  });

  const [permissaoNotificacao, setPermissaoNotificacao] = useState(false);
  const [pushToken, setPushToken] = useState(null);

  useEffect(() => {
    carregarPreferencias();
    verificarPermissao();
    registrarToken();
  }, []);

  const registrarToken = async () => {
    try {
      // Verificar se é dispositivo físico
      if (!Device.isDevice) {
        console.log('Push notifications não funcionam no emulador');
        return;
      }

      // Pedir permissão
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Permissão de notificação negada');
        return;
      }

      // Obter token
      const tokenData = await Notifications.getExpoPushTokenAsync();
      const token = tokenData.data;
      
      console.log('✅ Push Token obtido:', token);
      setPushToken(token);

      // Salvar token localmente
      await AsyncStorage.setItem(TOKEN_KEY, token);

      // Carregar preferências e salvar no Firestore
      const prefsString = await AsyncStorage.getItem(PREFERENCIAS_KEY);
      const prefs = prefsString ? JSON.parse(prefsString) : preferencias;
      
      await saveNotificationToken(token, prefs);

    } catch (error) {
      console.error('Erro ao registrar token:', error);
    }
  };

  const verificarPermissao = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setPermissaoNotificacao(status === 'granted');
  };

  const solicitarPermissao = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status === 'granted') {
      setPermissaoNotificacao(true);
      Alert.alert('Sucesso', 'Permissão concedida! Você receberá notificações.');
      // Registrar token após conceder permissão
      registrarToken();
    } else {
      Alert.alert('Aviso', 'Sem permissão, você não receberá notificações.');
    }
  };

  const carregarPreferencias = async () => {
    try {
      const dados = await AsyncStorage.getItem(PREFERENCIAS_KEY);
      if (dados) {
        const prefsCarregadas = JSON.parse(dados);
        console.log('📂 Preferências carregadas do AsyncStorage:', prefsCarregadas);
        setPreferencias({...prefsCarregadas});  // Spread operator para forçar re-render
      } else {
        console.log('📂 Nenhuma preferência salva, usando padrão');
      }
    } catch (error) {
      console.error('Erro ao carregar preferências:', error);
    }
  };

  const salvarPreferencias = async (novasPreferencias) => {
    try {
      console.log('💾 Salvando preferências:', novasPreferencias);
      
      // ✅ ATUALIZAR ESTADO PRIMEIRO (força re-render com spread operator)
      setPreferencias({...novasPreferencias});
      console.log('✅ Estado atualizado!');
      
      // Salvar localmente depois
      await AsyncStorage.setItem(PREFERENCIAS_KEY, JSON.stringify(novasPreferencias));
      console.log('✅ Preferências salvas no AsyncStorage!');

      // ✅ Sincronizar com Firestore
      if (pushToken) {
        await updateNotificationPreferences(pushToken, novasPreferencias);
        console.log('✅ Preferências sincronizadas com Firestore!');
      } else {
        console.log('⚠️ Push token não encontrado, não foi possível sincronizar com Firestore');
      }
    } catch (error) {
      console.error('❌ Erro ao salvar preferências:', error);
    }
  };

  const handleToggle = (chave) => {
    console.log('\n🔵 ========== TOGGLE INICIADO ==========');
    console.log('🔑 Chave clicada:', chave);
    console.log('📊 Estado ANTES:', JSON.stringify(preferencias, null, 2));
    
    const novasPreferencias = {
      ...preferencias,
      [chave]: !preferencias[chave]
    };

    console.log('📊 Estado INTERMEDIÁRIO:', JSON.stringify(novasPreferencias, null, 2));

    // Se desligar "todas", desliga tudo
    if (chave === 'todas' && !novasPreferencias.todas) {
      console.log('🔴 Desligando TODAS as notificações');
      novasPreferencias.placares = false;
      novasPreferencias.jogos_1dia = false;
      novasPreferencias.jogos_1hora = false;
      novasPreferencias.jogos_aovivo = false;
      novasPreferencias.atletas = false;
      novasPreferencias.patrocinadores = false;
    }

    // Se ligar qualquer uma, liga "todas"
    if (chave !== 'todas' && novasPreferencias[chave]) {
      console.log('🟢 Ligando notificação individual, ativando "todas"');
      novasPreferencias.todas = true;
    }

    // Se todas individuais estiverem OFF, desliga "todas"
    if (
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

    console.log('📊 Estado FINAL:', JSON.stringify(novasPreferencias, null, 2));
    console.log('🟢 ========== TOGGLE FINALIZADO ==========\n');
    
    salvarPreferencias(novasPreferencias);
  };

  console.log('🎨 RENDERIZANDO TELA - Estado atual:', JSON.stringify(preferencias, null, 2));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f5f5' }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <FontAwesome5 name="cog" size={24} color="#667eea" />
            <Text style={styles.headerTitle}>Configurações</Text>
          </View>
        </View>

        {/* Permissão de Notificação */}
        {!permissaoNotificacao && (
          <TouchableOpacity style={styles.permissionCard} onPress={solicitarPermissao}>
            <View style={styles.permissionIcon}>
              <FontAwesome5 name="bell-slash" size={24} color="#dc3545" />
            </View>
            <View style={styles.permissionContent}>
              <Text style={styles.permissionTitle}>Notificações Desativadas</Text>
              <Text style={styles.permissionText}>
                Toque aqui para ativar e receber atualizações do NewCity
              </Text>
            </View>
            <FontAwesome5 name="chevron-right" size={16} color="#999" />
          </TouchableOpacity>
        )}

        {permissaoNotificacao && (
          <View style={styles.permissionCardSuccess}>
            <FontAwesome5 name="check-circle" size={20} color="#28a745" />
            <Text style={styles.permissionSuccessText}>Notificações ativadas ✅</Text>
          </View>
        )}

        {/* Seção de Notificações */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <FontAwesome5 name="bell" size={18} color="#667eea" />
            <Text style={styles.sectionTitle}>Notificações</Text>
          </View>

          {/* Ativar/Desativar Todas - CORRIGIDO ✅ */}
          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={styles.settingIcon}>
                <FontAwesome5 
                  name={preferencias.todas ? "bell" : "bell-slash"} 
                  size={20} 
                  color={preferencias.todas ? "#28a745" : "#dc3545"} 
                />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>
                  {preferencias.todas ? "Notificações Ativas" : "Notificações Desativadas"}
                </Text>
                <Text style={styles.settingSubtitle}>
                  {preferencias.todas 
                    ? "Você está recebendo notificações" 
                    : "Nenhuma notificação será enviada"
                  }
                </Text>
              </View>
            </View>
            <Switch
              value={preferencias.todas}
              onValueChange={() => {
                console.log('🔘 Switch "todas" clicado! Valor atual:', preferencias.todas);
                handleToggle('todas');
              }}
              trackColor={{ false: '#dc3545', true: '#28a745' }}
              thumbColor={preferencias.todas ? '#28a745' : '#dc3545'}
            />
          </View>

          {/* Divisor */}
          <View style={styles.divider} />

          {/* Resultados de Jogos */}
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
              thumbColor={preferencias.placares ? '#28a745' : '#f4f3f4'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Jogos - 1 dia antes */}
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
              thumbColor={preferencias.jogos_1dia ? '#007bff' : '#f4f3f4'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Jogos - 1 hora antes */}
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
              thumbColor={preferencias.jogos_1hora ? '#ff9800' : '#f4f3f4'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Jogos - Ao vivo */}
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
              thumbColor={preferencias.jogos_aovivo ? '#dc3545' : '#f4f3f4'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Novos Atletas */}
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
              thumbColor={preferencias.atletas ? '#9c27b0' : '#f4f3f4'}
              disabled={!preferencias.todas}
            />
          </View>

          {/* Novos Patrocinadores */}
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
              thumbColor={preferencias.patrocinadores ? '#ff9800' : '#f4f3f4'}
              disabled={!preferencias.todas}
            />
          </View>
        </View>

        {/* Seção Sobre */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <FontAwesome5 name="info-circle" size={18} color="#667eea" />
            <Text style={styles.sectionTitle}>Sobre o App</Text>
          </View>

          <View style={styles.aboutCard}>
            <Text style={styles.aboutTitle}>NewCity App</Text>
            <Text style={styles.aboutVersion}>Versão 1.0.0</Text>
            <Text style={styles.aboutDeveloper}>👨‍💻 Desenvolvido por Samuel</Text>
            <Text style={styles.aboutDescription}>
              Aplicativo oficial do NewCity F.C. para acompanhar resultados, 
              calendário de jogos e novidades do time.
            </Text>
          </View>
        </View>

        {/* Info de Notificações */}
        <View style={styles.infoCard}>
          <FontAwesome5 name="info-circle" size={16} color="#667eea" />
          <Text style={styles.infoText}>
            As notificações são enviadas automaticamente quando há novidades no clube.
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  permissionCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  permissionIcon: {
    marginRight: 12,
  },
  permissionContent: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  permissionText: {
    fontSize: 13,
    color: '#666',
  },
  permissionCardSuccess: {
    backgroundColor: '#e8f5e9',
    margin: 16,
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  permissionSuccessText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#28a745',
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
  aboutCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    elevation: 1,
    alignItems: 'center',
  },
  aboutTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  aboutVersion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  aboutDeveloper: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
    marginBottom: 12,
  },
  aboutDescription: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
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