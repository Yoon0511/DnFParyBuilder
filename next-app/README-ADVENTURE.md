# 🎯 유저 입력 JSON 파싱 및 모험단 기준 데이터 구조화/저장 로직

## 📋 개요

사용자가 던담(Dundam) 네트워크 탭에서 복사한 캐릭터 리스트 JSON 데이터를 직접 붙여넣으면, 이를 파싱하여 **모험단(adventureName)**별로 그룹화하고 로컬 스토리지(LocalStorage)에 저장하는 완벽한 솔루션입니다.

## 🏗️ 기술 스택

- **Framework**: Next.js (TypeScript)
- **State Management**: React useState, useEffect
- **Storage**: 브라우저 localStorage
- **UI**: Tailwind CSS
- **Data Processing**: JSON 파싱, 정규화, 그룹화

## 🎯 핵심 기능

### 1. JSON 입력 및 검증
- 대형 Textarea에 JSON 데이터 붙여넣기
- '데이터 불러오기' 버튼으로 처리 시작
- 유효한 JSON 형식 및 characters 배열 검증
- 상세한 오류 메시지 제공

### 2. 데이터 정규화 (Normalization)
```typescript
// 원본 데이터 → 가공된 데이터
{
  name: "꺌룰랭꺌룰랭",
  job: "眞 다크나이트", 
  fame: 91602,
  buffScore: "7,449,168",        // 버퍼만 있음
  ozma: "810 억 3418 만",        // 딜러만 있음
  adventrueName: "꺄룰랭꺄룰랭"  // 모험단명
}

↓

{
  name: "꺌룰랭꺌룰랭",
  job: "眞 다크나이트",
  fame: 91602,
  isBuffer: false,              // buffScore 유무로 판단
  value: 81000000000,          // ozma에서 억 단위 추출
  server: "cain"
}
```

### 3. 모험단 기준 저장 구조
```typescript
{
  "꺄룰랭꺄룰랭": {
    "lastUpdated": "2026-04-05T20:37:00.000Z",
    "characters": [
      {
        "name": "꺌룰랭꺄룰랭",
        "job": "眞 다크나이트",
        "fame": 91602,
        "isBuffer": false,
        "value": 81000000000,
        "server": "cain"
      }
    ]
  }
}
```

### 4. 중복 처리 및 업데이트
- 동일 모험단명 데이터는 자동 병합
- 기존 데이터에 새 캐릭터 추가
- 마지막 업데이트 시간 기록

## 📁 프로젝트 구조

```
next-app/
├── types/adventure.ts              # 📝 타입 정의
├── utils/adventureStore.ts         # 🔧 데이터 처리 유틸리티
├── hooks/useDundamStore.ts         # 🎣 커스텀 훅
├── components/
│   ├── JsonInputPanel.tsx          # 📥 JSON 입력 패널
│   └── AdventureDashboard.tsx      # 📊 모험단 대시보드
└── app/adventure/page.tsx          # 🖥️ 메인 페이지
```

## 🚀 사용 방법

### 1. 데이터 수집
1. 던담 사이트 접속
2. F12 → Network 탭
3. 모험단 검색
4. Fetch/XHR 응답에서 JSON 데이터 복사

### 2. 데이터 입력
1. `/adventure` 페이지 접속
2. JSON 데이터를 Textarea에 붙여넣기
3. '데이터 불러오기' 버튼 클릭

### 3. 결과 확인
- 모험단별 캐릭터 목록 표시
- 통계 정보 (전체/딜러/버퍼 수)
- 명성 랭킹 TOP 10
- 개별 캐릭터 상세 정보

## 🔧 핵심 로직

### JSON 검증
```typescript
export function validateJsonData(jsonString: string): ValidationResult {
  try {
    const data = JSON.parse(jsonString);
    
    if (!data.characters || !Array.isArray(data.characters)) {
      return { isValid: false, errors: ['characters 배열이 없습니다.'] };
    }
    
    // 각 캐릭터 필드 검증
    data.characters.forEach((char, index) => {
      if (!char.name) errors.push(`${index + 1}번: name 필드 없음`);
      if (!char.job) errors.push(`${index + 1}번: job 필드 없음`);
      if (typeof char.fame !== 'number') errors.push(`${index + 1}번: fame 숫자 아님`);
    });
    
    return { isValid: errors.length === 0, errors, characterCount: data.characters.length };
  } catch (parseError) {
    return { isValid: false, errors: ['JSON 파싱 실패'], characterCount: 0 };
  }
}
```

### 데이터 정규화
```typescript
export function normalizeCharacter(char: RawDundamCharacter): ProcessedCharacter {
  const isBuffer = !!char.buffScore;
  let value = 0;
  
  if (isBuffer && char.buffScore) {
    // 버퍼: buffScore 콤마 제거 후 숫자로 변환
    value = parseInt(char.buffScore.replace(/,/g, '')) || 0;
  } else if (!isBuffer && char.ozma) {
    // 딜러: ozma에서 '억' 단위 숫자 추출
    const match = char.ozma.match(/(\d+)\s*억/);
    if (match) value = parseInt(match[1]) * 100000000;
  }
  
  return {
    name: char.name,
    job: char.job,
    fame: char.fame,
    isBuffer,
    value,
    server: char.server
  };
}
```

### 모험단별 그룹화
```typescript
export function groupByAdventure(characters: RawDundamCharacter[]): AdventureStore {
  const adventureStore: AdventureStore = {};
  
  characters.forEach(char => {
    const adventureName = char.adventrueName || '알 수 없는 모험단';
    
    if (!adventureStore[adventureName]) {
      adventureStore[adventureName] = {
        lastUpdated: new Date().toISOString(),
        characters: []
      };
    }
    
    adventureStore[adventureName].characters.push(normalizeCharacter(char));
  });
  
  // 명성순 정렬
  Object.keys(adventureStore).forEach(adventureName => {
    adventureStore[adventureName].characters.sort((a, b) => b.fame - a.fame);
  });
  
  return adventureStore;
}
```

## 🎨 UI 컴포넌트

### JsonInputPanel
- 대형 Textarea (JSON 입력)
- 샘플 데이터 로드
- JSON 포맷팅 기능
- 미리보기 토글
- 실시간 검증

### AdventureDashboard
- 모험단별 통계 카드
- 캐릭터 목록 (명성순)
- 딜러/버퍼 색상 구분
- 개별 삭제 기능

### 메인 페이지
- 전체 통계 요약
- 모험단 목록
- 명성 랭킹 TOP 10
- 데이터 처리 결과 알림

## 📊 데이터 처리 흐름

```
JSON 입력 → 검증 → 파싱 → 정규화 → 그룹화 → LocalStorage 저장 → UI 업데이트
```

## 🎯 특징

✅ **완벽한 검증**: JSON 형식, 필드 존재, 타입 검증
✅ **자동 정규화**: ozma/buffScore 필드 처리
✅ **모험단 그룹화**: adventureName 기준 자동 그룹화
✅ **영구 저장**: LocalStorage에 데이터 영구 보관
✅ **중복 처리**: 동일 모험단 데이터 자동 병합
✅ **실시간 통계**: 전체/개별 모험단 통계 제공
✅ **반응형 UI**: Tailwind CSS로 현대적 디자인
✅ **타입 안전**: TypeScript로 완벽한 타입 지원

## 🚀 실행 방법

```bash
cd next-app
npm install
npm run dev
# http://localhost:3000/adventure
```

이제 던담 JSON 데이터를 완벽하게 관리하는 모험단 데이터 관리 시스템을 구축할 수 있습니다! 🎉
