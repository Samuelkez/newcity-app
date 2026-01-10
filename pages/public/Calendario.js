import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useData } from '../../contexts/DataContext';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';

const Calendario = () => {
  const { calendario } = useData();
  const navigation = useNavigation();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [monthFilter, setMonthFilter] = useState('todos');

  const filteredCalendario = calendario.filter(jogo => {
    const matchesSearch = 
      jogo.timeCasa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      jogo.timeVisitante.toLowerCase().includes(searchTerm.toLowerCase()) ||
      jogo.competicao.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'todos' || jogo.status === statusFilter;
    
    const jogoDate = new Date(jogo.data);
    const matchesMonth = monthFilter === 'todos' || 
      jogoDate.getMonth() === parseInt(monthFilter);

    return matchesSearch && matchesStatus && matchesMonth;
  });

  // Agrupar jogos por data
  const groupedJogos = filteredCalendario.reduce((groups, jogo) => {
    const date = new Date(jogo.data).toLocaleDateString('pt-BR');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(jogo);
    return groups;
  }, {});

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmado': return '#28a745';
      case 'pendente': return '#ffc107';
      case 'cancelado': return '#dc3545';
      case 'adiado': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmado': return 'Confirmado';
      case 'pendente': return 'Pendente';
      case 'cancelado': return 'Cancelado';
      case 'adiado': return 'Adiado';
      default: return 'Desconhecido';
    }
  };

  const months = [
    { value: 'todos', label: 'Todos os Meses' },
    { value: '0', label: 'Janeiro' },
    { value: '1', label: 'Fevereiro' },
    { value: '2', label: 'Março' },
    { value: '3', label: 'Abril' },
    { value: '4', label: 'Maio' },
    { value: '5', label: 'Junho' },
    { value: '6', label: 'Julho' },
    { value: '7', label: 'Agosto' },
    { value: '8', label: 'Setembro' },
    { value: '9', label: 'Outubro' },
    { value: '10', label: 'Novembro' },
    { value: '11', label: 'Dezembro' },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <FontAwesome5 name="search" size={16} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por times ou competição..."
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        {/* Status Filter */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Status:</Text>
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
              style={[styles.filterButton, statusFilter === 'confirmado' && styles.filterButtonActive]}
              onPress={() => setStatusFilter('confirmado')}
            >
              <Text style={[styles.filterText, statusFilter === 'confirmado' && styles.filterTextActive]}>
                Confirmados
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, statusFilter === 'pendente' && styles.filterButtonActive]}
              onPress={() => setStatusFilter('pendente')}
            >
              <Text style={[styles.filterText, statusFilter === 'pendente' && styles.filterTextActive]}>
                Pendentes
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, statusFilter === 'cancelado' && styles.filterButtonActive]}
              onPress={() => setStatusFilter('cancelado')}
            >
              <Text style={[styles.filterText, statusFilter === 'cancelado' && styles.filterTextActive]}>
                Cancelados
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Month Filter */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Mês:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {months.map((month) => (
              <TouchableOpacity
                key={month.value}
                style={[styles.filterButton, monthFilter === month.value && styles.filterButtonActive]}
                onPress={() => setMonthFilter(month.value)}
              >
                <Text style={[styles.filterText, monthFilter === month.value && styles.filterTextActive]}>
                  {month.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Calendar List */}
      <View style={styles.calendarContainer}>
        {Object.keys(groupedJogos).length > 0 ? (
          Object.entries(groupedJogos).map(([date, jogos]) => (
            <View key={date} style={styles.dateGroup}>
              <View style={styles.dateHeader}>
                <FontAwesome5 name="calendar-day" size={16} color="#667eea" />
                <Text style={styles.dateText}>{date}</Text>
              </View>
              
              {jogos.map((jogo) => (
                <View key={jogo.id} style={styles.jogoCard}>
                  <View style={styles.jogoHeader}>
                    <Text style={styles.competicao}>{jogo.competicao}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(jogo.status) }]}>
                      <Text style={styles.statusText}>{getStatusText(jogo.status)}</Text>
                    </View>
                  </View>

                  <View style={styles.teamsContainer}>
                    <View style={styles.team}>
                      <Text style={styles.teamName}>{jogo.timeCasa}</Text>
                    </View>
                    
                    <View style={styles.vsContainer}>
                      <Text style={styles.vs}>VS</Text>
                    </View>
                    
                    <View style={styles.team}>
                      <Text style={styles.teamName}>{jogo.timeVisitante}</Text>
                    </View>
                  </View>

                  <View style={styles.jogoDetails}>
                    <View style={styles.detailRow}>
                      <FontAwesome5 name="clock" size={12} color="#666" />
                      <Text style={styles.detailText}>{jogo.horario}</Text>
                    </View>
                    {jogo.local && (
                      <View style={styles.detailRow}>
                        <FontAwesome5 name="map-marker-alt" size={12} color="#666" />
                        <Text style={styles.detailText}>{jogo.local}</Text>
                      </View>
                    )}
                  </View>

                  {jogo.detalhes && (
                    <View style={styles.detalhesContainer}>
                      <Text style={styles.detalhesText}>{jogo.detalhes}</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar" size={48} color="#ccc" />
            <Text style={styles.emptyText}>
              {searchTerm || statusFilter !== 'todos' || monthFilter !== 'todos' 
                ? 'Nenhum jogo encontrado' 
                : 'Nenhum jogo agendado'
              }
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
  filtersContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterSection: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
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
    fontSize: 12,
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  calendarContainer: {
    padding: 16,
  },
  dateGroup: {
    marginBottom: 20,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  jogoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  jogoHeader: {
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
  },
  vsContainer: {
    paddingHorizontal: 16,
  },
  vs: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
  },
  jogoDetails: {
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

export default Calendario;
