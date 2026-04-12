'use client';

import React from 'react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="max-w-4xl mx-auto text-center px-4">
        {/* 메인 타이틀 */}
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          🎯 던담 모험단 데이터 관리
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          던담 JSON 데이터를 모험단별로 관리하는 완벽한 솔루션
        </p>

        {/* 주요 기능 */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="text-4xl mb-4">📥</div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">JSON 데이터 입력</h3>
            <p className="text-gray-600">던담 네트워크 탭에서 복사한 JSON 데이터를 붙여넣기만 하면 됩니다</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="text-4xl mb-4">🔄</div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">자동 데이터 가공</h3>
            <p className="text-gray-600">ozma, buffScore 필드를 자동으로 정규화하고 모험단별로 그룹화합니다</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">통계 및 랭킹</h3>
            <p className="text-gray-600">모험단별 통계, 명성 랭킹, 딜러/버퍼 분류 정보를 제공합니다</p>
          </div>
        </div>

        {/* 시작 버튼 */}
        <div className="space-y-4">
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              href="/adventure"
              className="inline-block bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg"
            >
              📥 모험단 데이터 관리
            </Link>
            
            <Link 
              href="/party"
              className="inline-block bg-purple-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-purple-700 transition-colors shadow-lg"
            >
              👥 파티 빌더
            </Link>
            
            <Link 
              href="/parties"
              className="inline-block bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-700 transition-colors shadow-lg"
            >
              📋 파티 목록
            </Link>
          </div>
          
          <div className="text-sm text-gray-500 mt-2">
            F12 → Network 탭 → Fetch/XHR 응답 복사 → 데이터 불러오기
          </div>
        </div>

        {/* 특징 */}
        <div className="mt-16 bg-white/80 backdrop-blur p-8 rounded-lg">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">✨ 주요 특징</h2>
          <div className="grid md:grid-cols-2 gap-4 text-left">
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✅</span>
              <div>
                <strong>완벽한 검증</strong>
                <p className="text-gray-600">JSON 형식, 필드 존재, 타입 검증</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✅</span>
              <div>
                <strong>자동 정규화</strong>
                <p className="text-gray-600">억 단위 추출, 콤마 제거, 버퍼/딜러 분류</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✅</span>
              <div>
                <strong>모험단 그룹화</strong>
                <p className="text-gray-600">adventureName 기준 자동 그룹화 및 정렬</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✅</span>
              <div>
                <strong>영구 저장</strong>
                <p className="text-gray-600">LocalStorage에 데이터 영구 보관</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✅</span>
              <div>
                <strong>중복 처리</strong>
                <p className="text-gray-600">동일 모험단 데이터 자동 병합</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✅</span>
              <div>
                <strong>타입 안전</strong>
                <p className="text-gray-600">TypeScript로 완벽한 타입 지원</p>
              </div>
            </div>
          </div>
        </div>

        {/* 샘플 데이터 안내 */}
        <div className="mt-8 bg-blue-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">📋 샘플 데이터 형식</h3>
          <pre className="text-sm text-blue-700 text-left overflow-x-auto">
{`{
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
          </pre>
        </div>
      </div>
    </div>
  );
}
