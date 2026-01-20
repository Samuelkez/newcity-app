import React, { createContext, useContext, useState, useEffect } from 'react';
import { getFirestore, collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { app } from '../firebaseConfig';

const DataContext = createContext();
const db = getFirestore(app);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData deve ser usado dentro de um DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [clubes, setClubes] = useState([]);
  const [placares, setPlacares] = useState([]);
  const [calendario, setCalendario] = useState([]);
  const [patrocinadores, setPatrocinadores] = useState([]); // ✅ NOVO ESTADO
  const [loading, setLoading] = useState(true);

  // Carregar dados do Firestore na inicialização
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      
      // Carregar clubes
      const clubesSnapshot = await getDocs(collection(db, 'clubes'));
      const clubesData = clubesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setClubes(clubesData);

      // Carregar placares
      const placaresSnapshot = await getDocs(collection(db, 'placares'));
      const placaresData = placaresSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPlacares(placaresData);

      // Carregar calendário
      const calendarioSnapshot = await getDocs(collection(db, 'calendario'));
      const calendarioData = calendarioSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCalendario(calendarioData);

      // ✅ CARREGAR PATROCINADORES
      const patrocinadoresSnapshot = await getDocs(collection(db, 'patrocinadores'));
      const patrocinadoresData = patrocinadoresSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPatrocinadores(patrocinadoresData);

      console.log('Dados carregados do Firestore com sucesso!');
    } catch (error) {
      console.error('Erro ao carregar dados do Firestore:', error);
    } finally {
      setLoading(false);
    }
  };

  // ========== FUNÇÕES PARA CLUBES ==========
  const addClube = async (clube) => {
    try {
      const newClube = {
        ...clube,
        createdAt: new Date().toISOString()
      };
      
      const docRef = await addDoc(collection(db, 'clubes'), newClube);
      
      setClubes(prev => [...prev, { id: docRef.id, ...newClube }]);
      console.log('Clube adicionado com sucesso!');
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Erro ao adicionar clube:', error);
      return { success: false, error };
    }
  };

  const updateClube = async (id, updatedClube) => {
    try {
      const clubeRef = doc(db, 'clubes', id);
      await updateDoc(clubeRef, updatedClube);
      
      setClubes(prev => prev.map(clube => 
        clube.id === id ? { ...clube, ...updatedClube } : clube
      ));
      console.log('Clube atualizado com sucesso!');
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar clube:', error);
      return { success: false, error };
    }
  };

  const deleteClube = async (id) => {
    try {
      await deleteDoc(doc(db, 'clubes', id));
      
      setClubes(prev => prev.filter(clube => clube.id !== id));
      console.log('Clube deletado com sucesso!');
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar clube:', error);
      return { success: false, error };
    }
  };

  // ========== FUNÇÕES PARA PLACARES ==========
  const addPlacar = async (placar) => {
    try {
      const newPlacar = {
        ...placar,
        createdAt: new Date().toISOString()
      };
      
      const docRef = await addDoc(collection(db, 'placares'), newPlacar);
      
      setPlacares(prev => [...prev, { id: docRef.id, ...newPlacar }]);
      console.log('Placar adicionado com sucesso!');
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Erro ao adicionar placar:', error);
      return { success: false, error };
    }
  };

  const updatePlacar = async (id, updatedPlacar) => {
    try {
      const placarRef = doc(db, 'placares', id);
      await updateDoc(placarRef, updatedPlacar);
      
      setPlacares(prev => prev.map(placar => 
        placar.id === id ? { ...placar, ...updatedPlacar } : placar
      ));
      console.log('Placar atualizado com sucesso!');
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar placar:', error);
      return { success: false, error };
    }
  };

  const deletePlacar = async (id) => {
    try {
      await deleteDoc(doc(db, 'placares', id));
      
      setPlacares(prev => prev.filter(placar => placar.id !== id));
      console.log('Placar deletado com sucesso!');
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar placar:', error);
      return { success: false, error };
    }
  };

  // ========== FUNÇÕES PARA CALENDÁRIO ==========
  const addJogo = async (jogo) => {
    try {
      const newJogo = {
        ...jogo,
        createdAt: new Date().toISOString()
      };
      
      const docRef = await addDoc(collection(db, 'calendario'), newJogo);
      
      setCalendario(prev => [...prev, { id: docRef.id, ...newJogo }]);
      console.log('Jogo adicionado com sucesso!');
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Erro ao adicionar jogo:', error);
      return { success: false, error };
    }
  };

  const updateJogo = async (id, updatedJogo) => {
    try {
      const jogoRef = doc(db, 'calendario', id);
      await updateDoc(jogoRef, updatedJogo);
      
      setCalendario(prev => prev.map(jogo => 
        jogo.id === id ? { ...jogo, ...updatedJogo } : jogo
      ));
      console.log('Jogo atualizado com sucesso!');
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar jogo:', error);
      return { success: false, error };
    }
  };

  const deleteJogo = async (id) => {
    try {
      await deleteDoc(doc(db, 'calendario', id));
      
      setCalendario(prev => prev.filter(jogo => jogo.id !== id));
      console.log('Jogo deletado com sucesso!');
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar jogo:', error);
      return { success: false, error };
    }
  };

  // ========== ✅ FUNÇÕES PARA PATROCINADORES ==========
  const addPatrocinador = async (patrocinador) => {
    try {
      const newPatrocinador = {
        ...patrocinador,
        createdAt: new Date().toISOString()
      };
      
      const docRef = await addDoc(collection(db, 'patrocinadores'), newPatrocinador);
      
      setPatrocinadores(prev => [...prev, { id: docRef.id, ...newPatrocinador }]);
      console.log('Patrocinador adicionado com sucesso!');
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Erro ao adicionar patrocinador:', error);
      return { success: false, error };
    }
  };

  const updatePatrocinador = async (id, updatedPatrocinador) => {
    try {
      const patrocinadorRef = doc(db, 'patrocinadores', id);
      await updateDoc(patrocinadorRef, updatedPatrocinador);
      
      setPatrocinadores(prev => prev.map(patrocinador => 
        patrocinador.id === id ? { ...patrocinador, ...updatedPatrocinador } : patrocinador
      ));
      console.log('Patrocinador atualizado com sucesso!');
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar patrocinador:', error);
      return { success: false, error };
    }
  };

  const deletePatrocinador = async (id) => {
    try {
      await deleteDoc(doc(db, 'patrocinadores', id));
      
      setPatrocinadores(prev => prev.filter(patrocinador => patrocinador.id !== id));
      console.log('Patrocinador deletado com sucesso!');
      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar patrocinador:', error);
      return { success: false, error };
    }
  };

  // ========== ✅ FUNÇÕES PARA TOKENS DE NOTIFICAÇÃO ==========
  const saveNotificationToken = async (token, preferencias) => {
    try {
      // Verifica se o token já existe
      const tokensRef = collection(db, 'tokens');
      const q = query(tokensRef, where('token', '==', token));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        // Token não existe, criar novo
        await addDoc(tokensRef, {
          token: token,
          preferencias: preferencias || {
            placares: true,
            jogos_1dia: true,
            jogos_1hora: true,
            jogos_aovivo: true,
            atletas: false,
            patrocinadores: false,
            todas: true
          },
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        });
        console.log('✅ Token de notificação salvo!');
      } else {
        // Token existe, atualizar preferências
        const docRef = querySnapshot.docs[0].ref;
        await updateDoc(docRef, {
          preferencias: preferencias,
          lastUpdated: new Date().toISOString()
        });
        console.log('✅ Preferências de notificação atualizadas!');
      }
      
      return { success: true };
    } catch (error) {
      console.error('❌ Erro ao salvar token:', error);
      return { success: false, error };
    }
  };

  const updateNotificationPreferences = async (token, preferencias) => {
    try {
      const tokensRef = collection(db, 'tokens');
      const q = query(tokensRef, where('token', '==', token));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const docRef = querySnapshot.docs[0].ref;
        await updateDoc(docRef, {
          preferencias: preferencias,
          lastUpdated: new Date().toISOString()
        });
        console.log('✅ Preferências atualizadas!');
        return { success: true };
      }
      
      return { success: false, error: 'Token não encontrado' };
    } catch (error) {
      console.error('❌ Erro ao atualizar preferências:', error);
      return { success: false, error };
    }
  };

  // Função para recarregar dados
  const refreshData = async () => {
    await loadAllData();
  };

  const value = {
    clubes,
    placares,
    calendario,
    patrocinadores, // ✅ NOVO
    loading,
    addClube,
    updateClube,
    deleteClube,
    addPlacar,
    updatePlacar,
    deletePlacar,
    addJogo,
    updateJogo,
    deleteJogo,
    addPatrocinador, // ✅ NOVO
    updatePatrocinador, // ✅ NOVO
    deletePatrocinador, // ✅ NOVO
    saveNotificationToken, // ✅ NOVO
    updateNotificationPreferences, // ✅ NOVO
    refreshData
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};