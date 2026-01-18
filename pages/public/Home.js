import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';

export default function Home() {
  const navigation = useNavigation();
  const { user } = useAuth(); // Verifica se está logado
  const { clubes, placares, calendario } = useData(); // ✅ Adicionado calendario

  const handleAdminAccess = () => {
    // Se já estiver logado, vai direto pro Dashboard
    if (user) {
      navigation.navigate('AdminDashboard');
    } else {
      // Se não estiver logado, vai pro Login
      navigation.navigate('AdminLogin');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header com botão de acesso administrativo */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image 
              source={require('../../assets/newcity-logo.png')} 
              style={styles.headerLogo}
              resizeMode="contain"
            />
            <Text style={styles.headerTitle}>NewCity</Text>
          </View>
          <TouchableOpacity
            style={styles.adminButton}
            onPress={handleAdminAccess}
          >
            <FontAwesome5 name="user-shield" size={16} color="#fff" />
            <Text style={styles.adminButtonText}>
              {user ? 'Dashboard' : 'Admin'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Seção de boas-vindas */}
        <View style={styles.welcomeCard}>
          <Image 
            source={require('../../assets/newcity-logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.welcomeTitle}>Bem-vindo ao NewCity</Text>
          <Text style={styles.welcomeSubtitle}>
            Sua fonte completa de informações sobre futebol local
          </Text>

          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={styles.mainButton}
              onPress={() => navigation.navigate('Clubes')}
            >
              <FontAwesome5 name="users" size={16} color="#fff" />
              <Text style={styles.buttonText}>Ver Clubes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.mainButton}
              onPress={() => navigation.navigate('Placar')}
            >
              <FontAwesome5 name="trophy" size={16} color="#fff" />
              <Text style={styles.buttonText}>Ver Placar</Text>
            </TouchableOpacity>
          </View>

          {/* ✅ NOVO BOTÃO DO CALENDÁRIO */}
          <TouchableOpacity
            style={[styles.mainButton, styles.calendarButton]}
            onPress={() => navigation.navigate('Calendario')}
          >
            <FontAwesome5 name="calendar-alt" size={16} color="#fff" />
            <Text style={styles.buttonText}>Ver Calendário</Text>
          </TouchableOpacity>
        </View>

        {/* Estatísticas */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <FontAwesome5 name="users" size={28} color="#007bff" />
            <Text style={styles.statTitle}>Clubes Cadastrados</Text>
            <Text style={styles.statValue}>{clubes.length}</Text>
          </View>

          <View style={styles.statCard}>
            <FontAwesome5 name="trophy" size={28} color="#28a745" />
            <Text style={styles.statTitle}>Jogos Realizados</Text>
            <Text style={styles.statValue}>{placares.length}</Text>
          </View>
        </View>

        {/* ✅ NOVO CARD DE ESTATÍSTICA DO CALENDÁRIO */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, styles.calendarStatCard]}>
            <FontAwesome5 name="calendar-check" size={28} color="#667eea" />
            <Text style={styles.statTitle}>Jogos Agendados</Text>
            <Text style={styles.statValue}>{calendario.length}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f2f4f8',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#667eea',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerLogo: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  adminButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e63946',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 6,
  },
  adminButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  welcomeCard: {
    backgroundColor: '#667eea',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },
  icon: {
    marginBottom: 8,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 15,
    color: '#e0e0e0',
    textAlign: 'center',
    marginBottom: 16,
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 12, // ✅ Espaço para o botão do calendário
  },
  mainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#4c56d0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  // ✅ ESTILO ESPECIAL PARA O BOTÃO DO CALENDÁRIO
  calendarButton: {
    backgroundColor: '#5a67d8',
    width: '100%',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12, // ✅ Espaço entre os cards
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
  },
  // ✅ CARD FULL WIDTH PARA O CALENDÁRIO
  calendarStatCard: {
    flex: 1,
  },
  statTitle: {
    fontSize: 14,
    color: '#555',
    marginTop: 6,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
});