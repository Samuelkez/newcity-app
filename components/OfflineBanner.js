import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useNetwork } from '../contexts/NetworkContext';

const OfflineBanner = () => {
  const { isConnected, isInternetReachable } = useNetwork();

  // ✅ VALIDAÇÃO EXTRA - só renderiza se valores forem boolean válidos
  if (typeof isConnected !== 'boolean' || typeof isInternetReachable !== 'boolean') {
    return null;
  }

  // Se está conectado E a internet está alcançável, não mostra nada
  if (isConnected && isInternetReachable) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <FontAwesome5 name="wifi" size={16} color="#fff" style={styles.icon} />
      <Text style={styles.text}>
        Você está sem internet. Visualizando dados salvos anteriormente.
      </Text>
    </View>
  );
};

// ... resto do código igual
const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#ff9800',
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  icon: {
    marginRight: 12,
  },
  text: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    lineHeight: 18,
  },
});

export default OfflineBanner;