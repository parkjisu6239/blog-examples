// 설명용 예제입니다. bridge는 웹뷰가 앱에 메시지를 보내는 얇은 래퍼라고 가정합니다.
import { useEffect, useState } from 'react';
import { bridge } from './bridge';
import { Spinner } from './Spinner';

export function JoinCallDialog({ onJoin, onReinstall }: { onJoin: () => void; onReinstall: () => void }) {
  // null = 점검 중. 예전 값을 보여 주면 잘못 누를 수 있어 결과가 올 때까지 잠근다
  const [needsReinstall, setNeedsReinstall] = useState<boolean | null>(null);
  const isChecking = needsReinstall === null;

  useEffect(() => {
    bridge.checkCallAppPermission().then((result) => {
      // 오래된 앱(브리지 없음)은 null → 페이지 로드 때 받은 값으로
      setNeedsReinstall(result ?? !!bridge.state.apps.callAppNeedsReinstall);
    });
  }, []);

  return (
    <button
      disabled={isChecking}
      aria-busy={isChecking}
      onClick={needsReinstall ? onReinstall : onJoin}
    >
      {isChecking ? <Spinner size="small" /> : needsReinstall ? '다시 설치하기' : '입장하기'}
    </button>
  );
}
