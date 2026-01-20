import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  Alert
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';

export default function AdminDashboard({ navigation }) {
  const { logout } = useAuth();
  const { clubes, placares, calendario, patrocinadores } = useData();

  const handleLogout = async () => {
    Alert.alert(
      'Confirmar Logout',
      'Deseja realmente sair?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Sair',
          onPress: async () => {
            try {
              await logout();
              Alert.alert('Sucesso', 'Você foi desconectado!');
              navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              });
            } catch (error) {
              console.error('Erro ao fazer logout:', error);
              Alert.alert('Erro', 'Erro ao desconectar. Tente novamente.');
            }
          },
          style: 'destructive'
        }
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Dashboard Admin</Text>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <FontAwesome5 name="sign-out-alt" size={14} color="#fff" />
            <Text style={styles.logoutText}>Sair</Text>
          </TouchableOpacity>
        </View>

        {/* ✅ ESTATÍSTICAS - CLARAMENTE NÃO-CLICÁVEIS */}
        <View style={styles.statsSection}>
          <Text style={styles.statsSectionTitle}>📊 Visão Geral</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: '#e3f2fd' }]}>
                <FontAwesome5 name="users" size={26} color="#007bff" />
              </View>
              <Text style={styles.statNumber}>{clubes.length}</Text>
              <Text style={styles.statLabel}>Clubes</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: '#e8f5e9' }]}>
                <FontAwesome5 name="trophy" size={26} color="#28a745" />
              </View>
              <Text style={styles.statNumber}>{placares.length}</Text>
              <Text style={styles.statLabel}>Jogos Realizados</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: '#ede7f6' }]}>
                <FontAwesome5 name="calendar-alt" size={26} color="#667eea" />
              </View>
              <Text style={styles.statNumber}>{calendario.length}</Text>
              <Text style={styles.statLabel}>Jogos Agendados</Text>
            </View>
          </View>
        </View>

        {/* ✅ AÇÕES RÁPIDAS - BOTÕES ÓBVIOS */}
        <View style={styles.actionsSection}>
          <Text style={styles.actionsSectionTitle}>⚡ Ações Rápidas</Text>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminClubes')}
            activeOpacity={0.7}
          >
            <View style={styles.actionButtonContent}>
              <View style={[styles.actionIconContainer, { backgroundColor: '#e3f2fd' }]}>
                <FontAwesome5 name="users" size={22} color="#007bff" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={styles.actionTitle}>Gerenciar Clubes</Text>
                <Text style={styles.actionSubtitle}>Adicionar, editar e remover clubes</Text>
              </View>
            </View>
            <FontAwesome5 name="chevron-right" size={18} color="#007bff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminPlacar')}
            activeOpacity={0.7}
          >
            <View style={styles.actionButtonContent}>
              <View style={[styles.actionIconContainer, { backgroundColor: '#e8f5e9' }]}>
                <FontAwesome5 name="trophy" size={22} color="#28a745" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={styles.actionTitle}>Gerenciar Placar</Text>
                <Text style={styles.actionSubtitle}>Registrar resultados de jogos</Text>
              </View>
            </View>
            <FontAwesome5 name="chevron-right" size={18} color="#28a745" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminCalendario')}
            activeOpacity={0.7}
          >
            <View style={styles.actionButtonContent}>
              <View style={[styles.actionIconContainer, { backgroundColor: '#ede7f6' }]}>
                <FontAwesome5 name="calendar-alt" size={22} color="#667eea" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={styles.actionTitle}>Gerenciar Calendário</Text>
                <Text style={styles.actionSubtitle}>Agendar próximos jogos</Text>
              </View>
            </View>
            <FontAwesome5 name="chevron-right" size={18} color="#667eea" />
          </TouchableOpacity>

          {/* ✅ NOVO BOTÃO DE PATROCINADORES */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminPatrocinadores')}
            activeOpacity={0.7}
          >
            <View style={styles.actionButtonContent}>
              <View style={[styles.actionIconContainer, { backgroundColor: '#fff3e0' }]}>
                <FontAwesome5 name="handshake" size={22} color="#ff9800" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={styles.actionTitle}>Gerenciar Patrocinadores</Text>
                <Text style={styles.actionSubtitle}>Adicionar apoiadores do time</Text>
              </View>
            </View>
            <FontAwesome5 name="chevron-right" size={18} color="#ff9800" />
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f6fa',
  },
  header: {
    backgroundColor: '#6278f7',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc3545',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  logoutText: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: 'bold',
  },
  // ✅ SEÇÃO DE ESTATÍSTICAS - CLARAMENTE INFORMATIVA
  statsSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  statsSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    gap: 10,
  },
  statIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    maxWidth: 90,
  },
  // ✅ SEÇÃO DE AÇÕES - BOTÕES ÓBVIOS
  actionsSection: {
    gap: 12,
  },
  actionsSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  actionIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextContainer: {
    flex: 1,
    gap: 3,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#666',
  },
});