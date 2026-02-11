import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useData } from '../../contexts/DataContext';
import { FontAwesome5 } from '@expo/vector-icons';

const AdminPlacar = () => {
  const navigation = useNavigation();
  const { placares, clubes, addPlacar, updatePlacar, deletePlacar } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPlacar, setEditingPlacar] = useState(null);
  const [showTimeCasaModal, setShowTimeCasaModal] = useState(false);
  const [showTimeVisitanteModal, setShowTimeVisitanteModal] = useState(false);
  const [showAdvancedForm, setShowAdvancedForm] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  const [showOutroTimeCasaModal, setShowOutroTimeCasaModal] = useState(false);
  const [showOutroTimeVisitanteModal, setShowOutroTimeVisitanteModal] = useState(false);
  const [nomeOutroTimeCasa, setNomeOutroTimeCasa] = useState('');
  const [nomeOutroTimeVisitante, setNomeOutroTimeVisitante] = useState('');
  
  const [showTimeGolModal, setShowTimeGolModal] = useState(false);
  const [showJogadorGolModal, setShowJogadorGolModal] = useState(false);
  const [showTimeCartaoAmareloModal, setShowTimeCartaoAmareloModal] = useState(false);
  const [showJogadorCartaoAmareloModal, setShowJogadorCartaoAmareloModal] = useState(false);
  const [showTimeCartaoVermelhoModal, setShowTimeCartaoVermelhoModal] = useState(false);
  const [showJogadorCartaoVermelhoModal, setShowJogadorCartaoVermelhoModal] = useState(false);

  const [timesJogando, setTimesJogando] = useState([]);
  const [atletasDisponiveis, setAtletasDisponiveis] = useState([]);
  
  const [formData, setFormData] = useState({
    timeCasa: '',
    timeCasaId: '',
    timeVisitante: '',
    timeVisitanteId: '',
    golsCasa: '',
    golsVisitante: '',
    data: '',
    horario: '',
    local: '',
    competicao: '',
    status: 'finalizado',
    detalhes: '',
    videoUrl: '',
    gols: [],
    cartoesAmarelos: [],
    cartoesVermelhos: [],
  });

  const [novoGol, setNovoGol] = useState({ jogador: '', time: '', minuto: '' });
  const [novoCartaoAmarelo, setNovoCartaoAmarelo] = useState({ jogador: '', time: '', minuto: '' });
  const [novoCartaoVermelho, setNovoCartaoVermelho] = useState({ jogador: '', time: '', minuto: '' });

  useEffect(() => {
    if (formData.timeCasaId && formData.timeVisitanteId) {
      const timeCasaObj = clubes.find(c => c.id === formData.timeCasaId);
      const timeVisitanteObj = clubes.find(c => c.id === formData.timeVisitanteId);
      
      const times = [];
      if (timeCasaObj) times.push({ id: timeCasaObj.id, nome: timeCasaObj.nome, atletas: timeCasaObj.atletas || [] });
      if (timeVisitanteObj) times.push({ id: timeVisitanteObj.id, nome: timeVisitanteObj.nome, atletas: timeVisitanteObj.atletas || [] });
      
      setTimesJogando(times);
    }
  }, [formData.timeCasaId, formData.timeVisitanteId, clubes]);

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
            onPress: async () => {
              await handleSubmit();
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
        formData.golsCasa !== '' ||
        formData.golsVisitante !== '' ||
        formData.data !== '' ||
        formData.horario !== '' ||
        formData.local !== '' ||
        formData.competicao !== '' ||
        formData.videoUrl !== '' ||
        formData.gols.length > 0 ||
        formData.cartoesAmarelos.length > 0 ||
        formData.cartoesVermelhos.length > 0;
      
      setHasUnsavedChanges(temMudancas);
    } else {
      setHasUnsavedChanges(false);
    }
  }, [formData, showForm]);

  const filteredPlacares = placares.filter(placar =>
    placar.timeCasa.toLowerCase().includes(searchTerm.toLowerCase()) ||
    placar.timeVisitante.toLowerCase().includes(searchTerm.toLowerCase()) ||
    placar.competicao.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  const handleSelectTimeCasa = (clube) => {
    setFormData({
      ...formData, 
      timeCasa: clube.nome,
      timeCasaId: clube.id || ''
    });
    setShowTimeCasaModal(false);
  };

  const handleSelectTimeVisitante = (clube) => {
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

  const handleSelectTimeGol = (time) => {
    setNovoGol({...novoGol, time: time.nome});
    const timeObj = timesJogando.find(t => t.nome === time.nome);
    setAtletasDisponiveis(timeObj?.atletas || []);
    setShowTimeGolModal(false);
    if (timeObj?.atletas && timeObj.atletas.length > 0) {
      setTimeout(() => setShowJogadorGolModal(true), 300);
    }
  };

  const handleSelectJogadorGol = (atleta) => {
    setNovoGol({...novoGol, jogador: atleta.nome});
    setShowJogadorGolModal(false);
  };

  const handleSelectTimeCartaoAmarelo = (time) => {
    setNovoCartaoAmarelo({...novoCartaoAmarelo, time: time.nome});
    const timeObj = timesJogando.find(t => t.nome === time.nome);
    setAtletasDisponiveis(timeObj?.atletas || []);
    setShowTimeCartaoAmareloModal(false);
    if (timeObj?.atletas && timeObj.atletas.length > 0) {
      setTimeout(() => setShowJogadorCartaoAmareloModal(true), 300);
    }
  };

  const handleSelectJogadorCartaoAmarelo = (atleta) => {
    setNovoCartaoAmarelo({...novoCartaoAmarelo, jogador: atleta.nome});
    setShowJogadorCartaoAmareloModal(false);
  };

  const handleSelectTimeCartaoVermelho = (time) => {
    setNovoCartaoVermelho({...novoCartaoVermelho, time: time.nome});
    const timeObj = timesJogando.find(t => t.nome === time.nome);
    setAtletasDisponiveis(timeObj?.atletas || []);
    setShowTimeCartaoVermelhoModal(false);
    if (timeObj?.atletas && timeObj.atletas.length > 0) {
      setTimeout(() => setShowJogadorCartaoVermelhoModal(true), 300);
    }
  };

  const handleSelectJogadorCartaoVermelho = (atleta) => {
    setNovoCartaoVermelho({...novoCartaoVermelho, jogador: atleta.nome});
    setShowJogadorCartaoVermelhoModal(false);
  };

  const handleAddGol = () => {
    if (!novoGol.jogador || !novoGol.time || !novoGol.minuto) {
      Alert.alert('Erro', 'Preencha todos os campos do gol');
      return;
    }
    setFormData({
      ...formData,
      gols: [...formData.gols, { ...novoGol, id: Date.now() }]
    });
    setNovoGol({ jogador: '', time: '', minuto: '' });
    Alert.alert('Sucesso', 'Gol adicionado!');
  };

  const handleRemoveGol = (golId) => {
    setFormData({
      ...formData,
      gols: formData.gols.filter(g => g.id !== golId)
    });
  };

  const handleAddCartaoAmarelo = () => {
    if (!novoCartaoAmarelo.jogador || !novoCartaoAmarelo.time || !novoCartaoAmarelo.minuto) {
      Alert.alert('Erro', 'Preencha todos os campos do cartão');
      return;
    }
    setFormData({
      ...formData,
      cartoesAmarelos: [...formData.cartoesAmarelos, { ...novoCartaoAmarelo, id: Date.now() }]
    });
    setNovoCartaoAmarelo({ jogador: '', time: '', minuto: '' });
    Alert.alert('Sucesso', 'Cartão amarelo adicionado!');
  };

  const handleRemoveCartaoAmarelo = (cartaoId) => {
    setFormData({
      ...formData,
      cartoesAmarelos: formData.cartoesAmarelos.filter(c => c.id !== cartaoId)
    });
  };

  const handleAddCartaoVermelho = () => {
    if (!novoCartaoVermelho.jogador || !novoCartaoVermelho.time || !novoCartaoVermelho.minuto) {
      Alert.alert('Erro', 'Preencha todos os campos do cartão');
      return;
    }
    setFormData({
      ...formData,
      cartoesVermelhos: [...formData.cartoesVermelhos, { ...novoCartaoVermelho, id: Date.now() }]
    });
    setNovoCartaoVermelho({ jogador: '', time: '', minuto: '' });
    Alert.alert('Sucesso', 'Cartão vermelho adicionado!');
  };

  const handleRemoveCartaoVermelho = (cartaoId) => {
    setFormData({
      ...formData,
      cartoesVermelhos: formData.cartoesVermelhos.filter(c => c.id !== cartaoId)
    });
  };

  const handleSubmit = async () => {
    if (!formData.timeCasa || !formData.timeVisitante || !formData.data) {
      Alert.alert('Erro', 'Preencha os campos obrigatórios (Times e Data)');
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

    try {
      if (editingPlacar) {
        const result = await updatePlacar(editingPlacar.id, formData);
        if (result.success) {
          setHasUnsavedChanges(false);
          Alert.alert('Sucesso', 'Placar atualizado com sucesso!');
          setEditingPlacar(null);
        }
      } else {
        const result = await addPlacar(formData);
        if (result.success) {
          setHasUnsavedChanges(false);
          Alert.alert('Sucesso', 'Placar adicionado com sucesso!');
        }
      }

      setShowForm(false);
      setShowAdvancedForm(false);
      resetForm();
    } catch (error) {
      Alert.alert('Erro', 'Erro ao salvar placar. Tente novamente.');
    }
  };

  const handleEdit = (placar) => {
    setEditingPlacar(placar);
    setFormData({
      timeCasa: placar.timeCasa || '',
      timeCasaId: placar.timeCasaId || '',
      timeVisitante: placar.timeVisitante || '',
      timeVisitanteId: placar.timeVisitanteId || '',
      golsCasa: placar.golsCasa || '',
      golsVisitante: placar.golsVisitante || '',
      data: placar.data || '',
      horario: placar.horario || '',
      local: placar.local || '',
      competicao: placar.competicao || '',
      status: placar.status || 'finalizado',
      detalhes: placar.detalhes || '',
      videoUrl: placar.videoUrl || '',
      gols: placar.gols || [],
      cartoesAmarelos: placar.cartoesAmarelos || [],
      cartoesVermelhos: placar.cartoesVermelhos || [],
    });
    setShowForm(true);
  };

  const handleDelete = (id, timeCasa, timeVisitante) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir o placar "${timeCasa} vs ${timeVisitante}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          onPress: async () => {
            try {
              const result = await deletePlacar(id);
              if (result.success) {
                Alert.alert('Sucesso', 'Placar excluído com sucesso!');
              }
            } catch (error) {
              Alert.alert('Erro', 'Erro ao excluir placar.');
            }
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
      golsCasa: '',
      golsVisitante: '',
      data: '',
      horario: '',
      local: '',
      competicao: '',
      status: 'finalizado',
      detalhes: '',
      videoUrl: '',
      gols: [],
      cartoesAmarelos: [],
      cartoesVermelhos: [],
    });
    setNovoGol({ jogador: '', time: '', minuto: '' });
    setNovoCartaoAmarelo({ jogador: '', time: '', minuto: '' });
    setNovoCartaoVermelho({ jogador: '', time: '', minuto: '' });
    setTimesJogando([]);
  };

  const handleCancel = () => {
    setHasUnsavedChanges(false);
    setShowForm(false);
    setShowAdvancedForm(false);
    setEditingPlacar(null);
    resetForm();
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
};

  const TimeSelectModal = ({ visible, onClose, onSelect, title }) => (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <FontAwesome5 name="times" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.clubesList}>
            {timesJogando.map((time) => (
              <TouchableOpacity
                key={time.id}
                style={styles.clubeItem}
                onPress={() => onSelect(time)}
              >
                <Text style={styles.clubeItemName}>{time.nome}</Text>
                <FontAwesome5 name="chevron-right" size={16} color="#999" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const JogadorSelectModal = ({ visible, onClose, onSelect, title }) => (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <FontAwesome5 name="times" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {atletasDisponiveis.length === 0 ? (
            <View style={styles.emptyClubes}>
              <FontAwesome5 name="user-slash" size={48} color="#ccc" />
              <Text style={styles.emptyClubesText}>Nenhum atleta cadastrado neste time!</Text>
            </View>
          ) : (
            <ScrollView style={styles.clubesList}>
              {atletasDisponiveis.map((atleta) => (
                <TouchableOpacity
                  key={atleta.id}
                  style={styles.clubeItem}
                  onPress={() => onSelect(atleta)}
                >
                  <View style={styles.clubeItemContent}>
                    <Text style={styles.clubeItemName}>{atleta.nome}</Text>
                    <Text style={styles.clubeItemNickname}>
                      {atleta.numero && `#${atleta.numero} • `}{atleta.posicao}
                    </Text>
                  </View>
                  <FontAwesome5 name="chevron-right" size={16} color="#999" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );// CONTINUAÇÃO AdminPlacar.js - PARTE 2 FINAL (JSX + Estilos)
  // COLE ESTE CÓDIGO APÓS A PARTE 1

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <FontAwesome5 name="trophy" size={24} color="#667eea" />
          <Text style={styles.headerTitle}>Gerenciar Placares</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(true)}>
          <FontAwesome5 name="plus" size={16} color="#fff" />
          <Text style={styles.addButtonText}>Adicionar</Text>
        </TouchableOpacity>
      </View>

      {!showForm && (
        <View style={styles.searchContainer}>
          <FontAwesome5 name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar placares..."
            placeholderTextColor="#999"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
      )}

      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            {editingPlacar ? 'Editar Placar' : 'Adicionar Novo Placar'}
          </Text>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.label}>Time Casa *</Text>
              <TouchableOpacity style={styles.selectButton} onPress={() => setShowTimeCasaModal(true)}>
                <Text style={[styles.selectButtonText, !formData.timeCasa && styles.selectButtonPlaceholder]}>
                  {formData.timeCasa || 'Selecione o time casa'}
                </Text>
                <FontAwesome5 name="chevron-down" size={14} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.formField}>
              <Text style={styles.label}>Time Visitante *</Text>
              <TouchableOpacity style={styles.selectButton} onPress={() => setShowTimeVisitanteModal(true)}>
                <Text style={[styles.selectButtonText, !formData.timeVisitante && styles.selectButtonPlaceholder]}>
                  {formData.timeVisitante || 'Selecione o time visitante'}
                </Text>
                <FontAwesome5 name="chevron-down" size={14} color="#666" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.label}>Gols Casa</Text>
              <TextInput
                style={styles.input}
                value={formData.golsCasa}
                onChangeText={(text) => setFormData({...formData, golsCasa: text})}
                placeholder="0"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.formField}>
              <Text style={styles.label}>Gols Visitante</Text>
              <TextInput
                style={styles.input}
                value={formData.golsVisitante}
                onChangeText={(text) => setFormData({...formData, golsVisitante: text})}
                placeholder="0"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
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
              {['finalizado', 'em_andamento', 'agendado'].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[styles.statusOption, formData.status === status && styles.statusOptionActive]}
                  onPress={() => setFormData({...formData, status})}
                >
                  <Text style={[styles.statusOptionText, formData.status === status && styles.statusOptionTextActive]}>
                    {getStatusText(status)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {formData.timeCasaId && formData.timeVisitanteId && (
            <TouchableOpacity
              style={styles.advancedButton}
              onPress={() => setShowAdvancedForm(!showAdvancedForm)}
            >
              <FontAwesome5 
                name={showAdvancedForm ? "chevron-up" : "chevron-down"} 
                size={16} 
                color="#667eea" 
              />
              <Text style={styles.advancedButtonText}>
                {showAdvancedForm ? 'Ocultar' : 'Adicionar'} Detalhes do Jogo
              </Text>
              <View style={styles.advancedBadge}>
                <Text style={styles.advancedBadgeText}>
                  Vídeo, Gols, Cartões
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {showAdvancedForm && (
            <View style={styles.advancedSection}>
              <View style={styles.formField}>
                <View style={styles.labelRow}>
                  <FontAwesome5 name="video" size={14} color="#667eea" />
                  <Text style={styles.label}>Link do Vídeo/Live</Text>
                </View>
                <TextInput
                  style={styles.input}
                  value={formData.videoUrl}
                  onChangeText={(text) => setFormData({...formData, videoUrl: text})}
                  placeholder="https://youtube.com/..."
                  keyboardType="url"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.advancedSubsection}>
                <View style={styles.subsectionHeader}>
                  <FontAwesome5 name="futbol" size={16} color="#28a745" />
                  <Text style={styles.subsectionTitle}>Gols ({formData.gols.length})</Text>
                </View>

                {formData.gols.map((gol) => (
                  <View key={gol.id} style={styles.itemCard}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemText}>{gol.jogador} - {gol.time}</Text>
                      <View style={styles.itemMinutoContainer}>
                        <Text style={styles.itemMinuto}>{gol.minuto}'</Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => handleRemoveGol(gol.id)}>
                      <FontAwesome5 name="times-circle" size={20} color="#dc3545" />
                    </TouchableOpacity>
                  </View>
                ))}

                <View style={styles.addItemFormVertical}>
                  <TouchableOpacity
                    style={styles.selectButtonSmall}
                    onPress={() => setShowTimeGolModal(true)}
                  >
                   <Text style={[styles.selectButtonText, !novoGol.time && styles.selectButtonPlaceholder]}>
                      {novoGol.time || 'Selecione o time'}
                    </Text>
                    <FontAwesome5 name="chevron-down" size={12} color="#666" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.selectButtonSmall}
                    onPress={() => {
                      if (!novoGol.time) {
                        Alert.alert('Aviso', 'Selecione o time primeiro!');
                        return;
                      }
                      setShowJogadorGolModal(true);
                    }}
                  >
                    <Text style={[styles.selectButtonText, !novoGol.jogador && styles.selectButtonPlaceholder]}>
                      {novoGol.jogador || 'Selecione o jogador'}
                    </Text>
                    <FontAwesome5 name="chevron-down" size={12} color="#666" />
                  </TouchableOpacity>

                  <TextInput
                    style={styles.inputMinuto}
                    value={novoGol.minuto}
                    onChangeText={(text) => setNovoGol({...novoGol, minuto: text})}
                    placeholder="Minuto"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                  />

                  <TouchableOpacity style={styles.addItemButton} onPress={handleAddGol}>
                    <FontAwesome5 name="plus" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.advancedSubsection}>
                <View style={styles.subsectionHeader}>
                  <View style={[styles.cartaoMini, { backgroundColor: '#ffc107' }]} />
                  <Text style={styles.subsectionTitle}>Cartões Amarelos ({formData.cartoesAmarelos.length})</Text>
                </View>

                {formData.cartoesAmarelos.map((cartao) => (
                  <View key={cartao.id} style={styles.itemCard}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemText}>{cartao.jogador} - {cartao.time}</Text>
                      <View style={styles.itemMinutoContainer}>
                        <Text style={styles.itemMinuto}>{cartao.minuto}'</Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => handleRemoveCartaoAmarelo(cartao.id)}>
                      <FontAwesome5 name="times-circle" size={20} color="#dc3545" />
                    </TouchableOpacity>
                  </View>
                ))}

                <View style={styles.addItemFormVertical}>
                  <TouchableOpacity
                    style={styles.selectButtonSmall}
                    onPress={() => setShowTimeCartaoAmareloModal(true)}
                  >
                    <Text style={[styles.selectButtonText, !novoCartaoAmarelo.time && styles.selectButtonPlaceholder]}>
                      {novoCartaoAmarelo.time || 'Selecione o time'}
                    </Text>
                    <FontAwesome5 name="chevron-down" size={12} color="#666" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.selectButtonSmall}
                    onPress={() => {
                      if (!novoCartaoAmarelo.time) {
                        Alert.alert('Aviso', 'Selecione o time primeiro!');
                        return;
                      }
                      setShowJogadorCartaoAmareloModal(true);
                    }}
                  >
                    <Text style={[styles.selectButtonText, !novoCartaoAmarelo.jogador && styles.selectButtonPlaceholder]}>
                      {novoCartaoAmarelo.jogador || 'Selecione o jogador'}
                    </Text>
                    <FontAwesome5 name="chevron-down" size={12} color="#666" />
                  </TouchableOpacity>

                  <TextInput
                    style={styles.inputMinuto}
                    value={novoCartaoAmarelo.minuto}
                    onChangeText={(text) => setNovoCartaoAmarelo({...novoCartaoAmarelo, minuto: text})}
                    placeholder="Minuto"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                  />

                  <TouchableOpacity style={styles.addItemButton} onPress={handleAddCartaoAmarelo}>
                    <FontAwesome5 name="plus" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.advancedSubsection}>
                <View style={styles.subsectionHeader}>
                  <View style={[styles.cartaoMini, { backgroundColor: '#dc3545' }]} />
                  <Text style={styles.subsectionTitle}>Cartões Vermelhos ({formData.cartoesVermelhos.length})</Text>
                </View>

                {formData.cartoesVermelhos.map((cartao) => (
                  <View key={cartao.id} style={styles.itemCard}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemText}>{cartao.jogador} - {cartao.time}</Text>
                      <View style={styles.itemMinutoContainer}>
                        <Text style={styles.itemMinuto}>{cartao.minuto}'</Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => handleRemoveCartaoVermelho(cartao.id)}>
                      <FontAwesome5 name="times-circle" size={20} color="#dc3545" />
                    </TouchableOpacity>
                  </View>
                ))}

                <View style={styles.addItemFormVertical}>
                  <TouchableOpacity
                    style={styles.selectButtonSmall}
                    onPress={() => setShowTimeCartaoVermelhoModal(true)}
                  >
                    <Text style={[styles.selectButtonText, !novoCartaoVermelho.time && styles.selectButtonPlaceholder]}>
                      {novoCartaoVermelho.time || 'Selecione o time'}
                    </Text>
                    <FontAwesome5 name="chevron-down" size={12} color="#666" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.selectButtonSmall}
                    onPress={() => {
                      if (!novoCartaoVermelho.time) {
                        Alert.alert('Aviso', 'Selecione o time primeiro!');
                        return;
                      }
                      setShowJogadorCartaoVermelhoModal(true);
                    }}
                  >
                    <Text style={[styles.selectButtonText, !novoCartaoVermelho.jogador && styles.selectButtonPlaceholder]}>
                      {novoCartaoVermelho.jogador || 'Selecione o jogador'}
                    </Text>
                    <FontAwesome5 name="chevron-down" size={12} color="#666" />
                  </TouchableOpacity>

                  <TextInput
                    style={styles.inputMinuto}
                    value={novoCartaoVermelho.minuto}
                    onChangeText={(text) => setNovoCartaoVermelho({...novoCartaoVermelho, minuto: text})}
                    placeholder="Minuto"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                  />

                  <TouchableOpacity style={styles.addItemButton} onPress={handleAddCartaoVermelho}>
                    <FontAwesome5 name="plus" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          <View style={styles.formField}>
            <Text style={styles.label}>Detalhes Gerais</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.detalhes}
              onChangeText={(text) => setFormData({...formData, detalhes: text})}
              placeholder="Informações adicionais..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.formActions}>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>
                {editingPlacar ? 'Atualizar' : 'Adicionar'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {!showForm && (
        <View style={styles.placaresContainer}>
          {filteredPlacares.length > 0 ? (
            filteredPlacares.map((placar) => (
              <View key={placar.id} style={[styles.placarCard, { borderLeftColor: getStatusColor(placar.status) }]}>
                <View style={styles.placarHeader}>
                  <View style={styles.teamsContainer}>
                    <View style={styles.team}>
                      <Text style={styles.teamName}>{placar.timeCasa}</Text>
                      <Text style={[styles.score, { color: getStatusColor(placar.status) }]}>
                        {placar.golsCasa || '0'}
                      </Text>
                    </View>
                    
                    <View style={styles.vsContainer}>
                      <Text style={styles.vs}>VS</Text>
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(placar.status) }]}>
                        <Text style={styles.statusBadgeText}>{getStatusText(placar.status)}</Text>
                      </View>
                    </View>
                    
                    <View style={styles.team}>
                      <Text style={styles.teamName}>{placar.timeVisitante}</Text>
                      <Text style={[styles.score, { color: getStatusColor(placar.status) }]}>
                        {placar.golsVisitante || '0'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.placarActions}>
                    <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(placar)}>
                      <FontAwesome5 name="edit" size={16} color="#007bff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDelete(placar.id, placar.timeCasa, placar.timeVisitante)}
                    >
                      <FontAwesome5 name="trash" size={16} color="#dc3545" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.gameInfo}>
                  {placar.competicao && <Text style={styles.competition}>{placar.competicao}</Text>}
                  <View style={styles.gameDetails}>
                    <View style={styles.detailItem}>
                      <FontAwesome5 name="calendar-alt" size={14} color="#666" />
                      <Text style={styles.detailText}>{placar.data}</Text>
                    </View>
                    {placar.horario && (
                      <View style={styles.detailItem}>
                        <FontAwesome5 name="clock" size={14} color="#666" />
                        <Text style={styles.detailText}>{placar.horario}</Text>
                      </View>
                    )}
                    {placar.local && (
                      <View style={styles.detailItem}>
                        <FontAwesome5 name="map-marker-alt" size={14} color="#666" />
                        <Text style={styles.detailText}>{placar.local}</Text>
                      </View>
                    )}
                  </View>

                  {(placar.videoUrl || placar.gols?.length > 0) && (
                    <View style={styles.advancedIndicators}>
                      {placar.videoUrl && (
                        <View style={styles.indicator}>
                          <FontAwesome5 name="video" size={12} color="#dc3545" />
                          <Text style={styles.indicatorText}>Vídeo</Text>
                        </View>
                      )}
                      {placar.gols && placar.gols.length > 0 && (
                        <View style={styles.indicator}>
                          <FontAwesome5 name="futbol" size={12} color="#28a745" />
                          <Text style={styles.indicatorText}>{placar.gols.length} gols</Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <FontAwesome5 name="trophy" size={48} color="#ccc" />
              <Text style={styles.emptyText}>
                {searchTerm ? 'Nenhum placar encontrado' : 'Nenhum placar cadastrado'}
              </Text>
            </View>
          )}
        </View>
      )}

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

      <TimeSelectModal
        visible={showTimeGolModal}
        onClose={() => setShowTimeGolModal(false)}
        onSelect={handleSelectTimeGol}
        title="Qual time fez o gol?"
      />

      <JogadorSelectModal
        visible={showJogadorGolModal}
        onClose={() => setShowJogadorGolModal(false)}
        onSelect={handleSelectJogadorGol}
        title="Quem fez o gol?"
      />

      <TimeSelectModal
        visible={showTimeCartaoAmareloModal}
        onClose={() => setShowTimeCartaoAmareloModal(false)}
        onSelect={handleSelectTimeCartaoAmarelo}
        title="Time do jogador"
      />

      <JogadorSelectModal
        visible={showJogadorCartaoAmareloModal}
        onClose={() => setShowJogadorCartaoAmareloModal(false)}
        onSelect={handleSelectJogadorCartaoAmarelo}
        title="Quem levou o cartão amarelo?"
      />

      <TimeSelectModal
        visible={showTimeCartaoVermelhoModal}
        onClose={() => setShowTimeCartaoVermelhoModal(false)}
        onSelect={handleSelectTimeCartaoVermelho}
        title="Time do jogador"
      />

      <JogadorSelectModal
        visible={showJogadorCartaoVermelhoModal}
        onClose={() => setShowJogadorCartaoVermelhoModal(false)}
        onSelect={handleSelectJogadorCartaoVermelho}
        title="Quem levou o cartão vermelho?"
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 16, marginLeft: 8 },
  formCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
  },
  formTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  formRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  formField: { flex: 1, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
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
  selectButtonSmall: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#f8f9fa',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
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
  statusOptionText: { color: '#666', fontWeight: '500', fontSize: 12 },
  statusOptionTextActive: { color: '#fff', fontWeight: '600' },
  advancedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#667eea',
    borderStyle: 'dashed',
  },
  advancedButtonText: { fontSize: 14, fontWeight: 'bold', color: '#667eea', flex: 1 },
  advancedBadge: {
    backgroundColor: '#667eea',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  advancedBadgeText: { fontSize: 10, color: '#fff', fontWeight: 'bold' },
  advancedSection: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  advancedSubsection: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  subsectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  subsectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  cartaoMini: { width: 12, height: 18, borderRadius: 2 },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
    marginBottom: 6,
  },
  itemInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  itemText: { fontSize: 13, color: '#333', fontWeight: '500', flex: 1 },
  itemMinutoContainer: { 
    backgroundColor: '#667eea',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  itemMinuto: { fontSize: 12, color: '#fff', fontWeight: 'bold' },
  addItemFormVertical: { marginTop: 8 },
  inputMinuto: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#f8f9fa',
    marginBottom: 8,
  },
  addItemButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  clubeItemNickname: { fontSize: 13, color: '#666', fontStyle: 'italic' },
  emptyClubes: { padding: 40, alignItems: 'center' },
  emptyClubesText: { fontSize: 16, color: '#666', marginTop: 16, fontWeight: 'bold', textAlign: 'center' },
  placaresContainer: { padding: 16 },
  placarCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    borderLeftWidth: 5,
  },
  placarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  teamsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  team: { flex: 1, alignItems: 'center' },
  teamName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  score: { fontSize: 24, fontWeight: 'bold' },
  vsContainer: { alignItems: 'center', paddingHorizontal: 16 },
  vs: { fontSize: 14, color: '#666', fontWeight: 'bold', marginBottom: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusBadgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  placarActions: { flexDirection: 'row', gap: 8 },
  actionButton: { padding: 8, borderRadius: 6, backgroundColor: '#f8f9fa' },
  gameInfo: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 16 },
  competition: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  gameDetails: { gap: 8, marginBottom: 12 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailText: { fontSize: 14, color: '#666' },
  advancedIndicators: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  indicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  indicatorText: { fontSize: 11, color: '#666', fontWeight: '500' },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 16, color: '#666', marginTop: 16, textAlign: 'center' },
});

export default AdminPlacar;