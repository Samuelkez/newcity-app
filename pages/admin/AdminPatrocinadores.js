import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Image, Alert, ActivityIndicator, Linking } from 'react-native';
import { useData } from '../../contexts/DataContext';
import { FontAwesome5 } from '@expo/vector-icons';
import { pickImageFromGallery, takePhoto, compressAndConvertToBase64, getBase64Size, formatBytes } from '../../utils/imageUtils';

const AdminPatrocinadores = () => {
  const { patrocinadores, addPatrocinador, updatePatrocinador, deletePatrocinador } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPatrocinador, setEditingPatrocinador] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    link: '',
    logo: ''
  });

  const filteredPatrocinadores = patrocinadores.filter(patrocinador =>
    patrocinador.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Função para selecionar logo
  const handleSelectLogo = async () => {
    Alert.alert(
      'Selecionar Logo',
      'Escolha uma opção:',
      [
        {
          text: 'Galeria',
          onPress: async () => {
            setIsUploading(true);
            const uri = await pickImageFromGallery();
            
            if (uri) {
              try {
                const base64 = await compressAndConvertToBase64(uri, 600, 0.7);
                const size = getBase64Size(base64);
                
                if (size > 800 * 1024) {
                  Alert.alert('Erro', `Imagem muito grande (${formatBytes(size)}). Tente uma imagem menor.`);
                } else {
                  setFormData({...formData, logo: base64});
                  Alert.alert('Sucesso', 'Logo carregada!');
                }
              } catch (error) {
                console.error('Erro ao processar:', error);
                Alert.alert('Erro', 'Erro ao processar imagem.');
              }
            }
            setIsUploading(false);
          }
        },
        {
          text: 'Câmera',
          onPress: async () => {
            setIsUploading(true);
            const uri = await takePhoto();
            
            if (uri) {
              try {
                const base64 = await compressAndConvertToBase64(uri, 600, 0.7);
                const size = getBase64Size(base64);
                
                if (size > 800 * 1024) {
                  Alert.alert('Erro', `Imagem muito grande (${formatBytes(size)}). Tente uma imagem menor.`);
                } else {
                  setFormData({...formData, logo: base64});
                  Alert.alert('Sucesso', 'Foto tirada!');
                }
              } catch (error) {
                console.error('Erro:', error);
                Alert.alert('Erro', 'Erro ao processar foto.');
              }
            }
            setIsUploading(false);
          }
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const handleSubmit = async () => {
    if (!formData.nome) {
      Alert.alert('Erro', 'Preencha o nome do patrocinador');
      return;
    }

    try {
      if (editingPatrocinador) {
        const result = await updatePatrocinador(editingPatrocinador.id, formData);
        if (result.success) {
          Alert.alert('Sucesso', 'Patrocinador atualizado com sucesso!');
          setEditingPatrocinador(null);
        }
      } else {
        const result = await addPatrocinador(formData);
        if (result.success) {
          Alert.alert('Sucesso', 'Patrocinador adicionado com sucesso!');
        }
      }

      setShowForm(false);
      resetForm();
    } catch (error) {
      Alert.alert('Erro', 'Erro ao salvar patrocinador. Tente novamente.');
    }
  };

  const handleEdit = (patrocinador) => {
    setEditingPatrocinador(patrocinador);
    setFormData({
      nome: patrocinador.nome || '',
      link: patrocinador.link || '',
      logo: patrocinador.logo || ''
    });
    setShowForm(true);
  };

  const handleDelete = (id, nome) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir "${nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          onPress: async () => {
            try {
              const result = await deletePatrocinador(id);
              if (result.success) {
                Alert.alert('Sucesso', 'Patrocinador excluído com sucesso!');
              }
            } catch (error) {
              Alert.alert('Erro', 'Erro ao excluir patrocinador.');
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
      link: '',
      logo: ''
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingPatrocinador(null);
    resetForm();
  };

  const handleOpenLink = (link) => {
    if (link) {
      // Adiciona https:// se não tiver
      const url = link.startsWith('http') ? link : `https://${link}`;
      Linking.openURL(url).catch(() => {
        Alert.alert('Erro', 'Não foi possível abrir o link');
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <FontAwesome5 name="handshake" size={24} color="#667eea" />
          <Text style={styles.headerTitle}>Gerenciar Patrocinadores</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(true)}>
          <FontAwesome5 name="plus" size={16} color="#fff" />
          <Text style={styles.addButtonText}>Adicionar</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar - só mostra se não estiver no formulário */}
      {!showForm && (
        <View style={styles.searchContainer}>
          <FontAwesome5 name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar patrocinadores..."
            placeholderTextColor="#999"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
      )}

      {/* Form */}
      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            {editingPatrocinador ? 'Editar Patrocinador' : 'Adicionar Novo Patrocinador'}
          </Text>
          
          {/* Logo */}
          <View style={styles.photoSection}>
            <Text style={styles.label}>Logo do Patrocinador</Text>
            <View style={styles.photoContainer}>
              {formData.logo && (
                <View style={styles.photoPreview}>
                  <Image source={{ uri: formData.logo }} style={styles.photoImage} />
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => setFormData({...formData, logo: ''})}
                  >
                    <FontAwesome5 name="times" size={12} color="#fff" />
                  </TouchableOpacity>
                </View>
              )}
              <TouchableOpacity 
                style={styles.photoButton}
                onPress={handleSelectLogo}
                disabled={isUploading}
              >
                {isUploading ? (
                  <ActivityIndicator size="small" color="#667eea" />
                ) : (
                  <>
                    <FontAwesome5 name="camera" size={16} color="#667eea" />
                    <Text style={styles.photoButtonText}>
                      {formData.logo ? 'Alterar Logo' : 'Selecionar Logo'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Nome */}
          <View style={styles.formField}>
            <Text style={styles.label}>Nome/Empresa *</Text>
            <TextInput
              style={styles.input}
              value={formData.nome}
              onChangeText={(text) => setFormData({...formData, nome: text})}
              placeholder="Ex: Mercado Silva"
              placeholderTextColor="#999"
            />
          </View>

          {/* Link */}
          <View style={styles.formField}>
            <Text style={styles.label}>Link (opcional)</Text>
            <TextInput
              style={styles.input}
              value={formData.link}
              onChangeText={(text) => setFormData({...formData, link: text})}
              placeholder="instagram.com/mercadosilva"
              placeholderTextColor="#999"
              keyboardType="url"
              autoCapitalize="none"
            />
            <Text style={styles.helpText}>Instagram, site, WhatsApp, etc.</Text>
          </View>
          
          <View style={styles.formActions}>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>
                {editingPatrocinador ? 'Atualizar' : 'Adicionar'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Lista de Patrocinadores - só mostra se não estiver no formulário */}
      {!showForm && (
        <View style={styles.patrocinadoresContainer}>
          {filteredPatrocinadores.length > 0 ? (
            filteredPatrocinadores.map((patrocinador) => (
              <View key={patrocinador.id} style={styles.patrocinadorCard}>
                <View style={styles.patrocinadorHeader}>
                  {patrocinador.logo && (
                    <Image source={{ uri: patrocinador.logo }} style={styles.patrocinadorLogo} />
                  )}
                  <View style={styles.patrocinadorInfo}>
                    <Text style={styles.patrocinadorNome}>{patrocinador.nome}</Text>
                    {patrocinador.link && (
                      <TouchableOpacity onPress={() => handleOpenLink(patrocinador.link)}>
                        <Text style={styles.patrocinadorLink}>
                          <FontAwesome5 name="external-link-alt" size={12} color="#667eea" />
                          {' '}{patrocinador.link}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={styles.patrocinadorActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleEdit(patrocinador)}
                    >
                      <FontAwesome5 name="edit" size={16} color="#007bff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDelete(patrocinador.id, patrocinador.nome)}
                    >
                      <FontAwesome5 name="trash" size={16} color="#dc3545" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <FontAwesome5 name="handshake" size={48} color="#ccc" />
              <Text style={styles.emptyText}>
                {searchTerm ? 'Nenhum patrocinador encontrado' : 'Nenhum patrocinador cadastrado'}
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
  photoImage: { width: 100, height: 100, borderRadius: 8, borderWidth: 2, borderColor: '#ddd' },
  removePhotoButton: { position: 'absolute', top: -8, right: -8, backgroundColor: '#dc3545', borderRadius: 12, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  photoButton: { borderWidth: 1, borderColor: '#667eea', borderStyle: 'dashed', padding: 12, borderRadius: 8, alignItems: 'center', flexDirection: 'row', gap: 8 },
  photoButtonText: { color: '#667eea', fontWeight: '500' },
  formField: { marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#f8f9fa' },
  helpText: { fontSize: 12, color: '#999', marginTop: 4, fontStyle: 'italic' },
  formActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
  submitButton: { flex: 1, backgroundColor: '#28a745', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  submitButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  cancelButton: { flex: 1, backgroundColor: '#6c757d', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  cancelButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  patrocinadoresContainer: { padding: 16 },
  patrocinadorCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  patrocinadorHeader: { flexDirection: 'row', alignItems: 'center' },
  patrocinadorLogo: { width: 80, height: 80, borderRadius: 8, marginRight: 12, borderWidth: 1, borderColor: '#ddd' },
  patrocinadorInfo: { flex: 1 },
  patrocinadorNome: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 6 },
  patrocinadorLink: { fontSize: 13, color: '#667eea', marginTop: 4 },
  patrocinadorActions: { flexDirection: 'row', gap: 8 },
  actionButton: { padding: 8, borderRadius: 6, backgroundColor: '#f8f9fa' },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 16, color: '#666', marginTop: 16, textAlign: 'center' },
});

export default AdminPatrocinadores;