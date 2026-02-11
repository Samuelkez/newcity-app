import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useData } from '../../contexts/DataContext';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import OfflineBanner from '../../components/OfflineBanner'; // ✅ IMPORT DO BANNER

const Placar = () => {
  const navigation = useNavigation();
  const { placares } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');

  const filteredPlacares = placares.filter(placar => {
    const matchesSearch = 
      placar.timeCasa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      placar.timeVisitante.toLowerCase().includes(searchTerm.toLowerCase()) ||
      placar.competicao.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'todos' || placar.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleJogoPress = (jogo) => {
    navigation.navigate('JogoDetalhes', { jogo });
  };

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
      case 'em_andamento': return 'Em Andamento';
      case 'agendado': return 'Agendado';
      default: return 'Desconhecido';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <OfflineBanner /> {/* ✅ BANNER OFFLINE */}
      
      {/* Search and Filter */}
      <View style={styles.searchContainer}>
        <FontAwesome5 name="search" size={16} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por times ou competição..."
          placeholderTextColor="#999"
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      </View>

      {/* Status Filter */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.filterButton, statusFilter === 'todos' && styles.filterButtonActive]}
            onPress={() => setStatusFilter('todos')}
          >
            <Text style={[styles.filterText, statusFilter === 'todos' && styles.filterTextActive]}>
              Todos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, statusFilter === 'finalizado' && styles.filterButtonActive]}
            onPress={() => setStatusFilter('finalizado')}
          >
            <Text style={[styles.filterText, statusFilter === 'finalizado' && styles.filterTextActive]}>
              Finalizados
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, statusFilter === 'em_andamento' && styles.filterButtonActive]}
            onPress={() => setStatusFilter('em_andamento')}
          >
            <Text style={[styles.filterText, statusFilter === 'em_andamento' && styles.filterTextActive]}>
              Em Andamento
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, statusFilter === 'agendado' && styles.filterButtonActive]}
            onPress={() => setStatusFilter('agendado')}
          >
            <Text style={[styles.filterText, statusFilter === 'agendado' && styles.filterTextActive]}>
              Agendados
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Placares List */}
      <View style={styles.placaresContainer}>
        {filteredPlacares.length > 0 ? (
          filteredPlacares.map((placar) => (
            <TouchableOpacity
              key={placar.id}
              style={styles.placarCard}
              onPress={() => handleJogoPress(placar)}
              activeOpacity={0.7}
            >
              <View style={styles.placarHeader}>
                <Text style={styles.competicao}>{placar.competicao || 'Competição'}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(placar.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(placar.status)}</Text>
                </View>
              </View>

              <View style={styles.teamsContainer}>
                <View style={styles.team}>
                  <Text style={styles.teamName}>{placar.timeCasa}</Text>
                  <Text style={styles.score}>{placar.golsCasa || '0'}</Text>
                </View>
                
                <View style={styles.vsContainer}>
                  <Text style={styles.vs}>VS</Text>
                </View>
                
                <View style={styles.team}>
                  <Text style={styles.teamName}>{placar.timeVisitante}</Text>
                  <Text style={styles.score}>{placar.golsVisitante || '0'}</Text>
                </View>
              </View>

              <View style={styles.placarDetails}>
                <View style={styles.detailRow}>
                  <FontAwesome5 name="calendar-alt" size={12} color="#666" />
                  <Text style={styles.detailText}>
                    {placar.data || 'Data não informada'}
                  </Text>
                </View>
                {placar.horario && (
                  <View style={styles.detailRow}>
                    <FontAwesome5 name="clock" size={12} color="#666" />
                    <Text style={styles.detailText}>{placar.horario}</Text>
                  </View>
                )}
                {placar.local && (
                  <View style={styles.detailRow}>
                    <FontAwesome5 name="map-marker-alt" size={12} color="#666" />
                    <Text style={styles.detailText}>{placar.local}</Text>
                  </View>
                )}
              </View>

              <View style={styles.moreInfoIndicator}>
                <Text style={styles.moreInfoText}>Toque para ver detalhes</Text>
                <FontAwesome5 name="chevron-right" size={14} color="#999" />
              </View>

              {placar.detalhes && (
                <View style={styles.detalhesContainer}>
                  <Text style={styles.detalhesText} numberOfLines={2}>{placar.detalhes}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <FontAwesome5 name="trophy" size={48} color="#ccc" />
            <Text style={styles.emptyText}>
              {searchTerm || statusFilter !== 'todos' ? 'Nenhum placar encontrado' : 'Nenhum placar disponível'}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  filterButtonActive: {
    backgroundColor: '#667eea',
  },
  filterText: {
    color: '#666',
    fontSize: 14,
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  placaresContainer: {
    padding: 16,
  },
  placarCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  placarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  competicao: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  teamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  team: {
    flex: 1,
    alignItems: 'center',
  },
  teamName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  score: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#667eea',
  },
  vsContainer: {
    paddingHorizontal: 16,
  },
  vs: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
  },
  placarDetails: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    gap: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
  },
  moreInfoIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  moreInfoText: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
  },
  detalhesContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  detalhesText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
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
    textAlign: 'center',
  },
});

export default Placar;