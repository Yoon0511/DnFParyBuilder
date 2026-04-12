import { RawDundamCharacter, ProcessedCharacter, AdventureData, AdventureStore, ValidationResult, JsonParseResult } from '../types/adventure';

/**
 * 모험단 데이터 처리 및 저장 유틸리티
 */

// Local Storage 키
const STORAGE_KEY = 'dnf_adventure_data';

/**
 * JSON 데이터 검증
 */
export function validateJsonData(jsonString: string): ValidationResult {
  const errors: string[] = [];
  let characterCount = 0;

  try {
    const data = JSON.parse(jsonString);
    
    // 기본 구조 검증
    if (!data || typeof data !== 'object') {
      errors.push('유효한 JSON 객체가 아닙니다.');
      return { isValid: false, errors, characterCount: 0 };
    }

    // characters 배열 검증
    if (!data.characters || !Array.isArray(data.characters)) {
      errors.push('characters 배열이 없거나 배열 형태가 아닙니다.');
    } else {
      characterCount = data.characters.length;
      
      // 각 캐릭터 필드 검증 (실제 던담 데이터 기준)
      data.characters.forEach((char: any, index: number) => {
        if (!char.name || typeof char.name !== 'string') {
          errors.push(`${index + 1}번 캐릭터: name 필드가 없거나 문자열이 아닙니다.`);
        }
        if (!char.job || typeof char.job !== 'string') {
          errors.push(`${index + 1}번 캐릭터: job 필드가 없거나 문자열이 아닙니다.`);
        }
        if (typeof char.fame !== 'number') {
          errors.push(`${index + 1}번 캐릭터: fame 필드가 없거나 숫자가 아닙니다.`);
        }
        if (!char.adventrueName || typeof char.adventrueName !== 'string') {
          errors.push(`${index + 1}번 캐릭터: adventrueName 필드가 없거나 문자열이 아닙니다.`);
        }
        // ozma와 buffScore는 둘 중 하나만 있어도 됨
        if (!char.ozma && !char.buffScore) {
          errors.push(`${index + 1}번 캐릭터: ozma 또는 buffScore 필드가 필요합니다.`);
        }
      });
    }

  } catch (parseError) {
    errors.push('JSON 파싱에 실패했습니다. 유효한 JSON 형식인지 확인해주세요.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    characterCount
  };
}

/**
 * 캐릭터 데이터 정규화
 */
export function normalizeCharacter(char: RawDundamCharacter): ProcessedCharacter {
  // 버퍼 여부 판단
  const isBuffer = !!char.buffScore;
  
  // 값 계산
  let value = 0;
  
  if (isBuffer && char.buffScore) {
    // 버퍼: buffScore에서 콤마 제거 후 숫자로 변환
    value = parseInt(char.buffScore.replace(/,/g, '')) || 0;
  } else if (!isBuffer && char.ozma) {
    // 딜러: ozma에서 '억' 단위 숫자 추출
    const match = char.ozma.match(/(\d+)\s*억/);
    if (match) {
      value = parseInt(match[1]) * 100000000; // 억 단위를 숫자로 변환
    }
  }

  return {
    name: char.name,
    job: char.job,
    fame: char.fame,
    isBuffer,
    value,
    server: char.server,
    adventureName: char.adventrueName // 모험단 이름 추가
  };
}

/**
 * 모험단별로 데이터 그룹화
 */
export function groupByAdventure(characters: RawDundamCharacter[]): AdventureStore {
  const adventureStore: AdventureStore = {};

  characters.forEach(char => {
    // 모험단 이름 추출 (adventrueName 필드 사용 - 오타 주의)
    const adventureName = char.adventrueName || '알 수 없는 모험단';
    
    if (!adventureStore[adventureName]) {
      adventureStore[adventureName] = {
        lastUpdated: new Date().toISOString(),
        characters: []
      };
    }

    const processedChar = normalizeCharacter(char);
    adventureStore[adventureName].characters.push(processedChar);
  });

  // 각 모험단의 캐릭터들을 명성순으로 정렬
  Object.keys(adventureStore).forEach(adventureName => {
    adventureStore[adventureName].characters.sort((a, b) => b.fame - a.fame);
  });

  return adventureStore;
}

/**
 * Local Storage에서 데이터 로드
 */
export function loadAdventureData(): AdventureStore {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('모험단 데이터 로드 실패:', error);
    return {};
  }
}

/**
 * Local Storage에 데이터 저장
 */
export function saveAdventureData(data: AdventureStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('모험단 데이터 저장 실패:', error);
  }
}

/**
 * JSON 데이터를 파싱하고 저장
 */
export function processAndSaveJsonData(jsonString: string): JsonParseResult {
  // 1. JSON 검증
  const validation = validateJsonData(jsonString);
  if (!validation.isValid) {
    return {
      success: false,
      message: `JSON 검증 실패: ${validation.errors.join(', ')}`
    };
  }

  try {
    // 2. 데이터 파싱
    const data = JSON.parse(jsonString);
    const characters: RawDundamCharacter[] = data.characters;

    // 3. 모험단별 그룹화
    const newAdventureData = groupByAdventure(characters);

    // 4. 기존 데이터와 병합
    const existingData = loadAdventureData();
    const mergedData = { ...existingData, ...newAdventureData };

    // 5. 저장
    saveAdventureData(mergedData);

    return {
      success: true,
      message: '데이터가 성공적으로 저장되었습니다.',
      adventureCount: Object.keys(newAdventureData).length,
      characterCount: characters.length,
      updatedAdventures: Object.keys(newAdventureData)
    };

  } catch (error) {
    return {
      success: false,
      message: `데이터 처리 중 오류 발생: ${error instanceof Error ? error.message : '알 수 없는 오류'}`
    };
  }
}

/**
 * 특정 모험단 데이터 삭제
 */
export function deleteAdventureData(adventureName: string): boolean {
  try {
    const data = loadAdventureData();
    if (data[adventureName]) {
      delete data[adventureName];
      saveAdventureData(data);
      return true;
    }
    return false;
  } catch (error) {
    console.error('모험단 데이터 삭제 실패:', error);
    return false;
  }
}

/**
 * 전체 데이터 삭제
 */
export function clearAllAdventureData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('전체 데이터 삭제 실패:', error);
  }
}

/**
 * 저장된 데이터 통계
 */
export function getAdventureStats(): {
  totalAdventures: number;
  totalCharacters: number;
  totalBuffers: number;
  totalDealers: number;
  lastUpdated?: string;
} {
  const data = loadAdventureData();
  const adventures = Object.values(data);
  
  let totalCharacters = 0;
  let totalBuffers = 0;
  let totalDealers = 0;
  let lastUpdated: string | undefined;

  adventures.forEach(adventure => {
    totalCharacters += adventure.characters.length;
    totalBuffers += adventure.characters.filter(char => char.isBuffer).length;
    totalDealers += adventure.characters.filter(char => !char.isBuffer).length;
    
    if (!lastUpdated || new Date(adventure.lastUpdated) > new Date(lastUpdated)) {
      lastUpdated = adventure.lastUpdated;
    }
  });

  return {
    totalAdventures: adventures.length,
    totalCharacters,
    totalBuffers,
    totalDealers,
    lastUpdated
  };
}
