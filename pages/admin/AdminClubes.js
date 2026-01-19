import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Image, Alert, ActivityIndicator } from 'react-native';
import { useData } from '../../contexts/DataContext';
import { FontAwesome5 } from '@expo/vector-icons';
import { pickImageFromGallery, takePhoto, compressAndConvertToBase64, getBase64Size, formatBytes } from '../../utils/imageUtils';

const AdminClubes = () => {
  const { clubes, addClube, updateClube, deleteClube } = useData();
  const scrollViewRef = useRef(null); // ✅ REF PARA O SCROLLVIEW
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingClube, setEditingClube] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    apelido: '',
    cidade: '',
    estado: '',
    anoFundacao: '',
    titulos: '',
    historia: '',
    estadio: '',
    fotoClube: '',
    atletas: []
  });

  const [newAtleta, setNewAtleta] = useState({
    nome: '',
    posicao: '',
    numero: '',
    foto: ''
  });

  // ✅ ESTADO PARA EDIÇÃO DE ATLETA
  const [editingAtleta, setEditingAtleta] = useState(null);

  const filteredClubes = clubes.filter(clube =>
    clube.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    clube.cidade.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Função para selecionar foto do clube
  const handleSelectClubePhoto = async () => {
    Alert.alert(
      'Selecionar Foto',
      'Escolha uma opção:',
      [
        {
          text: 'Galeria',
          onPress: async () => {
            setIsUploading(true);
            const uri = await pickImageFromGallery();
            console.log('📷 [CLUBE] URI da imagem:', uri);
            
            if (uri) {
              try {
                const base64 = await compressAndConvertToBase64(uri, 800, 0.7);
                const size = getBase64Size(base64);
                
                console.log('📊 [CLUBE] Tamanho:', formatBytes(size));
                console.log('✅ [CLUBE] Base64 (100 chars):', base64.substring(0, 100));
                
                if (size > 1 * 1024 * 1024) {
                  Alert.alert('Erro', `Imagem muito grande (${formatBytes(size)}). Tente uma imagem menor.`);
                } else {
                  setFormData({...formData, fotoClube: base64});
                  console.log('✅ [CLUBE] Foto salva no formData!');
                  Alert.alert('Sucesso', 'Imagem carregada!');
                }
              } catch (error) {
                console.error('❌ [CLUBE] Erro ao processar:', error);
                Alert.alert('Erro', 'Erro ao processar imagem.');
              }
            } else {
              console.log('❌ [CLUBE] Nenhuma URI retornada');
            }
            setIsUploading(false);
          }
        },
        {
          text: 'Câmera',
          onPress: async () => {
            setIsUploading(true);
            const uri = await takePhoto();
            console.log('📷 [CLUBE-CAM] URI:', uri);
            
            if (uri) {
              try {
                const base64 = await compressAndConvertToBase64(uri, 800, 0.7);
                const size = getBase64Size(base64);
                
                console.log('📊 [CLUBE-CAM] Tamanho:', formatBytes(size));
                
                if (size > 1 * 1024 * 1024) {
                  Alert.alert('Erro', `Imagem muito grande (${formatBytes(size)}). Tente uma imagem menor.`);
                } else {
                  setFormData({...formData, fotoClube: base64});
                  console.log('✅ [CLUBE-CAM] Foto salva!');
                  Alert.alert('Sucesso', 'Foto tirada!');
                }
              } catch (error) {
                console.error('❌ [CLUBE-CAM] Erro:', error);
                Alert.alert('Erro', 'Erro ao processar foto.');
              }
            } else {
              console.log('❌ [CLUBE-CAM] Nenhuma URI');
            }
            setIsUploading(false);
          }
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  // Função para selecionar foto do atleta
  const handleSelectAtletaPhoto = async () => {
    Alert.alert(
      'Selecionar Foto do Atleta',
      'Escolha uma opção:',
      [
        {
          text: 'Galeria',
          onPress: async () => {
            setIsUploading(true);
            const uri = await pickImageFromGallery();
            
            console.log('🔍 [ATLETA] URI da foto:', uri);
            
            if (uri) {
              try {
                const base64 = await compressAndConvertToBase64(uri, 400, 0.6);
                const size = getBase64Size(base64);
                
                console.log('📊 [ATLETA] Tamanho:', formatBytes(size));
                console.log('✅ [ATLETA] Base64 (100 chars):', base64.substring(0, 100));
                
                if (size > 500 * 1024) {
                  Alert.alert('Erro', `Imagem muito grande (${formatBytes(size)}). Tente uma imagem menor.`);
                } else {
                  const novoAtleta = {...newAtleta, foto: base64};
                  setNewAtleta(novoAtleta);
                  console.log('✅ [ATLETA] Foto salva em newAtleta!');
                  console.log('🔍 [ATLETA] newAtleta.foto existe?', novoAtleta.foto ? 'SIM' : 'NÃO');
                  Alert.alert('Sucesso', 'Imagem carregada!');
                }
              } catch (error) {
                console.error('❌ [ATLETA] Erro ao processar:', error);
                Alert.alert('Erro', 'Erro ao processar imagem.');
              }
            } else {
              console.log('❌ [ATLETA] Nenhuma URI retornada');
            }
            setIsUploading(false);
          }
        },
        {
          text: 'Câmera',
          onPress: async () => {
            setIsUploading(true);
            const uri = await takePhoto();
            
            console.log('🔍 [ATLETA-CAM] URI:', uri);
            
            if (uri) {
              try {
                const base64 = await compressAndConvertToBase64(uri, 400, 0.6);
                const size = getBase64Size(base64);
                
                console.log('📊 [ATLETA-CAM] Tamanho:', formatBytes(size));
                
                if (size > 500 * 1024) {
                  Alert.alert('Erro', `Imagem muito grande (${formatBytes(size)}). Tente uma imagem menor.`);
                } else {
                  setNewAtleta({...newAtleta, foto: base64});
                  console.log('✅ [ATLETA-CAM] Foto salva!');
                  Alert.alert('Sucesso', 'Foto tirada!');
                }
              } catch (error) {
                console.error('❌ [ATLETA-CAM] Erro:', error);
                Alert.alert('Erro', 'Erro ao processar foto.');
              }
            } else {
              console.log('❌ [ATLETA-CAM] Nenhuma URI');
            }
            setIsUploading(false);
          }
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const handleAddAtleta = () => {
    console.log('🏃 ========== ADICIONANDO ATLETA ==========');
    console.log('📋 newAtleta completo:', newAtleta);
    console.log('📸 newAtleta.foto existe?', newAtleta.foto ? 'SIM' : 'NÃO');
    console.log('📸 newAtleta.foto (primeiros 100):', newAtleta.foto?.substring(0, 100) || 'VAZIO');
    
    if (!newAtleta.nome || !newAtleta.posicao) {
      Alert.alert('Erro', 'Nome e posição são obrigatórios');
      return;
    }

    // ✅ SE ESTIVER EDITANDO, ATUALIZA O ATLETA EXISTENTE
    if (editingAtleta) {
      setFormData(prev => ({
        ...prev,
        atletas: prev.atletas.map(atleta => 
          atleta.id === editingAtleta.id 
            ? { ...newAtleta, id: editingAtleta.id } 
            : atleta
        )
      }));
      Alert.alert('Sucesso', 'Atleta atualizado!');
      setEditingAtleta(null);
    } else {
      // ✅ SENÃO, ADICIONA UM NOVO ATLETA
      const atletaComId = { ...newAtleta, id: Date.now() };
      console.log('✅ Atleta com ID criado');
      console.log('📸 atletaComId.foto existe?', atletaComId.foto ? 'SIM' : 'NÃO');

      setFormData(prev => {
        const novoFormData = {
          ...prev,
          atletas: [...prev.atletas, atletaComId]
        };
        console.log('📋 Total de atletas agora:', novoFormData.atletas.length);
        console.log('👤 Último atleta adicionado:', {
          nome: atletaComId.nome,
          temFoto: atletaComId.foto ? 'SIM' : 'NÃO'
        });
        return novoFormData;
      });

      Alert.alert('Sucesso', 'Atleta adicionado!');
    }

    setNewAtleta({
      nome: '',
      posicao: '',
      numero: '',
      foto: ''
    });

    console.log('========== FIM ADICIONAR/EDITAR ATLETA ==========');
  };

  // ✅ FUNÇÃO PARA EDITAR ATLETA COM SCROLL AUTOMÁTICO
  const handleEditAtleta = (atleta) => {
    console.log('✏️ Editando atleta:', atleta.nome);
    setEditingAtleta(atleta);
    setNewAtleta({
      nome: atleta.nome,
      posicao: atleta.posicao,
      numero: atleta.numero || '',
      foto: atleta.foto || ''
    });
    
    // ✅ ROLA PARA O FORMULÁRIO APÓS 100ms
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  // ✅ FUNÇÃO PARA CANCELAR EDIÇÃO DE ATLETA
  const handleCancelEditAtleta = () => {
    setEditingAtleta(null);
    setNewAtleta({
      nome: '',
      posicao: '',
      numero: '',
      foto: ''
    });
  };

  const handleRemoveAtleta = (atletaId) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja remover este atleta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          onPress: () => {
            setFormData(prev => ({
              ...prev,
              atletas: prev.atletas.filter(atleta => atleta.id !== atletaId)
            }));
            Alert.alert('Sucesso', 'Atleta removido!');
          },
          style: 'destructive'
        }
      ]
    );
  };

  const handleSubmit = async () => {
    if (!formData.nome || !formData.cidade || !formData.estado) {
      Alert.alert('Erro', 'Preencha os campos obrigatórios (nome, cidade e estado)');
      return;
    }

    console.log('💾 ========== SALVANDO CLUBE ==========');
    console.log('📋 Nome do clube:', formData.nome);
    console.log('📸 Clube tem foto?', formData.fotoClube ? 'SIM' : 'NÃO');
    console.log('👥 Total de atletas:', formData.atletas.length);
    
    // Verificar cada atleta
    formData.atletas.forEach((atleta, index) => {
      console.log(`\n👤 ATLETA ${index + 1}:`);
      console.log(`   Nome: ${atleta.nome}`);
      console.log(`   Posição: ${atleta.posicao}`);
      console.log(`   Número: ${atleta.numero || 'sem número'}`);
      console.log(`   Tem foto? ${atleta.foto ? 'SIM' : 'NÃO'}`);
      if (atleta.foto) {
        console.log(`   Foto (50 chars): ${atleta.foto.substring(0, 50)}...`);
      }
    });

    console.log('\n📤 Enviando para Firestore...');

    try {
      if (editingClube) {
        console.log('🔄 Modo: ATUALIZAR clube existente');
        const result = await updateClube(editingClube.id, formData);
        if (result.success) {
          console.log('✅ Clube atualizado com sucesso!');
          Alert.alert('Sucesso', 'Clube atualizado com sucesso!');
          setEditingClube(null);
        } else {
          console.error('❌ Erro ao atualizar:', result.error);
          Alert.alert('Erro', 'Erro ao atualizar clube. Tente novamente.');
        }
      } else {
        console.log('➕ Modo: ADICIONAR novo clube');
        const result = await addClube(formData);
        if (result.success) {
          console.log('✅ Clube adicionado! ID:', result.id);
          Alert.alert('Sucesso', 'Clube adicionado com sucesso!');
        } else {
          console.error('❌ Erro ao adicionar:', result.error);
          Alert.alert('Erro', 'Erro ao adicionar clube. Tente novamente.');
        }
      }

      setShowForm(false);
      resetForm();
      console.log('========== FIM SALVAR CLUBE ==========\n');
    } catch (error) {
      console.error('❌ ERRO CRÍTICO:', error);
      Alert.alert('Erro', 'Erro ao salvar clube. Tente novamente.');
    }
  };

  const handleEdit = (clube) => {
    console.log('✏️ Editando clube:', clube.nome);
    setEditingClube(clube);
    setFormData({
      nome: clube.nome || '',
      apelido: clube.apelido || '',
      cidade: clube.cidade || '',
      estado: clube.estado || '',
      anoFundacao: clube.anoFundacao || '',
      titulos: clube.titulos || '',
      historia: clube.historia || '',
      estadio: clube.estadio || '',
      fotoClube: clube.fotoClube || '',
      atletas: clube.atletas || []
    });
    console.log('📋 Atletas carregados:', clube.atletas?.length || 0);
    setShowForm(true);
  };

  const handleDelete = (id, nome) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir o clube "${nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          onPress: async () => {
            try {
              const result = await deleteClube(id);
              if (result.success) {
                Alert.alert('Sucesso', 'Clube excluído com sucesso!');
              } else {
                Alert.alert('Erro', 'Erro ao excluir clube. Tente novamente.');
              }
            } catch (error) {
              console.error('Erro ao excluir clube:', error);
              Alert.alert('Erro', 'Erro ao excluir clube. Tente novamente.');
            }
          }, 
          style: 'destructive' 
        }
      ]
    );
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      apelido: '',
      cidade: '',
      estado: '',
      anoFundacao: '',
      titulos: '',
      historia: '',
      estadio: '',
      fotoClube: '',
      atletas: []
    });
    setNewAtleta({
      nome: '',
      posicao: '',
      numero: '',
      foto: ''
    });
    setEditingAtleta(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingClube(null);
    resetForm();
  };

  return (
    <ScrollView ref={scrollViewRef} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <FontAwesome5 name="users" size={24} color="#667eea" />
          <Text style={styles.headerTitle}>Gerenciar Clubes</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(true)}>
          <FontAwesome5 name="plus" size={16} color="#fff" />
          <Text style={styles.addButtonText}>Adicionar</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <FontAwesome5 name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar clubes..."
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      </View>

      {/* Form */}
      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            {editingClube ? 'Editar Clube' : 'Adicionar Novo Clube'}
          </Text>
          
          {/* Foto do Clube */}
          <View style={styles.photoSection}>
            <Text style={styles.label}>Foto do Clube</Text>
            <View style={styles.photoContainer}>
              {formData.fotoClube && (
                <View style={styles.photoPreview}>
                  <Image source={{ uri: formData.fotoClube }} style={styles.photoImage} />
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => setFormData({...formData, fotoClube: ''})}
                  >
                    <FontAwesome5 name="times" size={12} color="#fff" />
                  </TouchableOpacity>
                </View>
              )}
              <TouchableOpacity 
                style={styles.photoButton}
                onPress={handleSelectClubePhoto}
                disabled={isUploading}
              >
                {isUploading ? (
                  <ActivityIndicator size="small" color="#667eea" />
                ) : (
                  <>
                    <FontAwesome5 name="camera" size={16} color="#667eea" />
                    <Text style={styles.photoButtonText}>
                      {formData.fotoClube ? 'Alterar Foto' : 'Selecionar Foto'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Campos do formulário */}
          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.label}>Nome do Clube *</Text>
              <TextInput
                style={styles.input}
                value={formData.nome}
                onChangeText={(text) => setFormData({...formData, nome: text})}
                placeholder="Ex: Flamengo"
              />
            </View>
            
            <View style={styles.formField}>
              <Text style={styles.label}>Apelido</Text>
              <TextInput
                style={styles.input}
                value={formData.apelido}
                onChangeText={(text) => setFormData({...formData, apelido: text})}
                placeholder="Ex: Mengão"
              />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.label}>Cidade *</Text>
              <TextInput
                style={styles.input}
                value={formData.cidade}
                onChangeText={(text) => setFormData({...formData, cidade: text})}
                placeholder="Ex: Rio de Janeiro"
              />
            </View>
            
            <View style={styles.formField}>
              <Text style={styles.label}>Estado *</Text>
              <TextInput
                style={styles.input}
                value={formData.estado}
                onChangeText={(text) => setFormData({...formData, estado: text})}
                placeholder="Ex: RJ"
              />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={styles.formField}>
              <Text style={styles.label}>Ano de Fundação</Text>
              <TextInput
                style={styles.input}
                value={formData.anoFundacao}
                onChangeText={(text) => setFormData({...formData, anoFundacao: text})}
                placeholder="Ex: 1895"
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.formField}>
              <Text style={styles.label}>Número de Títulos</Text>
              <TextInput
                style={styles.input}
                value={formData.titulos}
                onChangeText={(text) => setFormData({...formData, titulos: text})}
                placeholder="Ex: 10"
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Estádio</Text>
            <TextInput
              style={styles.input}
              value={formData.estadio}
              onChangeText={(text) => setFormData({...formData, estadio: text})}
              placeholder="Ex: Maracanã"
            />
          </View>
          
          <View style={styles.formField}>
            <Text style={styles.label}>História</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.historia}
              onChangeText={(text) => setFormData({...formData, historia: text})}
              placeholder="Breve história do clube..."
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Seção de Atletas */}
          <View style={styles.atletasSection}>
            <Text style={styles.sectionTitle}>👥 Atletas da Temporada</Text>
            
            {/* Lista de Atletas */}
            {formData.atletas.length > 0 && (
              <View style={styles.atletasList}>
                <Text style={styles.subsectionTitle}>Atletas Cadastrados:</Text>
                {formData.atletas.map((atleta) => (
                  <View key={atleta.id} style={styles.atletaCard}>
                    {atleta.foto ? (
                      <Image source={{ uri: atleta.foto }} style={styles.atletaFoto} />
                    ) : (
                      <View style={[styles.atletaFoto, { backgroundColor: '#f0f0f0', alignItems: 'center', justifyContent: 'center' }]}>
                        <FontAwesome5 name="user" size={20} color="#ccc" />
                      </View>
                    )}
                    <View style={styles.atletaInfo}>
                      <Text style={styles.atletaNome}>{atleta.nome}</Text>
                      {atleta.numero && (
                        <Text style={styles.atletaNumero}>#{atleta.numero}</Text>
                      )}
                      <Text style={styles.atletaPosicao}>{atleta.posicao}</Text>
                    </View>
                    <View style={styles.atletaActions}>
                      {/* ✅ BOTÃO DE EDITAR ATLETA */}
                      <TouchableOpacity
                        style={styles.editAtletaButton}
                        onPress={() => handleEditAtleta(atleta)}
                      >
                        <FontAwesome5 name="edit" size={14} color="#007bff" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.removeAtletaButton}
                        onPress={() => handleRemoveAtleta(atleta.id)}
                      >
                        <FontAwesome5 name="trash" size={14} color="#dc3545" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Formulário para adicionar/editar atleta */}
            <View style={styles.addAtletaCard}>
              {/* ✅ INDICADOR DE MODO EDIÇÃO */}
              {editingAtleta && (
                <View style={styles.editingBanner}>
                  <FontAwesome5 name="edit" size={14} color="#007bff" />
                  <Text style={styles.editingText}>Editando: {editingAtleta.nome}</Text>
                  <TouchableOpacity onPress={handleCancelEditAtleta}>
                    <FontAwesome5 name="times-circle" size={16} color="#dc3545" />
                  </TouchableOpacity>
                </View>
              )}
              
              <Text style={styles.subsectionTitle}>
                {editingAtleta ? 'Editar Atleta' : 'Adicionar Novo Atleta'}
              </Text>
              
              {/* Foto do Atleta */}
              {newAtleta.foto && (
                <View style={styles.atletaPhotoPreview}>
                  <Image source={{ uri: newAtleta.foto }} style={styles.atletaPhotoImage} />
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => {
                      console.log('🗑️ Removendo foto do atleta');
                      setNewAtleta({...newAtleta, foto: ''});
                    }}
                  >
                    <FontAwesome5 name="times" size={10} color="#fff" />
                  </TouchableOpacity>
                </View>
              )}
              
              <View style={styles.atletaFormRow}>
                <View style={styles.formField}>
                  <Text style={styles.label}>Nome do Atleta *</Text>
                  <TextInput
                    style={styles.input}
                    value={newAtleta.nome}
                    onChangeText={(text) => setNewAtleta({...newAtleta, nome: text})}
                    placeholder="Ex: João Silva"
                  />
                </View>
                
                <View style={styles.formField}>
                  <Text style={styles.label}>Posição *</Text>
                  <TextInput
                    style={styles.input}
                    value={newAtleta.posicao}
                    onChangeText={(text) => setNewAtleta({...newAtleta, posicao: text})}
                    placeholder="Ex: Atacante"
                  />
                </View>
              </View>
              
              <View style={styles.atletaFormRow}>
                <View style={styles.formField}>
                  <Text style={styles.label}>Número</Text>
                  <TextInput
                    style={styles.input}
                    value={newAtleta.numero}
                    onChangeText={(text) => setNewAtleta({...newAtleta, numero: text})}
                    placeholder="Ex: 10"
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={styles.formField}>
                  <Text style={styles.label}>Foto do Atleta</Text>
                  <TouchableOpacity 
                    style={styles.photoButtonSmall}
                    onPress={handleSelectAtletaPhoto}
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <ActivityIndicator size="small" color="#667eea" />
                    ) : (
                      <>
                        <FontAwesome5 name="camera" size={14} color="#667eea" />
                        <Text style={styles.photoButtonText}>
                          {newAtleta.foto ? 'Alterar' : 'Foto'}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
              
              <View style={styles.atletaFormActions}>
                <TouchableOpacity
                  style={styles.addAtletaButton}
                  onPress={handleAddAtleta}
                >
                  <FontAwesome5 name={editingAtleta ? "check" : "user-plus"} size={16} color="#fff" />
                  <Text style={styles.addAtletaButtonText}>
                    {editingAtleta ? 'Salvar Alterações' : 'Adicionar Atleta'}
                  </Text>
                </TouchableOpacity>
                
                {/* ✅ BOTÃO CANCELAR EDIÇÃO */}
                {editingAtleta && (
                  <TouchableOpacity
                    style={styles.cancelAtletaButton}
                    onPress={handleCancelEditAtleta}
                  >
                    <FontAwesome5 name="times" size={16} color="#fff" />
                    <Text style={styles.cancelAtletaButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
          
          <View style={styles.formActions}>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>
                {editingClube ? 'Atualizar' : 'Adicionar'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Clubes List - ✅ SÓ MOSTRA SE NÃO ESTIVER NO FORMULÁRIO */}
      {!showForm && (
        <View style={styles.clubesContainer}>
          {filteredClubes.length > 0 ? (
          filteredClubes.map((clube) => (
            <View key={clube.id} style={styles.clubeCard}>
              <View style={styles.clubeHeader}>
                {clube.fotoClube && (
                  <Image source={{ uri: clube.fotoClube }} style={styles.clubeImage} />
                )}
                <View style={styles.clubeInfo}>
                  <Text style={styles.clubeName}>{clube.nome}</Text>
                  {clube.apelido && (
                    <Text style={styles.clubeNickname}>"{clube.apelido}"</Text>
                  )}
                  <Text style={styles.clubeLocation}>
                    <FontAwesome5 name="map-marker-alt" size={12} color="#666" />
                    {' '}{clube.cidade}, {clube.estado}
                  </Text>
                </View>
                <View style={styles.clubeActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEdit(clube)}
                  >
                    <FontAwesome5 name="edit" size={16} color="#007bff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDelete(clube.id, clube.nome)}
                  >
                    <FontAwesome5 name="trash" size={16} color="#dc3545" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.clubeDetails}>
                {clube.anoFundacao && (
                  <View style={styles.detailItem}>
                    <FontAwesome5 name="calendar-alt" size={14} color="#666" />
                    <Text style={styles.detailText}>Fundado em {clube.anoFundacao}</Text>
                  </View>
                )}
                {clube.titulos && (
                  <View style={styles.detailItem}>
                    <FontAwesome5 name="trophy" size={14} color="#ffd700" />
                    <Text style={styles.detailText}>{clube.titulos} título(s)</Text>
                  </View>
                )}
                {clube.atletas && clube.atletas.length > 0 && (
                  <View style={styles.detailItem}>
                    <FontAwesome5 name="users" size={14} color="#007bff" />
                    <Text style={styles.detailText}>{clube.atletas.length} atleta(s)</Text>
                  </View>
                )}
              </View>

              {clube.historia && (
                <View style={styles.historiaContainer}>
                  <Text style={styles.historiaText}>{clube.historia}</Text>
                </View>
              )}

              {clube.estadio && (
                <View style={styles.estadioContainer}>
                  <Text style={styles.estadioText}>Estádio: {clube.estadio}</Text>
                </View>
              )}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <FontAwesome5 name="users" size={48} color="#ccc" />
            <Text style={styles.emptyText}>
              {searchTerm ? 'Nenhum clube encontrado' : 'Nenhum clube cadastrado'}
            </Text>
          </View>
        )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#fff', padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  addButton: { backgroundColor: '#667eea', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  addButtonText: { color: '#fff', fontWeight: '600' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', margin: 16, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd' },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 16, marginLeft: 8 },
  formCard: { backgroundColor: '#fff', margin: 16, padding: 16, borderRadius: 12, elevation: 2 },
  formTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  photoSection: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' },
  photoContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  photoPreview: { position: 'relative' },
  photoImage: { width: 80, height: 80, borderRadius: 8, borderWidth: 2, borderColor: '#ddd' },
  removePhotoButton: { position: 'absolute', top: -8, right: -8, backgroundColor: '#dc3545', borderRadius: 12, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  photoButton: { borderWidth: 1, borderColor: '#667eea', borderStyle: 'dashed', padding: 12, borderRadius: 8, alignItems: 'center', flexDirection: 'row', gap: 8 },
  photoButtonSmall: { borderWidth: 1, borderColor: '#667eea', borderStyle: 'dashed', padding: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', gap: 6 },
  photoButtonText: { color: '#667eea', fontWeight: '500' },
  formRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  formField: { flex: 1 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#f8f9fa' },
  textArea: { height: 80, textAlignVertical: 'top' },
  atletasSection: { marginTop: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#eee' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  subsectionTitle: { fontSize: 14, fontWeight: '600', marginBottom: 12, color: '#333' },
  atletasList: { marginBottom: 16 },
  atletaCard: { backgroundColor: '#f8f9fa', padding: 12, borderRadius: 8, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
  atletaFoto: { width: 50, height: 50, borderRadius: 25, marginRight: 12, borderWidth: 2, borderColor: '#667eea' },
  atletaInfo: { flex: 1 },
  atletaNome: { fontSize: 16, fontWeight: '600', color: '#333' },
  atletaNumero: { fontSize: 14, color: '#666', marginTop: 2 },
  atletaPosicao: { fontSize: 14, color: '#666', marginTop: 2 },
  // ✅ ESTILOS DOS BOTÕES DE AÇÃO DO ATLETA
  atletaActions: { flexDirection: 'row', gap: 8 },
  editAtletaButton: { padding: 8, backgroundColor: '#e3f2fd', borderRadius: 6 },
  removeAtletaButton: { padding: 8, backgroundColor: '#ffebee', borderRadius: 6 },
  addAtletaCard: { backgroundColor: '#f8f9fa', padding: 16, borderRadius: 8, borderWidth: 1, borderColor: '#ddd' },
  // ✅ BANNER DE EDIÇÃO
  editingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#e3f2fd',
    padding: 10,
    borderRadius: 6,
    marginBottom: 12,
  },
  editingText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#007bff',
  },
  atletaPhotoPreview: { alignSelf: 'center', marginBottom: 12, position: 'relative' },
  atletaPhotoImage: { width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: '#667eea' },
  atletaFormRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  // ✅ CONTAINER DOS BOTÕES DO ATLETA
  atletaFormActions: { gap: 10 },
  addAtletaButton: { backgroundColor: '#667eea', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 },
  addAtletaButtonText: { color: '#fff', fontWeight: '600' },
  // ✅ BOTÃO CANCELAR EDIÇÃO
  cancelAtletaButton: { backgroundColor: '#6c757d', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 },
  cancelAtletaButtonText: { color: '#fff', fontWeight: '600' },
  formActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
  submitButton: { flex: 1, backgroundColor: '#28a745', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  submitButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  cancelButton: { flex: 1, backgroundColor: '#6c757d', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  cancelButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  clubesContainer: { padding: 16 },
  clubeCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  clubeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  clubeImage: { width: 60, height: 60, borderRadius: 8, marginRight: 12 },
  clubeInfo: { flex: 1 },
  clubeName: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  clubeNickname: { fontSize: 14, color: '#666', fontStyle: 'italic', marginBottom: 4 },
  clubeLocation: { fontSize: 14, color: '#666' },
  clubeActions: { flexDirection: 'row', gap: 8 },
  actionButton: { padding: 8, borderRadius: 6, backgroundColor: '#f8f9fa' },
  clubeDetails: { marginBottom: 12 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  detailText: { fontSize: 14, color: '#666' },
  historiaContainer: { backgroundColor: '#f8f9fa', padding: 12, borderRadius: 8, marginBottom: 12 },
  historiaText: { fontSize: 14, color: '#666', lineHeight: 20 },
  estadioContainer: { backgroundColor: '#e9ecef', padding: 8, borderRadius: 6 },
  estadioText: { fontSize: 14, color: '#333', fontWeight: '500' },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 16, color: '#666', marginTop: 16, textAlign: 'center' },
});

export default AdminClubes;