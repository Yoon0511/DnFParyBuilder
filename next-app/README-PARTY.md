# 🎯 모험단 데이터를 활용한 4인 파티 자동 구성 및 드래그 앤 드랍 페이지

## 📋 프로젝트 개요

저장된 모험단 캐릭터 리스트를 불러와서 사용자가 설정한 조건(명성, 목표 딜량)에 맞는 **최적의 4인 파티(딜러 3 + 버퍼 1)**를 자동으로 구성하는 웹 페이지입니다.

## 🏗️ 기술 스택

- **Framework**: Next.js (TypeScript)
- **State Management**: React Hooks (useState, useCallback)
- **Data Source**: localStorage 저장된 모험단 데이터
- **UI**: Tailwind CSS
- **Drag & Drop**: HTML5 Drag & Drop API

## 🎯 주요 기능 및 로직

### 1. 파티 설정값
- 파티 이름, 최소 명성 제한, 목표 딜량 합계 입력 필드
- 추천값 자동 계산 (평균 명성, 평균 딜량 기반)

### 2. 캐릭터 필터링
- 설정된 '최소 명성'보다 낮은 캐릭터는 자동 구성 대상에서 제외
- 딜러/버퍼 타입별 필터링
- 검색어 필터링 (이름, 직업)

### 3. 자동 구성 알고리즘 (Best Fit)
```typescript
// 가용한 딜러들 중 3명을 선택하는 모든 조합 계산
for (let i = 0; i < dealers.length - 2; i++) {
  for (let j = i + 1; j < dealers.length - 1; j++) {
    for (let k = j + 1; k < dealers.length; k++) {
      const combination = [dealers[i], dealers[j], dealers[k]];
      const totalDps = combination.reduce((sum, dealer) => sum + dealer.value, 0);
      const difference = Math.abs(totalDps - targetDps);
      
      // |Sum - T|가 최소가 되는 최적의 조합 선택
    }
  }
}
```

### 4. 드래그 앤 드랍 (Manual Adjust)
- 자동 구성된 후에도 유저가 수동으로 캐릭터 카드를 드래그하여 파티 슬롯에 배치
- 슬롯 타입 검증 (버퍼 슬롯에는 버퍼만, 딜러 슬롯에는 딜러만)
- 사용 중인 캐릭터 중복 방지

## 🎨 UI/UX 구성

### 좌측 섹션 (Character Pool)
- 저장된 모험단 캐릭터들을 카드 형태로 나열
- 명성, 직업, 딜/버프력 표시
- 검색, 필터, 정렬 기능
- 사용 중인 캐릭터 시각적 표시

### 우측 섹션 (Party Dashboard)
- '파티 추가' 버튼으로 여러 개의 파티 생성 가능
- 각 파티 카드 내부에 4개의 빈 슬롯 표시 (버퍼 전용 슬롯 1개 구분)
- '자동 구성(Auto-Fill)' 버튼 배치
- 현재 슬롯에 담긴 딜러 3명의 실시간 딜량 합계 표시
- 달성률 프로그레스 바

## 📁 프로젝트 구조

```
next-app/
├── types/
│   ├── adventure.ts              # 모험단 데이터 타입
│   └── party.ts                  # 파티 관련 타입
├── utils/
│   ├── adventureStore.ts         # 모험단 데이터 처리
│   └── partyOptimizer.ts         # 파티 최적화 알고리즘
├── hooks/
│   ├── useDundamStore.ts         # 모험단 데이터 훅
│   └── usePartyManager.ts        # 파티 관리 훅
├── components/
│   ├── CharacterCard.tsx         # 캐릭터 카드
│   ├── CharacterPool.tsx         # 캐릭터 풀
│   ├── PartySlot.tsx             # 파티 슬롯
│   ├── PartyDashboard.tsx        # 파티 대시보드
│   └── PartyBuilder.tsx          # 파티 생성기
└── app/
    ├── party/page.tsx            # 파티 빌더 메인 페이지
    └── adventure/page.tsx        # 모험단 데이터 관리
```

## 🔧 핵심 로직

### 파티 최적화 알고리즘
```typescript
export function findBestDealerCombination(
  dealers: ProcessedCharacter[], 
  targetDps: number
): { bestCombination: ProcessedCharacter[], totalDps: number, difference: number }
```

- 모든 3인 딜러 조합 계산 (조합 알고리즘)
- 목표 딜량과의 차이 최소화
- 동일 차이 시 더 높은 딜량 우선 선택

### 버퍼 선택
```typescript
export function selectBestBuffer(buffers: ProcessedCharacter[]): ProcessedCharacter | null {
  return buffers.reduce((best, buffer) => 
    buffer.value > best.value ? buffer : best
  );
}
```

- 가장 높은 버프력을 가진 버퍼 선택

### 드래그 앤 드랍 구현
```typescript
const handleDrop = (e: React.DragEvent) => {
  const data = JSON.parse(e.dataTransfer.getData('text/plain'));
  
  // 타입 검증
  if (slot.type === 'buffer' && !data.character.isBuffer) {
    alert('버퍼 슬롯에는 버퍼 캐릭터만 배치할 수 있습니다.');
    return;
  }
  
  onDrop(data.character);
};
```

## 🚀 사용 방법

### 1. 파티 생성
1. `/party` 페이지 접속
2. '새 파티 추가' 클릭
3. 파티 이름, 최소 명성, 목표 딜량 설정
4. '파티 생성' 클릭

### 2. 자동 구성
1. 생성된 파티에서 '자동 구성' 버튼 클릭
2. 알고리즘이 최적의 조합 찾기
3. 결과 확인 및 수동 조정

### 3. 수동 조정
1. 좌측 캐릭터 풀에서 원하는 캐릭터 드래그
2. 우측 파티 슬롯에 드롭
3. 슬롯의 × 버튼으로 캐릭터 제거

## 📊 알고리즘 효율성

### 시간 복잡도
- 딜러 조합 계산: O(n³) where n = 딜러 수
- 실제 사용: 딜러 수가 보통 20-50명으로 제한되어 충분히 빠름
- 최적화: 정렬된 딜러 리스트에서 상위 N개만 고려 가능

### 공간 복잡도
- O(1) - 추가 메모리 사용 최소화
- 조합 계산 시점에만 임시 메모리 사용

## 🎯 특징

✅ **완벽한 최적화**: 목표 딜량에 가장 가까운 조합 자동 찾기
✅ **직관적인 UI**: 드래그 앤 드랍으로 쉬운 파티 조정
✅ **실시간 검증**: 슬롯 타입, 중복 캐릭터 자동 검증
✅ **통계 제공**: 달성률, 전체 딜량, 파티 완성도
✅ **다중 파티**: 여러 파티 동시 관리 가능
✅ **반응형 디자인**: 모든 기기에서 최적화된 UI

## 🚀 실행 방법

```bash
cd next-app
npm install
npm run dev
# http://localhost:3000/party
```

이제 던담 모험단 데이터를 활용한 완벽한 파티 빌더를 구축할 수 있습니다! 🎉
