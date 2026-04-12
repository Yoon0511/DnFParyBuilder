// 브라우저 환경에서는 Puppeteer를 직접 사용할 수 없으므로, 
// Next.js API Route를 통해 서버사이드에서 실행하도록 구현

export interface CrawlResult {
  name: string | null;
  server: string | null;
  job: string | null;
  level: string | null;
  adventure: string | null;
  rawText: string | null;
  innerHTML: string | null;
}

export interface CrawlResponse {
  success: boolean;
  results: CrawlResult[];
  message?: string;
  error?: string;
}

// API Route 호출을 통한 크롤링
export async function crawlDundamData(adventureName: string): Promise<CrawlResponse> {
  try {
    const response = await fetch('/api/crawl-dundam', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ adventureName }),
    });

    if (!response.ok) {
      throw new Error(`API 호출 실패: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    return {
      success: false,
      results: [],
      error: error instanceof Error ? error.message : '알 수 없는 오류'
    };
  }
}
