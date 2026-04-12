import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer';

interface CrawlRequest {
  adventureName: string;
}

interface CrawlResult {
  name: string | null;
  server: string | null;
  job: string | null;
  level: string | null;
  adventure: string | null;
  rawText: string | null;
  innerHTML: string | null;
}

export async function POST(request: NextRequest) {
  try {
    const { adventureName }: CrawlRequest = await request.json();

    if (!adventureName) {
      return NextResponse.json({
        success: false,
        results: [],
        error: '모험단 이름이 필요합니다.'
      }, { status: 400 });
    }

    // URL 인코딩
    const encodedName = encodeURIComponent(adventureName);
    const TARGET_URL = `https://dundam.xyz/search?server=adven&name=${encodedName}`;

    console.log('크롤링 시작:', TARGET_URL);

    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    console.log('페이지 로딩 중...');
    await page.goto(TARGET_URL, { waitUntil: 'networkidle2', timeout: 30000 });

    // sr-result 요소가 렌더링될 때까지 대기
    await page.waitForSelector('.sr-result', { timeout: 15000 }).catch(() => {
      console.warn('sr-result 요소를 찾지 못했습니다. 현재 DOM을 그대로 파싱합니다.');
    });

    const results = await page.evaluate(() => {
      const items = document.querySelectorAll('.sr-result');
      return Array.from(items).map((el) => {
        // 캐릭터 이름
        const nameEl = el.querySelector('.sr-name') ?? el.querySelector('[class*="name"]');
        // 서버
        const serverEl = el.querySelector('.sr-server') ?? el.querySelector('[class*="server"]');
        // 직업
        const jobEl = el.querySelector('.sr-job') ?? el.querySelector('[class*="job"]');
        // 레벨
        const levelEl = el.querySelector('.sr-level') ?? el.querySelector('[class*="level"]');
        // 모험단명
        const adventureEl = el.querySelector('.sr-adventure') ?? el.querySelector('[class*="adventure"]');

        return {
          name: nameEl?.textContent?.trim() ?? null,
          server: serverEl?.textContent?.trim() ?? null,
          job: jobEl?.textContent?.trim() ?? null,
          level: levelEl?.textContent?.trim() ?? null,
          adventure: adventureEl?.textContent?.trim() ?? null,
          // 못 찾은 경우를 대비해 전체 텍스트도 포함
          rawText: el.textContent?.replace(/\s+/g, ' ').trim() ?? null,
          // HTML 구조 확인용 (디버깅 후 제거 가능)
          innerHTML: el.innerHTML,
        };
      });
    });

    await browser.close();

    if (results.length === 0) {
      console.log('결과가 없습니다. URL 또는 클래스명을 확인하세요.');
      return NextResponse.json({
        success: false,
        results: [],
        message: '검색 결과가 없습니다. 모험단 이름을 확인해주세요.'
      });
    }

    console.log(`총 ${results.length}개의 검색 결과를 찾았습니다.`);

    return NextResponse.json({
      success: true,
      results,
      message: `${results.length}개의 캐릭터를 찾았습니다.`
    });

  } catch (error) {
    console.error('크롤링 오류:', error);
    
    return NextResponse.json({
      success: false,
      results: [],
      error: error instanceof Error ? error.message : '크롤링 중 오류가 발생했습니다.'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'POST 요청만 지원합니다. 모험단 이름을 POST body에 포함하여 요청해주세요.',
    usage: {
      method: 'POST',
      body: {
        adventureName: '모험단 이름'
      }
    }
  });
}
