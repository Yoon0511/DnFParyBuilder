'use client';

import { useState, useEffect } from 'react';
import { AdventureStore, ProcessedCharacter, AdventureData, JsonParseResult } from '../types/adventure';
import { 
  loadAdventureData, 
  saveAdventureData, 
  processAndSaveJsonData,
  deleteAdventureData,
  clearAllAdventureData,
  getAdventureStats
} from '../utils/adventureStore';

/**
 * 던담 모험단 데이터 관리 커스텀 훅
 */
export function useDundamStore() {
  const [adventureStore, setAdventureStore] = useState<AdventureStore>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // 데이터 로드
  const loadData = () => {
    try {
      setIsLoading(true);
      const data = loadAdventureData();
      setAdventureStore(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '데이터 로드 실패');
    } finally {
      setIsLoading(false);
    }
  };

  // 초기 데이터 로드
  useEffect(() => {
    loadData();
  }, []);

  // JSON 데이터 처리 및 저장
  const processJsonData = (jsonString: string): JsonParseResult => {
    const result = processAndSaveJsonData(jsonString);
    
    if (result.success) {
      loadData(); // 데이터 다시 로드
    }
    
    return result;
  };

  // 모험단 삭제
  const deleteAdventure = (adventureName: string): boolean => {
    const success = deleteAdventureData(adventureName);
    if (success) {
      loadData();
    }
    return success;
  };

  // 전체 데이터 삭제
  const clearAllData = (): void => {
    clearAllAdventureData();
    setAdventureStore({});
  };

  // 모험단 목록 (이름순 정렬)
  const adventureNames = Object.keys(adventureStore).sort();

  // 특정 모험단 데이터
  const getAdventure = (name: string): AdventureData | undefined => {
    return adventureStore[name];
  };

  // 모든 캐릭터 목록
  const allCharacters: ProcessedCharacter[] = Object.entries(adventureStore)
    .flatMap(([adventureName, adventure]) => 
      adventure.characters.map(char => ({
        ...char,
        adventureName
      }))
    )
    .sort((a, b) => b.fame - a.fame);

  // 통계 데이터
  const stats = getAdventureStats();

  return {
    // 상태
    adventureStore,
    isLoading,
    error,
    
    // 데이터
    adventureNames,
    allCharacters,
    stats,
    
    // 메서드
    loadData,
    processJsonData,
    deleteAdventure,
    clearAllData,
    getAdventure,
  };
}
