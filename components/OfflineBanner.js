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
    <NetworkProvider> {/* ✅ PROVIDER DE REDE ENVOLVENDO TUDO */}
      <AuthProvider>
        <DataProvider>
          <NavigationContainer>
            <Stack.Navigator initialRouteName="Home">

              {/* Telas públicas*/}
              <Stack.Screen
                name="Home"
                component={Home}
                options={{ title: "NewCity" }}
              />

              <Stack.Screen
                name="Clubes"
                component={Clubes}
                options={{ title: "Clubes Cadastrados" }}
              />

              <Stack.Screen
                name="ClubeDetalhes"
                component={ClubeDetalhes}
                options={{ title: "Detalhes do Clube" }}
              />

              <Stack.Screen
                name="Placar"
                component={Placar}
                options={{ title: "Jogos / Placares" }}
              />

              <Stack.Screen
                name="JogoDetalhes"
                component={JogoDetalhes}
                options={{ title: "Detalhes do Jogo" }}
              />

              <Stack.Screen
                name="Calendario"
                component={Calendario}
                options={{ title: "Calendário de Jogos" }}
              />

              <Stack.Screen
                name="Configuracoes"
                component={Configuracoes}
                options={{ title: "Configurações" }}
              />

              {/* Telas de administração */}
              <Stack.Screen
                name="AdminDashboard"
                component={AdminDashboard}
                options={{ title: "Painel do Administrador" }}
              />
              
              <Stack.Screen
                name="AdminLogin"
                component={Login}
                options={{ title: "Login do Administrador" }}
              />

              <Stack.Screen
                name="AdminClubes"
                component={AdminClubes}
                options={{ title: "Gerenciar Clubes" }}
              />

              <Stack.Screen
                name="AdminCalendario"
                component={AdminCalendario}
                options={{ title: "Gerenciar Calendário" }}
              />

              <Stack.Screen
                name="AdminPlacar"
                component={AdminPlacar}
                options={{ title: "Gerenciar Placares" }}
              />

              <Stack.Screen
                name="AdminPatrocinadores"
                component={AdminPatrocinadores}
                options={{ title: "Gerenciar Patrocinadores" }}
              />

            </Stack.Navigator>
          </NavigationContainer>
        </DataProvider>
      </AuthProvider>
    </NetworkProvider>
  );
}                       