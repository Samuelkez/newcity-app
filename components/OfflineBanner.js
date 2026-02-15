import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';

const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // ✅ SOLUÇÃO: Usar NetInfo DIRETAMENTE sem Context
    const unsubscribe = NetInfo.addEventListener(state => {
      // Considera offline se não está conectado OU internet não está alcançável
      const offline = !state.isConnected || state.isInternetReachable === false;
      setIsOffline(offline);
    });

    return () => unsubscribe();
  }, []);

  // Não mostra nada se está online
  if (!isOffline) {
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