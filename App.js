import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

// Importar os Providers
import { AuthProvider } from "./contexts/AuthContext";
import { DataProvider } from "./contexts/DataContext";
import { NetworkProvider } from "./contexts/NetworkContext"; // ✅ NOVO PROVIDER

// Telas Públicas
import Home from "./pages/public/Home";
import Clubes from "./pages/public/Clubes";
import ClubeDetalhes from "./pages/public/ClubeDetalhes";
import Placar from "./pages/public/Placar";
import JogoDetalhes from "./pages/public/JogoDetalhes";
import Calendario from "./pages/public/Calendario";
import Configuracoes from "./pages/public/Configuracoes";

// Telas Admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import Login from "./pages/admin/AdminLogin";
import AdminClubes from "./pages/admin/AdminClubes";
import AdminCalendario from "./pages/admin/AdminCalendario";
import AdminPlacar from "./pages/admin/AdminPlacar";
import AdminPatrocinadores from "./pages/admin/AdminPatrocinadores";

const Stack = createStackNavigator();

export default function App() {
  return (
    <NetworkProvider> {/* ✅ PROVIDER DE REDE ENVOLVENDO TUDO */}
      <AuthProvider>
        <DataProvider>
          <NavigationContainer>
            <Stack.Navigator initialRouteName="Home">

              {/* Telas públicas */}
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