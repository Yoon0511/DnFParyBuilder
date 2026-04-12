# 🕷️ 던담 크롤러 - Puppeteer + Next.js 통합

## 📋 개요

던담 사이트에서 모험단 이름으로 캐릭터 정보를 자동으로 가져와서 기존 모험단 데이터 관리 시스템과 통합하는 크롤러 기능입니다.

## 🏗️ 기술 스택

- **Crawling**: Puppeteer (서버사이드)
- **Framework**: Next.js API Routes
- **Frontend**: React Hooks (useEffect, useState)
- **Data Processing**: TypeScript
- **UI**: Tailwind CSS

## 🎯 주요 기능

### 1. 자동 크롤링
- 모험단 이름 입력으로 던담 사이트 검색
- Puppeteer로 실제 브라우저 시뮬레이션
- `.sr-result` 요소에서 캐릭터 정보 추출

### 2. 데이터 추출
```typescript
interface CrawlResult {
  name: string | null;        // 캐릭터 이름
  server: string | null;      // 서버
  job: string | null;         // 직업
  level: string | null;       // 레벨
  adventure: string | null;   // 모험단명
  rawText: string | null;     // 전체 텍스트
  innerHTML: string | null;   // HTML 구조
}
```

### 3. 데이터 변환
- 크롤링 데이터 → 던담 JSON 형식 변환
- 기존 `processJsonData` 함수와 호환
- localStorage 자동 저장

## 📁 프로젝트 구조

```
next-app/
├── api/crawl-dundam/route.ts     # Puppeteer 크롤링 API
├── utils/dundamCrawler.ts        # 크롤링 유틸리티
├── hooks/useDundamCrawler.ts     # 크롤링 훅
├── components/DundamCrawler.tsx  # 크롤러 UI 컴포넌트
└── app/adventure/page.tsx        # 통합 페이지
```

## 🔧 핵심 로직

### 1. API Route (서버사이드)
```typescript
// api/crawl-dundam/route.ts
export async function POST(request: NextRequest) {
  const browser = await puppeteer.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  await page.goto(TARGET_URL, { waitUntil: 'networkidle2' });
  
  const results = await page.evaluate(() => {
    const items = document.querySelectorAll('.sr-result');
    return Array.from(items).map(el => ({
      name: el.querySelector('.sr-name')?.textContent?.trim(),
      job: el.querySelector('.sr-job')?.textContent?.trim(),
      // ... 기타 필드
    }));
  });
  
  await browser.close();
  return NextResponse.json({ success: true, results });
}
```

### 2. React Hook (클라이언트)
```typescript
// hooks/useDundamCrawler.ts
export function useDundamCrawler() {
  const [crawlData, setCrawlData] = useState<CrawlResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const crawlAdventure = async (targetAdventureName: string) => {
    setIsLoading(true);
    const response = await fetch('/api/crawl-dundam', {
      method: 'POST',
      body: JSON.stringify({ adventureName: targetAdventureName }),
    });
    
    const data = await response.json();
    if (data.success) {
      setCrawlData(data.results);
    }
    setIsLoading(false);
  };

  return { crawlData, isLoading, crawlAdventure };
}
```

### 3. 데이터 변환
```typescript
const convertToDundamFormat = () => {
  const characters = crawlData.map(item => ({
    name: item.name || '',
    job: item.job || '',
    fame: 0, // 크롤링 데이터에는 명성 없음
    server: item.server || '',
    adventrueName: item.adventure || '',
  }));

  return { characters, total: characters.length };
};
```

## 🎨 UI 컴포넌트

### DundamCrawler 컴포넌트
- 모험단 이름 입력 필드
- 크롤링 실행 버튼
- 결과 표시 (캐릭터 목록)
- 원본 데이터 보기/숨기기
- 데이터 저장 버튼

### 상태 관리
- `isLoading`: 크롤링 진행 상태
- `error`: 에러 메시지
- `crawlData`: 크롤링 결과
- `showRawData`: 원본 데이터 표시 여부

## 🚀 사용 방법

### 1. 크롤링 실행
1. `/adventure` 페이지 접속
2. 던담 크롤러 섹션에서 모험단 이름 입력
3. '크롤링 시작' 버튼 클릭
4. 결과 확인

### 2. 데이터 저장
1. 크롤링 결과 확인
2. '데이터 저장하기' 버튼 클릭
3. localStorage에 자동 저장
4. 모험단 목록에서 확인

### 3. 데이터 활용
- 저장된 데이터로 파티 빌더 사용
- 기존 JSON 입력 방식과 호환
- 모험단 통계 및 랭킹

## 🔧 설치 및 설정

### 1. Puppeteer 설치
```bash
npm install puppeteer
```

### 2. 의존성 추가
```json
{
  "dependencies": {
    "puppeteer": "^24.40.0"
  }
}
```

### 3. 서버 재시작
```bash
npm run dev
```

## ⚠️ 주의사항

### 1. 서버 환경
- Puppeteer는 서버사이드에서만 실행 가능
- Next.js API Route를 통해 호출
- 클라이언트에서 직접 실행 불가

### 2. 성능 최적화
- 크롤링은 시간이 오래 걸릴 수 있음
- `networkidle2`로 페이지 로딩 완료 대기
- 타임아웃 설정 (30초)

### 3. 에러 처리
- 네트워크 오류 대비 try-catch
- 요소 찾기 실패 시 graceful fallback
- 사용자에게 명확한 에러 메시지 제공

## 🎯 특징

✅ **실시간 크롤링**: 던담 사이트에서 최신 정보 가져옴
✅ **자동 변환**: 크롤링 데이터 → 던담 JSON 형식
✅ **에러 처리**: 네트워크, 파싱 오류 대비
✅ **UI 통합**: 기존 모험단 관리 페이지와 완벽 통합
✅ **데이터 저장**: localStorage 자동 저장
✅ **상태 관리**: 로딩, 에러, 결과 상태 관리

## 🔄 데이터 흐름

```
사용자 입력 → API Route → Puppeteer 크롤링 → 데이터 추출 → 
클라이언트 전송 → 상태 업데이트 → 데이터 변환 → 
localStorage 저장 → UI 업데이트
```

## 🚀 실행 방법

```bash
cd next-app
npm install puppeteer
npm run dev
# http://localhost:3000/adventure
```

이제 던담 사이트에서 직접 데이터를 가져와서 모험단 관리 시스템을 완벽하게 활용할 수 있습니다! 🎉
