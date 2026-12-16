// 설명용 예제입니다. vendorSdk, isTargetDevice, reinstallCountToday는 기기마다 다른 부분이라 비워 두었습니다.
package com.example.homeapp.permission

import android.Manifest
import android.app.AppOpsManager
import android.content.Context
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.os.Build
import androidx.annotation.WorkerThread

object MediaPermissionCheck {
    const val MAX_REINSTALLS_PER_DAY = 3

    private val REQUIRED = listOf(
        Manifest.permission.CAMERA to AppOpsManager.OPSTR_CAMERA,
        Manifest.permission.RECORD_AUDIO to AppOpsManager.OPSTR_RECORD_AUDIO,
    )

    /** checkPermission 대신 설치 정보의 플래그로 실제 허용 여부를 읽는다 */
    private fun isActuallyGranted(info: PackageInfo, permission: String): Boolean {
        val i = info.requestedPermissions?.indexOf(permission) ?: return false
        if (i < 0) return false
        val flags = info.requestedPermissionsFlags ?: return false
        return flags[i] and PackageInfo.REQUESTED_PERMISSION_GRANTED != 0
    }

    /** 계산되지 않은 AppOps 원래 값 */
    private fun rawOpMode(appOps: AppOpsManager, op: String, uid: Int, pkg: String): Int =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) appOps.unsafeCheckOpRawNoThrow(op, uid, pkg)
        else @Suppress("DEPRECATION") appOps.checkOpNoThrow(op, uid, pkg)

    private fun check(context: Context, pkg: String, stuck: Boolean): List<String> {
        val info = try {
            context.packageManager.getPackageInfo(pkg, PackageManager.GET_PERMISSIONS)
        } catch (e: PackageManager.NameNotFoundException) { return emptyList() }
        val uid = info.applicationInfo?.uid ?: return emptyList()
        val appOps = context.getSystemService(AppOpsManager::class.java)
        return REQUIRED.filter { (perm, op) ->
            val granted = isActuallyGranted(info, perm)
            val ignored = rawOpMode(appOps, op, uid, pkg) == AppOpsManager.MODE_IGNORED
            if (stuck) granted && ignored else !granted || ignored
        }.map { it.first }
    }

    /** "허용인데 ignore"인 권한 */
    fun findStuckPermissions(context: Context, pkg: String) = check(context, pkg, stuck = true)

    /** 모두 실제 허용이고 AppOps도 막히지 않았는가 (미설치는 점검 대상 아님) */
    fun isHealthy(context: Context, pkg: String) = check(context, pkg, stuck = false).isEmpty()

    @WorkerThread
    fun needsReinstall(context: Context, pkg: String, grant: (String) -> Unit): Boolean {
        if (isHealthy(context, pkg)) return false   // 빠른 경로
        grant(pkg)                                  // 제조사 SDK 등으로 권한 다시 부여
        repeat(5) { attempt ->                      // 반영 지연을 감안해 최대 1초 재확인
            if (findStuckPermissions(context, pkg).isEmpty()) return false
            if (attempt < 4) Thread.sleep(200)
        }
        return true
    }

    @WorkerThread
    fun shouldOfferReinstall(context: Context, pkg: String, grant: (String) -> Unit, reinstallsToday: Int) =
        needsReinstall(context, pkg, grant) && reinstallsToday < MAX_REINSTALLS_PER_DAY
}
