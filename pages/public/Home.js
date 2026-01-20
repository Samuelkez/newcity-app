import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';

export default function Home() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { clubes, placares, calendario, patrocinadores } = useData();

  const handleAdminAccess = () => {
    if (user) {
      navigation.navigate('AdminDashboard');
    } else {
      navigation.navigate('AdminLogin');
    }
  };

  // ✅ FUNÇÃO PARA ABRIR LINKS DOS PATROCINADORES
  const handleOpenLink = (link) => {
    if (link) {
      const url = link.startsWith('http') ? link : `https://${link}`;
      Linking.openURL(url).catch(() => {
        console.log('Erro ao abrir link');
      });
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
          <View style={styles.headerRight}>
            {/* ✅ BOTÃO DE CONFIGURAÇÕES */}
            <TouchableOpacity
              style={styles.configButton}
              onPress={() => navigation.navigate('Configuracoes')}
            >
              <FontAwesome5 name="cog" size={18} color="#fff" />
            </TouchableOpacity>
            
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

          {/* ✅ BOTÕES DE NAVEGAÇÃO - BEM DESTACADOS */}
          <View style={styles.navigationSection}>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.navigate('Clubes')}
              activeOpacity={0.7}
            >
              <View style={styles.navButtonContent}>
                <FontAwesome5 name="users" size={20} color="#4c56d0" />
                <View style={styles.navButtonTextContainer}>
                  <Text style={styles.navButtonTitle}>Ver Clubes</Text>
                  <Text style={styles.navButtonSubtitle}>Conheça os times</Text>
                </View>
              </View>
              <FontAwesome5 name="chevron-right" size={18} color="#4c56d0" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.navigate('Placar')}
              activeOpacity={0.7}
            >
              <View style={styles.navButtonContent}>
                <FontAwesome5 name="trophy" size={20} color="#28a745" />
                <View style={styles.navButtonTextContainer}>
                  <Text style={styles.navButtonTitle}>Ver Placar</Text>
                  <Text style={styles.navButtonSubtitle}>Resultados dos jogos</Text>
                </View>
              </View>
              <FontAwesome5 name="chevron-right" size={18} color="#28a745" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.navigate('Calendario')}
              activeOpacity={0.7}
            >
              <View style={styles.navButtonContent}>
                <FontAwesome5 name="calendar-alt" size={20} color="#667eea" />
                <View style={styles.navButtonTextContainer}>
                  <Text style={styles.navButtonTitle}>Ver Calendário</Text>
                  <Text style={styles.navButtonSubtitle}>Próximos jogos</Text>
                </View>
              </View>
              <FontAwesome5 name="chevron-right" size={18} color="#667eea" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ✅ ESTATÍSTICAS - CLARAMENTE NÃO-CLICÁVEIS */}
        <View style={styles.statsSection}>
          <Text style={styles.statsSectionTitle}>📊 Estatísticas</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <FontAwesome5 name="users" size={24} color="#007bff" />
              </View>
              <Text style={styles.statNumber}>{clubes.length}</Text>
              <Text style={styles.statLabel}>Clubes Cadastrados</Text>
            </View>

            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <FontAwesome5 name="trophy" size={24} color="#28a745" />
              </View>
              <Text style={styles.statNumber}>{placares.length}</Text>
              <Text style={styles.statLabel}>Jogos Realizados</Text>
            </View>

            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <FontAwesome5 name="calendar-check" size={24} color="#667eea" />
              </View>
              <Text style={styles.statNumber}>{calendario.length}</Text>
              <Text style={styles.statLabel}>Jogos Agendados</Text>
            </View>
          </View>
        </View>

        {/* ✅ SEÇÃO DE PATROCINADORES */}
        {patrocinadores.length > 0 && (
          <View style={styles.patrocinadoresSection}>
            <Text style={styles.patrocinadoresSectionTitle}>🤝 Nossos Patrocinadores</Text>
            
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.patrocinadoresScroll}
            >
              {patrocinadores.map((patrocinador) => (
                <TouchableOpacity
                  key={patrocinador.id}
                  style={styles.patrocinadorCard}
                  onPress={() => handleOpenLink(patrocinador.link)}
                  activeOpacity={0.7}
                  disabled={!patrocinador.link}
                >
                  {patrocinador.logo ? (
                    <Image 
                      source={{ uri: patrocinador.logo }} 
                      style={styles.patrocinadorLogo}
                      resizeMode="contain"
                    />
                  ) : (
                    <View style={styles.patrocinadorLogoPlaceholder}>
                      <FontAwesome5 name="handshake" size={24} color="#ccc" />
                    </View>
                  )}
                  <Text style={styles.patrocinadorNome} numberOfLines={2}>
                    {patrocinador.nome}
                  </Text>
                  {patrocinador.link && (
                    <View style={styles.patrocinadorLinkBadge}>
                      <FontAwesome5 name="external-link-alt" size={10} color="#667eea" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  configButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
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
    marginBottom: 20,
  },
  // ✅ SEÇÃO DE NAVEGAÇÃO - BOTÕES ÓBVIOS
  navigationSection: {
    width: '100%',
    gap: 12,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  navButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  navButtonTextContainer: {
    gap: 2,
  },
  navButtonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  navButtonSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  // ✅ SEÇÃO DE ESTATÍSTICAS - CLARAMENTE INFORMATIVA
  statsSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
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
    marginBottom: 16,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    gap: 8,
  },
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    maxWidth: 80,
  },
  // ✅ SEÇÃO DE PATROCINADORES
  patrocinadoresSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  patrocinadoresSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  patrocinadoresScroll: {
    gap: 16,
    paddingHorizontal: 4,
  },
  patrocinadorCard: {
    width: 120,
    height: 140,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    position: 'relative',
  },
  patrocinadorLogo: {
    width: 80,
    height: 80,
    marginBottom: 8,
    borderRadius: 8,
  },
  patrocinadorLogoPlaceholder: {
    width: 80,
    height: 80,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#e9ecef',
    alignItems: 'center',
    justifyContent: 'center',
  },
  patrocinadorNome: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  patrocinadorLinkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});