import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';

export default function Configuracoes({ navigation }) {
  const [todas, setTodas] = useState(true);
  const [placares, setPlacares] = useState(true);
  const [jogos1dia, setJogos1dia] = useState(true);

  console.log('🎨 RENDERIZANDO - todas:', todas, 'placares:', placares);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f5f5' }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <FontAwesome5 name="cog" size={24} color="#667eea" />
            <Text style={styles.headerTitle}>Configurações (TESTE SIMPLES)</Text>
          </View>
        </View>

        {/* Debug Info */}
        <View style={styles.debugCard}>
          <Text style={styles.debugText}>🔍 DEBUG:</Text>
          <Text style={styles.debugText}>Todas: {todas ? 'LIGADO ✅' : 'DESLIGADO ❌'}</Text>
          <Text style={styles.debugText}>Placares: {placares ? 'LIGADO ✅' : 'DESLIGADO ❌'}</Text>
          <Text style={styles.debugText}>Jogos 1 dia: {jogos1dia ? 'LIGADO ✅' : 'DESLIGADO ❌'}</Text>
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
                  name={todas ? "bell" : "bell-slash"} 
                  size={20} 
                  color={todas ? "#28a745" : "#dc3545"} 
                />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>
                  {todas ? "Notificações Ativas" : "Notificações Desativadas"}
                </Text>
                <Text style={styles.settingSubtitle}>
                  {todas 
                    ? "Você está recebendo notificações" 
                    : "Nenhuma notificação será enviada"
                  }
                </Text>
              </View>
            </View>
            <Switch
              value={todas}
              onValueChange={(novoValor) => {
                console.log('🔘 Switch TODAS clicado! Mudando de', todas, 'para', novoValor);
                setTodas(novoValor);
                if (!novoValor) {
                  console.log('🔴 Desligando todos os outros switches');
                  setPlacares(false);
                  setJogos1dia(false);
                }
              }}
              trackColor={{ false: '#dc3545', true: '#28a745' }}
              thumbColor={todas ? '#28a745' : '#dc3545'}
            />
          </View>

          {/* Divisor */}
          <View style={styles.divider} />

          {/* Switch PLACARES */}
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
              value={placares}
              onValueChange={(novoValor) => {
                console.log('🔘 Switch PLACARES clicado! Mudando de', placares, 'para', novoValor);
                setPlacares(novoValor);
                if (novoValor) {
                  console.log('🟢 Ligando "todas" também');
                  setTodas(true);
                }
              }}
              trackColor={{ false: '#ccc', true: '#28a745' }}
              thumbColor={placares ? '#28a745' : '#f4f3f4'}
              disabled={!todas}
            />
          </View>

          {/* Switch JOGOS 1 DIA */}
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
              value={jogos1dia}
              onValueChange={(novoValor) => {
                console.log('🔘 Switch JOGOS 1 DIA clicado! Mudando de', jogos1dia, 'para', novoValor);
                setJogos1dia(novoValor);
                if (novoValor) {
                  console.log('🟢 Ligando "todas" também');
                  setTodas(true);
                }
              }}
              trackColor={{ false: '#ccc', true: '#007bff' }}
              thumbColor={jogos1dia ? '#007bff' : '#f4f3f4'}
              disabled={!todas}
            />
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <FontAwesome5 name="info-circle" size={16} color="#667eea" />
          <Text style={styles.infoText}>
            Esta é uma versão SIMPLIFICADA para teste. Se os switches funcionarem aqui, 
            o problema está na versão complexa com AsyncStorage/Firestore.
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
  debugCard: {
    backgroundColor: '#fff3cd',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  debugText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
    fontWeight: '600',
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