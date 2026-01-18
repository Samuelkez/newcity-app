import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useData } from '../../contexts/DataContext';
import { FontAwesome5 } from '@expo/vector-icons';

const Calendario = () => {
  const { calendario } = useData();
  const navigation = useNavigation();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [monthFilter, setMonthFilter] = useState('todos');

  // Filtrar jogos
  const filteredCalendario = calendario.filter(jogo => {
    const matchesSearch = 
      jogo.timeCasa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      jogo.timeVisitante.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (jogo.competicao && jogo.competicao.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'todos' || jogo.status === statusFilter;
    
    let matchesMonth = true;
    if (monthFilter !== 'todos') {
      const jogoDate = new Date(jogo.data);
      matchesMonth = jogoDate.getMonth() === parseInt(monthFilter);
    }

    return matchesSearch && matchesStatus && matchesMonth;
  });

  // Agrupar jogos por data e ordenar
  const groupedJogos = filteredCalendario.reduce((groups, jogo) => {
    const date = jogo.data; // Mantém formato YYYY-MM-DD para ordenação
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(jogo);
    return groups;
  }, {});

  // Ordenar datas cronologicamente
  const sortedDates = Object.keys(groupedJogos).sort((a, b) => {
    return new Date(a) - new Date(b);
  });

  // Função para formatar data para exibição
  const formatDate = (dateString) => {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Função para verificar se o jogo é hoje, passado ou futuro
  const getDateType = (dateString) => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    const jogoDate = new Date(dateString + 'T00:00:00');
    jogoDate.setHours(0, 0, 0, 0);
    
    if (jogoDate < hoje) return 'passado';
    if (jogoDate.getTime() === hoje.getTime()) return 'hoje';
    return 'futuro';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'agendado': return '#007bff';
      case 'confirmado': return '#28a745';
      case 'cancelado': return '#dc3545';
      case 'adiado': return '#ffc107';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'agendado': return 'Agendado';
      case 'confirmado': return 'Confirmado';
      case 'cancelado': return 'Cancelado';
      case 'adiado': return 'Adiado';
      default: return 'Desconhecido';
    }
  };

  const months = [
    { value: 'todos', label: 'Todos' },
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

      {/* Contador de jogos */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {filteredCalendario.length} {filteredCalendario.length === 1 ? 'Jogo' : 'Jogos'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {statusFilter === 'todos' && monthFilter === 'todos' 
            ? 'Todos os jogos agendados' 
            : 'Filtrados'
          }
        </Text>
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
              style={[styles.filterButton, statusFilter === 'agendado' && styles.filterButtonActive]}
              onPress={() => setStatusFilter('agendado')}
            >
              <Text style={[styles.filterText, statusFilter === 'agendado' && styles.filterTextActive]}>
                Agendados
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
              style={[styles.filterButton, statusFilter === 'cancelado' && styles.filterButtonActive]}
              onPress={() => setStatusFilter('cancelado')}
            >
              <Text style={[styles.filterText, statusFilter === 'cancelado' && styles.filterTextActive]}>
                Cancelados
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, statusFilter === 'adiado' && styles.filterButtonActive]}
              onPress={() => setStatusFilter('adiado')}
            >
              <Text style={[styles.filterText, statusFilter === 'adiado' && styles.filterTextActive]}>
                Adiados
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
        {sortedDates.length > 0 ? (
          sortedDates.map((date) => {
            const dateType = getDateType(date);
            return (
              <View key={date} style={styles.dateGroup}>
                <View style={[
                  styles.dateHeader,
                  dateType === 'hoje' && styles.dateHeaderToday,
                  dateType === 'passado' && styles.dateHeaderPast
                ]}>
                  <FontAwesome5 
                    name={dateType === 'hoje' ? 'calendar-check' : 'calendar-day'} 
                    size={16} 
                    color={dateType === 'hoje' ? '#28a745' : '#667eea'} 
                  />
                  <Text style={[
                    styles.dateText,
                    dateType === 'hoje' && styles.dateTextToday
                  ]}>
                    {dateType === 'hoje' && '🔥 HOJE - '}
                    {formatDate(date)}
                  </Text>
                </View>
                
                {groupedJogos[date].map((jogo) => (
                  <View 
                    key={jogo.id} 
                    style={[
                      styles.jogoCard,
                      dateType === 'passado' && styles.jogoCardPast
                    ]}
                  >
                    <View style={styles.jogoHeader}>
                      <Text style={styles.competicao}>{jogo.competicao || 'Amistoso'}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(jogo.status) }]}>
                        <Text style={styles.statusText}>{getStatusText(jogo.status)}</Text>
                      </View>
                    </View>

                    <View style={styles.teamsContainer}>
                      <View style={styles.team}>
                        <Text style={styles.teamName}>{jogo.timeCasa}</Text>
                        <Text style={styles.teamLabel}>Casa</Text>
                      </View>
                      
                      <View style={styles.vsContainer}>
                        <Text style={styles.vs}>VS</Text>
                      </View>
                      
                      <View style={styles.team}>
                        <Text style={styles.teamName}>{jogo.timeVisitante}</Text>
                        <Text style={styles.teamLabel}>Visitante</Text>
                      </View>
                    </View>

                    <View style={styles.jogoDetails}>
                      {jogo.horario && (
                        <View style={styles.detailRow}>
                          <FontAwesome5 name="clock" size={12} color="#666" />
                          <Text style={styles.detailText}>{jogo.horario}</Text>
                        </View>
                      )}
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

                    {/* Indicador de jogo passado */}
                    {dateType === 'passado' && (
                      <View style={styles.pastIndicator}>
                        <Text style={styles.pastIndicatorText}>Jogo já realizado</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <FontAwesome5 name="calendar-times" size={48} color="#ccc" />
            <Text style={styles.emptyText}>
              {searchTerm || statusFilter !== 'todos' || monthFilter !== 'todos' 
                ? 'Nenhum jogo encontrado com os filtros aplicados' 
                : 'Nenhum jogo agendado no momento'
              }
            </Text>
            {(searchTerm || statusFilter !== 'todos' || monthFilter !== 'todos') && (
              <TouchableOpacity 
                style={styles.clearFiltersButton}
                onPress={() => {
                  setSearchTerm('');
                  setStatusFilter('todos');
                  setMonthFilter('todos');
                }}
              >
                <FontAwesome5 name="times-circle" size={14} color="#667eea" />
                <Text style={styles.clearFiltersText}>Limpar filtros</Text>
              </TouchableOpacity>
            )}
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
  header: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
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
  calendarContainer: {
    padding: 16,
  },
  dateGroup: {
    marginBottom: 24,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#667eea',
  },
  dateHeaderToday: {
    backgroundColor: '#d4edda',
    borderLeftColor: '#28a745',
  },
  dateHeaderPast: {
    backgroundColor: '#f0f0f0',
    borderLeftColor: '#999',
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
    textTransform: 'capitalize',
  },
  dateTextToday: {
    color: '#28a745',
  },
  jogoCard: {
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
  jogoCardPast: {
    opacity: 0.7,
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
    marginBottom: 4,
  },
  teamLabel: {
    fontSize: 11,
    color: '#999',
    textTransform: 'uppercase',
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
  pastIndicator: {
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  pastIndicatorText: {
    fontSize: 12,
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
    paddingHorizontal: 32,
  },
  clearFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    elevation: 2,
    gap: 8,
  },
  clearFiltersText: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
});

export default Calendario;