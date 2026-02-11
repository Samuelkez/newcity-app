import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useData } from '../../contexts/DataContext';
import { FontAwesome5 } from '@expo/vector-icons';
import OfflineBanner from '../../components/OfflineBanner'; // ✅ IMPORT DO BANNER

export default function Clubes() {
  const navigation = useNavigation();
  const { clubes } = useData();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClubes = clubes.filter(clube =>
    clube.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    clube.cidade.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (clube.apelido && clube.apelido.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleClubePress = (clube) => {
    navigation.navigate('ClubeDetalhes', { clube });
  };

  return (
    <ScrollView style={styles.container}>
      <OfflineBanner /> {/* ✅ BANNER OFFLINE */}
      
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <FontAwesome5 name="search" size={16} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar clubes..."
          placeholderTextColor="#999"
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      </View>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {filteredClubes.length} {filteredClubes.length === 1 ? 'Clube' : 'Clubes'}
        </Text>
        <Text style={styles.headerSubtitle}>Toque para ver detalhes</Text>
      </View>

      {/* Clubes List */}
      <View style={styles.clubesContainer}>
        {filteredClubes.length > 0 ? (
          filteredClubes.map((clube) => (
            <TouchableOpacity
              key={clube.id}
              style={styles.clubeCard}
              onPress={() => handleClubePress(clube)}
              activeOpacity={0.7}
            >
              <View style={styles.clubeContent}>
                {clube.fotoClube ? (
                  <Image source={{ uri: clube.fotoClube }} style={styles.clubeEscudo} />
                ) : (
                  <View style={styles.clubeEscudoPlaceholder}>
                    <FontAwesome5 name="shield-alt" size={30} color="#ccc" />
                  </View>
                )}

                <View style={styles.clubeInfo}>
                  <Text style={styles.clubeNome}>{clube.nome}</Text>
                  
                  {clube.apelido && (
                    <Text style={styles.clubeApelido}>"{clube.apelido}"</Text>
                  )}

                  <View style={styles.clubeDetalhes}>
                    <View style={styles.detalheItem}>
                      <FontAwesome5 name="map-marker-alt" size={12} color="#666" />
                      <Text style={styles.detalheText}>
                        {clube.cidade}, {clube.estado}
                      </Text>
                    </View>

                    {clube.anoFundacao && (
                      <View style={styles.detalheItem}>
                        <FontAwesome5 name="calendar-alt" size={12} color="#666" />
                        <Text style={styles.detalheText}>
                          Fundado em {clube.anoFundacao}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.clubeStats}>
                    {clube.atletas && clube.atletas.length > 0 && (
                      <View style={styles.statBadge}>
                        <FontAwesome5 name="users" size={12} color="#667eea" />
                        <Text style={styles.statText}>{clube.atletas.length} atletas</Text>
                      </View>
                    )}

                    {clube.titulos && (
                      <View style={styles.statBadge}>
                        <FontAwesome5 name="trophy" size={12} color="#ffd700" />
                        <Text style={styles.statText}>{clube.titulos} títulos</Text>
                      </View>
                    )}
                  </View>
                </View>

                <FontAwesome5 name="chevron-right" size={20} color="#ccc" />
              </View>

              {clube.historia && (
                <View style={styles.clubeHistoriaPreview}>
                  <Text style={styles.historiaPreviewText} numberOfLines={2}>
                    {clube.historia}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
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
    </ScrollView>
  );
}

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
  clubesContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  clubeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  clubeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  clubeEscudo: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 16,
  },
  clubeEscudoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  clubeInfo: {
    flex: 1,
  },
  clubeNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  clubeApelido: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  clubeDetalhes: {
    gap: 4,
    marginBottom: 8,
  },
  detalheItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detalheText: {
    fontSize: 12,
    color: '#666',
  },
  clubeStats: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  clubeHistoriaPreview: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  historiaPreviewText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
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