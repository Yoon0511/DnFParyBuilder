'use client';

import { useState, useEffect } from 'react';
import { CrawlResponse, CrawlResult } from '../utils/dundamCrawler';

export function useDundamCrawler(adventureName?: string) {
  const [crawlData, setCrawlData] = useState<CrawlResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastCrawled, setLastCrawled] = useState<string | null>(null);

  // 크롤링 실행 함수
  const crawlAdventure = async (targetAdventureName: string) => {
    if (!targetAdventureName.trim()) {
      setError('모험단 이름을 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/crawl-dundam', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ adventureName: targetAdventureName }),
      });

      if (!response.ok) {
        throw new Error(`API 호출 실패: ${response.status}`);
      }

      const data: CrawlResponse = await response.json();

      if (data.success) {
        setCrawlData(data.results);
        setLastCrawled(targetAdventureName);
        console.log(`크롤링 성공: ${data.results.length}개 결과`);
      } else {
        setError(data.error || data.message || '크롤링에 실패했습니다.');
        setCrawlData([]);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '알 수 없는 오류';
      setError(errorMessage);
      setCrawlData([]);
    } finally {
      setIsLoading(false);
    }
  };

  // 컴포넌트 마운트 시 자동 크롤링 (adventureName이 제공된 경우)
  useEffect(() => {
    if (adventureName && adventureName.trim()) {
      crawlAdventure(adventureName);
    }
  }, [adventureName]);

  // 크롤링 데이터 초기화
  const resetData = () => {
    setCrawlData([]);
    setError(null);
    setLastCrawled(null);
  };

  // 크롤링 데이터를 던담 JSON 형식으로 변환
  const convertToDundamFormat = () => {
    if (crawlData.length === 0) return null;

    const characters = crawlData.map(item => ({
      name: item.name || '',
      job: item.job || '',
      fame: 0, // 크롤링 데이터에는 명성이 없으므로 기본값
      server: item.server || '',
      adventrueName: item.adventure || lastCrawled || '',
      // 기타 필드들은 기본값으로 설정
      ozma: null,
      buffScore: null,
    })).filter(char => char.name && char.job); // 유효한 데이터만 필터링

    return {
      characters,
      total: characters.length,
      crawledAt: new Date().toISOString(),
      source: 'dundam-crawler'
    };
  };

  return {
    // 상태
    crawlData,
    isLoading,
    error,
    lastCrawled,
    
    // 액션
    crawlAdventure,
    resetData,
    
    // 유틸리티
    convertToDundamFormat,
    hasData: crawlData.length > 0
  };
}
