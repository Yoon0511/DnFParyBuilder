'use client';

import React, { useState } from 'react';
import { JsonParseResult } from '../types/adventure';

interface JsonInputPanelProps {
  onDataProcessed: (result: JsonParseResult) => void;
}

export default function JsonInputPanel({ onDataProcessed }: JsonInputPanelProps) {
  const [jsonInput, setJsonInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // 데이터 처리
  const handleProcessData = async () => {
    if (!jsonInput.trim()) {
      onDataProcessed({
        success: false,
        message: 'JSON 데이터를 입력해주세요.'
      });
      return;
    }

    setIsProcessing(true);

    try {
      // 부모에게 원본 JSON 데이터를 전달하여 처리
      const result = await simulateDataProcessing(jsonInput);
      onDataProcessed({
        ...result,
        jsonData: jsonInput // 원본 JSON 데이터도 함께 전달
      });
      
      if (result.success) {
        setJsonInput(''); // 성공 시 입력 초기화
        setShowPreview(false);
      }
    } catch (error) {
      onDataProcessed({
        success: false,
        message: error instanceof Error ? error.message : '데이터 처리 중 오류 발생'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // 임시 데이터 처리 시뮬레이션 (실제로는 useDundamStore 사용)
  const simulateDataProcessing = async (jsonString: string): Promise<JsonParseResult> => {
    // 임시 지연으로 로딩 효과
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      const data = JSON.parse(jsonString);
      
      if (!data.characters || !Array.isArray(data.characters)) {
        return {
          success: false,
          message: 'characters 배열을 찾을 수 없습니다.'
        };
      }

      // 모험단 이름 추출 (실제 필드명 사용)
      const adventures = new Set();
      data.characters.forEach((char: any) => {
        if (char.adventrueName) { // 실제 던담 필드명
          adventures.add(char.adventrueName);
        }
      });

      return {
        success: true,
        message: `${data.characters.length}개 캐릭터 데이터를 성공적으로 처리했습니다.`,
        adventureCount: adventures.size,
        characterCount: data.characters.length,
        updatedAdventures: Array.from(adventures) as string[]
      };

    } catch (parseError) {
      return {
        success: false,
        message: 'JSON 파싱에 실패했습니다. 유효한 JSON 형식인지 확인해주세요.'
      };
    }
  };

  // JSON 포맷팅
  const formatJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const formatted = JSON.stringify(parsed, null, 2);
      setJsonInput(formatted);
    } catch (error) {
      // 포맷팅 실패 시 무시
    }
  };

  // 샘플 데이터 로드
  const loadSampleData = () => {
    const sampleData = {
      characters: [
        {
          name: "꺌룰랭꺌룰랭",
          job: "眞 다크나이트",
          fame: 91602,
          ozma: "810 억 3418 만",
          adventrueName: "꺄룰랭꺄룰랭",
          server: "cain",
          baseJob: "다크나이트",
          switching: "10Lv 12",
          setPoint: "2575",
          advenInae: 95,
          setname: "영원히 이어지는 황금향",
          advenDireHard: 4,
          skillDamage: "16.0",
          dire: 8,
          key: "1be5e00f781d9cee7de5e40211f168f3",
          advenDire: 41,
          direHard: 0,
          inae: 24,
          cri: "118.5"
        },
        {
          name: "꺌룰랭꺌룰랭",
          job: "眞 웨펀마스터",
          fame: 91930,
          ozma: "872 억 3086 만",
          adventrueName: "꺄룰랭꺄룰랭",
          server: "cain",
          baseJob: "귀검사(남)",
          switching: "10Lv 11",
          setPoint: "2555",
          advenInae: 95,
          setname: "용투장의 난",
          advenDireHard: 4,
          skillDamage: "13.0",
          dire: 6,
          key: "76a46e4f3958e5f41611ed3d0e25eb84",
          advenDire: 41,
          direHard: 0,
          inae: 20,
          cri: "134.5"
        },
        {
          name: "끼룰랭꺄룰랭",
          job: "眞 패러메딕",
          fame: 92736,
          buffScore: "7,449,168",
          adventrueName: "꺄룰랭꺄룰랭",
          server: "cain",
          baseJob: "거너(여)",
          switching: "10Lv 10",
          setPoint: "2435",
          advenInae: 95,
          setname: "그림자에 숨은 죽음",
          advenDireHard: 4,
          skillDamage: "23.0",
          dire: 9,
          key: "f19bb6bf78a4fca494ff5400d04ca095",
          advenDire: 41,
          direHard: 1,
          inae: 19,
          cri: "108.7"
        }
      ]
    };
    
    setJsonInput(JSON.stringify(sampleData, null, 2));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">던담 데이터 입력</h2>
        <p className="text-gray-600">
          던담 네트워크 탭에서 복사한 캐릭터 JSON 데이터를 붙여넣어주세요.
        </p>
      </div>

      {/* 도구 모음 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={loadSampleData}
          className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
        >
          샘플 데이터
        </button>
        <button
          onClick={formatJson}
          className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          JSON 포맷팅
        </button>
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="px-3 py-1 text-sm bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
        >
          {showPreview ? '숨기기' : '미리보기'}
        </button>
      </div>

      {/* JSON 입력 영역 */}
      <div className="mb-4">
        <textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder={`{
  "characters": [
    {
      "name": "캐릭터명",
      "job": "직업명",
      "fame": 91602,
      "ozma": "810 억 3418 만",
      "buffScore": "7,449,168",
      "adventrueName": "모험단명",
      "server": "cain"
    }
  ]
}`}
          className="w-full h-64 p-4 border-2 border-gray-300 rounded-lg font-mono text-sm focus:border-blue-500 focus:outline-none resize-none"
        />
      </div>

      {/* 미리보기 */}
      {showPreview && jsonInput.trim() && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">미리보기:</h3>
          <pre className="text-xs text-gray-600 overflow-x-auto whitespace-pre-wrap">
            {jsonInput.substring(0, 500)}
            {jsonInput.length > 500 && '...'}
          </pre>
        </div>
      )}

      {/* 처리 버튼 */}
      <div className="flex justify-end">
        <button
          onClick={handleProcessData}
          disabled={isProcessing || !jsonInput.trim()}
          className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? '처리 중...' : '데이터 불러오기'}
        </button>
      </div>

      {/* 안내 메시지 */}
      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold text-blue-800 mb-2">📋 사용 방법:</h4>
        <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
          <li>던담 사이트에서 F12 → Network 탭으로 이동</li>
          <li>캐릭터 검색 후 Fetch/XHR 응답 찾기</li>
          <li>JSON 데이터 복사하여 위 텍스트영역에 붙여넣기</li>
          <li>'데이터 불러오기' 버튼 클릭</li>
        </ol>
      </div>
    </div>
  );
}
