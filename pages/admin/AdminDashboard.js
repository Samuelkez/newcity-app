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
  const { clubes, placares, calendario } = useData(); // ✅ Adicionado calendario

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
              // Reseta a navegação e vai para Home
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

        {/* Estatísticas */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <FontAwesome5 name="users" size={28} color="#007bff" />
            <Text style={styles.statTitle}>Clubes</Text>
            <Text style={styles.statValue}>{clubes.length}</Text>
          </View>

          <View style={styles.statCard}>
            <FontAwesome5 name="trophy" size={28} color="#28a745" />
            <Text style={styles.statTitle}>Jogos Realizados</Text>
            <Text style={styles.statValue}>{placares.length}</Text>
          </View>
        </View>

        {/* ✅ NOVA ESTATÍSTICA DO CALENDÁRIO */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, styles.calendarStatCard]}>
            <FontAwesome5 name="calendar-alt" size={28} color="#667eea" />
            <Text style={styles.statTitle}>Jogos Agendados</Text>
            <Text style={styles.statValue}>{calendario.length}</Text>
          </View>
        </View>

        {/* Ações rápidas */}
        <Text style={styles.sectionTitle}>Ações Rápidas</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('AdminClubes')}
          >
            <FontAwesome5 name="users" size={22} color="#007bff" />
            <Text style={styles.actionText}>Gerenciar Clubes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('AdminPlacar')}
          >
            <FontAwesome5 name="trophy" size={22} color="#28a745" />
            <Text style={styles.actionText}>Gerenciar Placar</Text>
          </TouchableOpacity>
        </View>

        {/* ✅ NOVO CARD DE AÇÃO DO CALENDÁRIO */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionCard, styles.calendarActionCard]}
            onPress={() => navigation.navigate('AdminCalendario')}
          >
            <FontAwesome5 name="calendar-alt" size={22} color="#667eea" />
            <Text style={styles.actionText}>Gerenciar Calendário</Text>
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: '45%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  // ✅ CARD FULL WIDTH PARA O CALENDÁRIO
  calendarStatCard: {
    width: '100%',
  },
  statTitle: {
    marginTop: 10,
    fontWeight: 'bold',
    color: '#333',
  },
  statValue: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15, // ✅ Espaço entre as ações
  },
  actionCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    width: '45%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  // ✅ CARD FULL WIDTH PARA A AÇÃO DO CALENDÁRIO
  calendarActionCard: {
    width: '100%',
  },
  actionText: {
    marginTop: 5,
    fontWeight: 'bold',
    color: '#333',
  },
});