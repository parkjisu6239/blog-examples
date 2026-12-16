# permission-reinstall-check

글 「안드로이드 태블릿에서 권한 허용이 안 될 때: 웹뷰에서 앱 권한을 실시간 점검하고 재설치로 복구하기」의 예제입니다.

- `src/MediaPermissionCheck.kt`: 런타임 권한은 허용인데 AppOps가 `ignore`인 상태를 찾는 안드로이드 코드(설명용, 빌드 설정 없음)
- `src/JoinCallDialog.tsx`: 웹뷰에서 브리지로 점검 결과를 받는 동안 버튼을 잠그는 React 컴포넌트(설명용)
- `src/decide.mjs`: 위 두 코드의 판정 규칙(빠른 경로, 권한 재부여, 하루 재설치 한도, 점검 중 버튼)을 순수 함수로 옮기고 경우별로 확인합니다.

```bash
npm start   # 또는 node src/decide.mjs
# 7개 경우 모두 통과
```

막힌 상태 재현(개발 기기, 패키지 이름은 예시):

```bash
adb shell appops set --uid com.example.videocall CAMERA ignore      # 막기
adb shell appops set --uid com.example.videocall CAMERA foreground  # 되돌리기
```

의존성은 없습니다(Node 18 이상).
