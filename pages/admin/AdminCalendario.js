import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useData } from '../../contexts/DataContext';
import { FontAwesome5 } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

const AdminCalendario = () => {
  const { calendario, clubes, addJogo, updateJogo, deleteJogo } = useData();
  const navigation = useNavigation();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingJogo, setEditingJogo] = useState(null);
  const [filterStatus, setFilterStatus] = useState('todos');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  const [showTimeCasaModal, setShowTimeCasaModal] = useState(false);
  const [showTimeVisitanteModal, setShowTimeVisitanteModal] = useState(false);
  const [showOutroTimeCasaModal, setShowOutroTimeCasaModal] = useState(false);
  const [showOutroTimeVisitanteModal, setShowOutroTimeVisitanteModal] = useState(false);
  const [nomeOutroTimeCasa, setNomeOutroTimeCasa] = useState('');
  const [nomeOutroTimeVisitante, setNomeOutroTimeVisitante] = useState('');
  
  const [formData, setFormData] = useState({
    timeCasa: '',
    timeCasaId: '',
    timeVisitante: '',
    timeVisitanteId: '',
    data: '',
    horario: '',
    local: '',
    competicao: '',
    status: 'agendado',
    detalhes: ''
  });

  const filteredJogos = calendario.filter(jogo => {
    const matchesSearch = jogo.timeCasa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      jogo.timeVisitante.toLowerCase().includes(searchTerm.toLowerCase()) ||
      jogo.competicao.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'todos' || jogo.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const jogosPorData = filteredJogos.reduce((acc, jogo) => {
    const data = new Date(jogo.data).toLocaleDateString('pt-BR');
    if (!acc[data]) {
      acc[data] = [];
    }
    acc[data].push(jogo);
    return acc;
  }, {});

  const datasOrdenadas = Object.keys(jogosPorData).sort((a, b) =>
    new Date(a.split('/').reverse().join('-')) - new Date(b.split('/').reverse().join('-'))
  );

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!hasUnsavedChanges || !showForm) {
        return;
      }

      e.preventDefault();

      Alert.alert(
        'Descartar alterações?',
        'Você tem alterações não salvas.',
        [
          { 
            text: 'Cancelar', 
            style: 'cancel', 
            onPress: () => {} 
          },
          {
            text: 'Descartar',
            style: 'destructive',
            onPress: () => {
              setHasUnsavedChanges(false);
              setShowForm(false);
              resetForm();
              navigation.dispatch(e.data.action);
            },
          },
          {
            text: 'Salvar e Sair',
            onPress: () => {
              handleSubmit();
              setHasUnsavedChanges(false);
              navigation.dispatch(e.data.action);
            },
          },
        ]
      );
    });

    return unsubscribe;
  }, [navigation, hasUnsavedChanges, showForm]);

  useEffect(() => {
    if (showForm) {
      const temMudancas = 
        formData.timeCasa !== '' ||
        formData.timeVisitante !== '' ||
        formData.data !== '' ||
        formData.horario !== '' ||
        formData.local !== '' ||
        formData.competicao !== '' ||
        formData.detalhes !== '';
      
      setHasUnsavedChanges(temMudancas);
    } else {
      setHasUnsavedChanges(false);
    }
  }, [formData, showForm]);

  const handleDateChange = (text) => {
    let cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 2) {
      setFormData({...formData, data: cleaned});
    } else if (cleaned.length <= 4) {
      setFormData({...formData, data: `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`});
    } else {
      setFormData({...formData, data: `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`});
    }
  };

  const handleTimeChange = (text) => {
    let cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 2) {
      setFormData({...formData, horario: cleaned});
    } else {
      setFormData({...formData, horario: `${cleaned.slice(0, 2)}:${cleaned.slice(2, 4)}`});
    }
  };

  const convertDateToISO = (dateBR) => {
    if (dateBR.includes('-')) return dateBR;
    const parts = dateBR.split('/');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateBR;
  };

  const convertDateToBR = (dateISO) => {
    if (dateISO.includes('/')) return dateISO;
    const parts = dateISO.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateISO;
  };

  const handleSelectTimeCasa = (clube) => {
    if (clube.id === formData.timeVisitanteId) {
      Alert.alert('Erro', 'Os times devem ser diferentes!');
      return;
    }
    setFormData({
      ...formData, 
      timeCasa: clube.nome,
      timeCasaId: clube.id || ''
    });
    setShowTimeCasaModal(false);
  };

  const handleSelectTimeVisitante = (clube) => {
    if (clube.id === formData.timeCasaId) {
      Alert.alert('Erro', 'Os times devem ser diferentes!');
      return;
    }
    setFormData({
      ...formData, 
      timeVisitante: clube.nome,
      timeVisitanteId: clube.id || ''
    });
    setShowTimeVisitanteModal(false);
  };

  const handleConfirmOutroTimeCasa = (nomeTime) => {
    setFormData({
      ...formData,
      timeCasa: nomeTime,
      timeCasaId: ''
    });
  };

  const handleConfirmOutroTimeVisitante = (nomeTime) => {
    setFormData({
      ...formData,
      timeVisitante: nomeTime,
      timeVisitanteId: ''
    });
  };

  const handleSubmit = () => {
    if (!formData.timeCasa || !formData.timeVisitante || !formData.data) {
      Toast.show({
        type: 'error',
        text1: 'Preencha os campos obrigatórios'
      });
      return;
    }

    if (formData.timeCasa === formData.timeVisitante) {
      Alert.alert('Erro', 'Os times devem ser diferentes!');
      return;
    }

    const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!dateRegex.test(formData.data)) {
      Alert.alert('Erro', 'Data inválida. Use o formato DD/MM/AAAA');
      return;
    }

    const dataParaSalvar = {
      ...formData,
      data: convertDateToISO(formData.data)
    };

    if (editingJogo) {
      updateJogo(editingJogo.id, dataParaSalvar);
      setHasUnsavedChanges(false);
      Toast.show({
        type: 'success',
        text1: 'Jogo atualizado com sucesso!'
      });
      setEditingJogo(null);
    } else {
      addJogo(dataParaSalvar);
      setHasUnsavedChanges(false);
      Toast.show({
        type: 'success',
        text1: 'Jogo agendado com sucesso!'
      });
    }

    setShowForm(false);
    resetForm();
  };

  const handleEdit = (jogo) => {
    setEditingJogo(jogo);
    setFormData({
      timeCasa: jogo.timeCasa,
      timeCasaId: jogo.timeCasaId || '',
      timeVisitante: jogo.timeVisitante,
      timeVisitanteId: jogo.timeVisitanteId || '',
      data: convertDateToBR(jogo.data),
      horario: jogo.horario,
      local: jogo.local,
      competicao: jogo.competicao,
      status: jogo.status,
      detalhes: jogo.detalhes
    });
    setShowForm(true);
  };

  const handleDelete = (id, timeCasa, timeVisitante) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir o jogo "${timeCasa} vs ${timeVisitante}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          onPress: () => {
            deleteJogo(id);
            Toast.show({
              type: 'success',
              text1: 'Jogo excluído com sucesso!'
            });
          },
          style: 'destructive'
        }
      ]
    );
  };

  const resetForm = () => {
    setFormData({
      timeCasa: '',
      timeCasaId: '',
      timeVisitante: '',
      timeVisitanteId: '',
      data: '',
      horario: '',
      local: '',
      competicao: '',
      status: 'agendado',
      detalhes: ''
    });
  };

  const handleCancel = () => {
    setHasUnsavedChanges(false);
    setShowForm(false);
    setEditingJogo(null);
    resetForm();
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

  const ClubeSelectModal = ({ visible, onClose, onSelect, selectedId, title, isTimeCasa }) => (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <FontAwesome5 name="times" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {clubes.length === 0 ? (
            <View style={styles.emptyClubes}>
              <FontAwesome5 name="exclamation-circle" size={48} color="#ccc" />
              <Text style={styles.emptyClubesText}>Nenhum clube cadastrado!</Text>
              <Text style={styles.emptyClubesSubtext}>Cadastre clubes antes de agendar jogos</Text>
            </View>
          ) : (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionHeaderText}>📋 Clubes Cadastrados:</Text>
              </View>
              
              <ScrollView style={styles.clubesList}>
                {clubes.map((clube) => (
                  <TouchableOpacity
                    key={clube.id}
                    style={[styles.clubeItem, selectedId === clube.id && styles.clubeItemSelected]}
                    onPress={() => onSelect(clube)}
                  >
                    <View style={styles.clubeItemContent}>
                      <Text style={styles.clubeItemName}>{clube.nome}</Text>
                      {clube.apelido && <Text style={styles.clubeItemNickname}>"{clube.apelido}"</Text>}
                      {clube.cidade && (
                        <Text style={styles.clubeItemLocation}>
                          {clube.cidade}, {clube.estado}
                        </Text>
                      )}
                    </View>
                    {selectedId === clube.id && <FontAwesome5 name="check-circle" size={20} color="#28a745" />}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}

          <TouchableOpacity
            style={styles.outroTimeButton}
            onPress={() => {
              onClose();
              if (isTimeCasa) {
                setShowOutroTimeCasaModal(true);
              } else {
                setShowOutroTimeVisitanteModal(true);
              }
            }}
          >
            <FontAwesome5 name="plus-circle" size={20} color="#667eea" />
            <Text style={styles.outroTimeButtonText}>Outro Clube (Digitar Manualmente)</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const OutroTimeCasaModal = ({ visible, onClose, onConfirm, title }) => {
  const inputRef = useRef('');
  
  return (
    <Modal 
      visible={visible} 
      animationType="slide" 
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: '#fff' }}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose}>
            <FontAwesome5 name="times" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.modalBody}>
          <Text style={styles.label}>Nome do Time Casa:</Text>
          <TextInput
            style={styles.input}
            onChangeText={(text) => { inputRef.current = text; }}
            placeholder="Ex: Fluminense F.C."
            placeholderTextColor="#999"
            defaultValue=""
          />
          
          <Text style={styles.helperText}>
            💡 Use esta opção para times visitantes ou que ainda não estão cadastrados no app.
          </Text>
        </View>

        <View style={styles.modalActions}>
          <TouchableOpacity 
            style={styles.cancelModalButton} 
            onPress={() => {
              inputRef.current = '';
              onClose();
            }}
          >
            <Text style={styles.cancelModalButtonText}>Cancelar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.confirmModalButton} 
            onPress={() => {
              if (inputRef.current.trim() === '') {
                Alert.alert('Erro', 'Digite o nome do time!');
                return;
              }
              onConfirm(inputRef.current.trim());
              inputRef.current = '';
              onClose();
            }}
          >
            <Text style={styles.confirmModalButtonText}>Confirmar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

  const OutroTimeVisitanteModal = ({ visible, onClose, onConfirm, title }) => {
  const inputRef = useRef('');
  
  return (
    <Modal 
      visible={visible} 
      animationType="slide" 
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: '#fff' }}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose}>
            <FontAwesome5 name="times" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.modalBody}>
          <Text style={styles.label}>Nome do Time Visitante:</Text>
          <TextInput
            style={styles.input}
            onChangeText={(text) => { inputRef.current = text; }}
            placeholder="Ex: Fluminense F.C."
            placeholderTextColor="#999"
            defaultValue=""
          />
          
          <Text style={styles.helperText}>
            💡 Use esta opção para times visitantes ou que ainda não estão cadastrados no app.
          </Text>
        </View>

        <View style={styles.modalActions}>
          <TouchableOpacity 
            style={styles.cancelModalButton} 
            onPress={() => {
              inputRef.current = '';
              onClose();
            }}
          >
            <Text style={styles.cancelModalButtonText}>Cancelar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.confirmModalButton} 
            onPress={() => {
              if (inputRef.current.trim() === '') {
                Alert.alert('Erro', 'Digite o nome do time!');
                return;
              }
              onConfirm(inputRef.current.trim());
              inputRef.current = '';
              onClose();
            }}
          >
            <Text style={styles.confirmModalButtonText}>Confirmar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};// CONTINUAÇÃO AdminCalendario.js - PARTE 2 FINAL (JSX + Estilos)

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <FontAwesome5 name="calendar-alt" size={24} color="#667eea" />
          <Text style={styles.headerTitle}>Gerenciar Calendário</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(true)}>
          <FontAwesome5 name="plus" size={16} color="#fff" />
          <Text style={styles.addButtonText}>Agendar Jogo</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filtersContainer}>
        <View style={styles.searchContainer}>
          <FontAwesome5 name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar jogos..."
            placeholderTextColor="#999"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>

        <View style={styles.statusFilterContainer}>
          <Text style={styles.filterLabel}>Status:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['todos', 'agendado', 'confirmado', 'cancelado', 'adiado'].map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterButton,
                  filterStatus === status && styles.filterButtonActive
                ]}
                onPress={() => setFilterStatus(status)}
              >
                <Text style={[
                  styles.filterText,
                  filterStatus === status && styles.filterTextActive
                ]}>
                  {status === 'todos' ? 'Todos' : getStatusText(status)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            {editingJogo ? 'Editar Jogo' : 'Agendar Novo Jogo'}
          </Text>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.label}>Time Casa *</Text>
              <TouchableOpacity 
                style={styles.selectButton} 
                onPress={() => setShowTimeCasaModal(true)}
              >
                <Text style={[
                  styles.selectButtonText, 
                  !formData.timeCasa && styles.selectButtonPlaceholder
                ]}>
                  {formData.timeCasa || 'Selecione o time casa'}
                </Text>
                <FontAwesome5 name="chevron-down" size={14} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.formField}>
              <Text style={styles.label}>Time Visitante *</Text>
              <TouchableOpacity 
                style={styles.selectButton} 
                onPress={() => setShowTimeVisitanteModal(true)}
              >
                <Text style={[
                  styles.selectButtonText, 
                  !formData.timeVisitante && styles.selectButtonPlaceholder
                ]}>
                  {formData.timeVisitante || 'Selecione o time visitante'}
                </Text>
                <FontAwesome5 name="chevron-down" size={14} color="#666" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.label}>Data * (DD/MM/AAAA)</Text>
              <TextInput
                style={styles.input}
                value={formData.data}
                onChangeText={handleDateChange}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#999"
                keyboardType="numeric"
                maxLength={10}
              />
            </View>
            
            <View style={styles.formField}>
              <Text style={styles.label}>Horário (HH:MM)</Text>
              <TextInput
                style={styles.input}
                value={formData.horario}
                onChangeText={handleTimeChange}
                placeholder="HH:MM"
                placeholderTextColor="#999"
                keyboardType="numeric"
                maxLength={5}
              />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.label}>Local</Text>
              <TextInput
                style={styles.input}
                value={formData.local}
                onChangeText={(text) => setFormData({...formData, local: text})}
                placeholder="Ex: Maracanã"
                placeholderTextColor="#999"
              />
            </View>
            
            <View style={styles.formField}>
              <Text style={styles.label}>Competição</Text>
              <TextInput
                style={styles.input}
                value={formData.competicao}
                onChangeText={(text) => setFormData({...formData, competicao: text})}
                placeholder="Ex: Brasileirão"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Status</Text>
            <View style={styles.statusContainer}>
              {['agendado', 'confirmado', 'cancelado', 'adiado'].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    formData.status === status && styles.statusOptionActive
                  ]}
                  onPress={() => setFormData({...formData, status})}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === status && styles.statusOptionTextActive
                  ]}>
                    {getStatusText(status)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Detalhes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.detalhes}
              onChangeText={(text) => setFormData({...formData, detalhes: text})}
              placeholder="Detalhes adicionais sobre o jogo..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.formActions}>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>
                {editingJogo ? 'Atualizar' : 'Agendar'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.calendarContainer}>
        {datasOrdenadas.length > 0 ? (
          datasOrdenadas.map((data) => (
            <View key={data} style={styles.dateGroup}>
              <View style={styles.dateHeader}>
                <FontAwesome5 name="calendar-day" size={16} color="#007bff" />
                <Text style={styles.dateText}>📅 {data}</Text>
              </View>
              
              <View style={styles.jogosContainer}>
                {jogosPorData[data].map((jogo) => (
                  <View key={jogo.id} style={[styles.jogoCard, { borderColor: getStatusColor(jogo.status) }]}>
                    <View style={styles.jogoHeader}>
                      <View style={styles.teamsContainer}>
                        <Text style={styles.teamName}>{jogo.timeCasa}</Text>
                        <Text style={styles.vs}>VS</Text>
                        <Text style={styles.teamName}>{jogo.timeVisitante}</Text>
                      </View>
                      
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(jogo.status) }]}>
                        <Text style={styles.statusBadgeText}>{getStatusText(jogo.status)}</Text>
                      </View>
                      
                      <View style={styles.jogoActions}>
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => handleEdit(jogo)}
                        >
                          <FontAwesome5 name="edit" size={16} color="#007bff" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => handleDelete(jogo.id, jogo.timeCasa, jogo.timeVisitante)}
                        >
                          <FontAwesome5 name="trash" size={16} color="#dc3545" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={styles.jogoDetails}>
                      {jogo.horario && (
                        <View style={styles.detailItem}>
                          <FontAwesome5 name="clock" size={14} color="#666" />
                          <Text style={styles.detailText}>{jogo.horario}</Text>
                        </View>
                      )}
                      {jogo.local && (
                        <View style={styles.detailItem}>
                          <FontAwesome5 name="map-marker-alt" size={14} color="#666" />
                          <Text style={styles.detailText}>{jogo.local}</Text>
                        </View>
                      )}
                      <Text style={styles.competition}>{jogo.competicao}</Text>
                    </View>

                    {jogo.detalhes && (
                      <View style={styles.detalhesContainer}>
                        <Text style={styles.detalhesText}>{jogo.detalhes}</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <FontAwesome5 name="calendar" size={48} color="#ccc" />
            <Text style={styles.emptyText}>
              {searchTerm || filterStatus !== 'todos' ? 'Nenhum jogo encontrado' : 'Nenhum jogo agendado'}
            </Text>
          </View>
        )}
      </View>

      <ClubeSelectModal
        visible={showTimeCasaModal}
        onClose={() => setShowTimeCasaModal(false)}
        onSelect={handleSelectTimeCasa}
        selectedId={formData.timeCasaId}
        title="Selecione o Time Casa"
        isTimeCasa={true}
      />

      <ClubeSelectModal
        visible={showTimeVisitanteModal}
        onClose={() => setShowTimeVisitanteModal(false)}
        onSelect={handleSelectTimeVisitante}
        selectedId={formData.timeVisitanteId}
        title="Selecione o Time Visitante"
        isTimeCasa={false}
      />

      <OutroTimeCasaModal
        visible={showOutroTimeCasaModal}
        onClose={() => setShowOutroTimeCasaModal(false)}
        onConfirm={handleConfirmOutroTimeCasa}
        title="Digite o Time Casa"
      />

      <OutroTimeVisitanteModal
        visible={showOutroTimeVisitanteModal}
        onClose={() => setShowOutroTimeVisitanteModal(false)}
        onConfirm={handleConfirmOutroTimeVisitante}
        title="Digite o Time Visitante"
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  addButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addButtonText: { color: '#fff', fontWeight: '600' },
  filtersContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 16,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 16, marginLeft: 8 },
  statusFilterContainer: { gap: 8 },
  filterLabel: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  filterButtonActive: { backgroundColor: '#667eea', borderColor: '#667eea' },
  filterText: { color: '#666', fontSize: 12, fontWeight: '500' },
  filterTextActive: { color: '#fff', fontWeight: 'bold' },
  formCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
  },
  formTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  formRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  formField: { flex: 1 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  selectButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f8f9fa',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectButtonText: { fontSize: 14, color: '#333', flex: 1 },
  selectButtonPlaceholder: { color: '#999' },
  textArea: { height: 80, textAlignVertical: 'top' },
  statusContainer: { flexDirection: 'row', gap: 8 },
  statusOption: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  statusOptionActive: { backgroundColor: '#667eea', borderColor: '#667eea' },
  statusOptionText: { color: '#666', fontWeight: '500' },
  statusOptionTextActive: { color: '#fff', fontWeight: '600' },
  formActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
  submitButton: {
    flex: 1,
    backgroundColor: '#28a745',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  cancelButton: {
    flex: 1,
    backgroundColor: '#6c757d',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  sectionHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionHeaderText: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  outroTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
    margin: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#667eea',
    borderStyle: 'dashed',
  },
  outroTimeButtonText: { fontSize: 15, fontWeight: 'bold', color: '#667eea' },
  modalBody: { padding: 20 },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 12,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelModalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  cancelModalButtonText: { color: '#666', fontWeight: '600', fontSize: 15 },
  confirmModalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#667eea',
    alignItems: 'center',
  },
  confirmModalButtonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  clubesList: { padding: 16 },
  clubeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  clubeItemSelected: { borderColor: '#28a745', backgroundColor: '#e8f5e9' },
  clubeItemContent: { flex: 1 },
  clubeItemName: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  clubeItemNickname: { fontSize: 13, color: '#666', fontStyle: 'italic', marginBottom: 2 },
  clubeItemLocation: { fontSize: 12, color: '#999' },
  emptyClubes: { padding: 40, alignItems: 'center' },
  emptyClubesText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptyClubesSubtext: { fontSize: 14, color: '#999', marginTop: 8, textAlign: 'center' },
  calendarContainer: { padding: 16 },
  dateGroup: { marginBottom: 20 },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
    backgroundColor: '#f8f9fa',
    paddingVertical: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  dateText: { fontSize: 16, fontWeight: 'bold', color: '#333', marginLeft: 8 },
  jogosContainer: { gap: 8 },
  jogoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    borderWidth: 2,
    borderLeftWidth: 5,
  },
  jogoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    flexWrap: 'wrap',
    gap: 12,
  },
  teamsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 250,
  },
  teamName: { fontWeight: 'bold', fontSize: 16, color: '#333' },
  vs: { fontSize: 14, opacity: 0.7, fontWeight: 'bold' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusBadgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  jogoActions: { flexDirection: 'row', gap: 8 },
  actionButton: { padding: 8, borderRadius: 6, backgroundColor: '#f8f9fa' },
  jogoDetails: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    gap: 8,
  },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailText: { fontSize: 14, color: '#666' },
  competition: { fontWeight: 'bold', color: '#333', fontSize: 14 },
  detalhesContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  detalhesText: { fontSize: 14, color: '#666', fontStyle: 'italic' },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 16, color: '#666', marginTop: 16, textAlign: 'center' },
});

export default AdminCalendario;