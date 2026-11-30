package ec.jat.ajedrez

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.database.Cursor
import android.database.MatrixCursor
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.provider.OpenableColumns
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Actualizador: busca en GitHub (Releases del repositorio Ajedrez.apk) si hay una versión más nueva,
 * la descarga y se la entrega al instalador de Android. Los datos no se pierden al actualizar
 * (misma firma jat.keystore) y además siempre están en el respaldo de Descargas.
 */
object Actualizador {
    const val AUTORIDAD = "ec.jat.ajedrez.apk"
    private const val REPO = "Jtbarzallo/Ajedrez.apk"
    private const val ARCHIVO = "AjedrezJAT.apk"
    val uriApk: Uri get() = Uri.parse("content://$AUTORIDAD/$ARCHIVO")

    fun archivo(ctx: Context) = File(File(ctx.cacheDir, "apk").apply { mkdirs() }, ARCHIVO)

    /** Número de la versión instalada ("1.0.3" → 3). */
    fun numeroInstalado(ctx: Context): Int = try {
        ctx.packageManager.getPackageInfo(ctx.packageName, 0).versionName?.substringAfterLast('.')?.toIntOrNull() ?: 0
    } catch (e: Exception) { 0 }

    /** Número de la última versión publicada (tag v1.0.N → N). */
    fun numeroUltimo(): Int {
        val con = (URL("https://api.github.com/repos/$REPO/releases/latest").openConnection() as HttpURLConnection).apply {
            connectTimeout = 15000; readTimeout = 20000
            setRequestProperty("Accept", "application/vnd.github+json")
        }
        try {
            if (con.responseCode != 200) throw Exception("GitHub respondió ${con.responseCode}")
            val txt = con.inputStream.use { it.readBytes().toString(Charsets.UTF_8) }
            val tag = JSONObject(txt).optString("tag_name")
            return tag.substringAfterLast('.').toIntOrNull() ?: throw Exception("versión desconocida: $tag")
        } finally { con.disconnect() }
    }

    /** Descarga el APK nuevo. Avisa el avance (0-100). */
    fun descargar(ctx: Context, avance: (Int) -> Unit) {
        var url = "https://github.com/$REPO/releases/latest/download/$ARCHIVO"
        var con: HttpURLConnection
        var saltos = 0
        while (true) {
            con = (URL(url).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = false
                connectTimeout = 20000
                readTimeout = 30000
            }
            val c = con.responseCode
            if (c in 300..399 && saltos < 6) {
                url = con.getHeaderField("Location") ?: break
                con.disconnect(); saltos++
            } else break
        }
        if (con.responseCode != 200) throw Exception("GitHub respondió ${con.responseCode}")
        val total = con.contentLength
        val destino = archivo(ctx)
        val temporal = File(destino.parentFile, "descargando.apk")
        con.inputStream.use { ent ->
            temporal.outputStream().use { sal ->
                val buf = ByteArray(64 * 1024)
                var leido = 0L
                var ultimo = -1
                while (true) {
                    val n = ent.read(buf)
                    if (n < 0) break
                    sal.write(buf, 0, n)
                    leido += n
                    if (total > 0) {
                        val p = (leido * 100 / total).toInt()
                        if (p != ultimo) { ultimo = p; avance(p) }
                    }
                }
            }
        }
        if (temporal.length() < 100_000) throw Exception("el archivo bajó incompleto")
        destino.delete()
        temporal.renameTo(destino)
    }
}

/** Entrega el APK descargado al instalador del sistema (solo lectura). */
class ApkProvider : ContentProvider() {
    override fun onCreate() = true
    override fun getType(uri: Uri) = "application/vnd.android.package-archive"
    override fun openFile(uri: Uri, mode: String): ParcelFileDescriptor =
        ParcelFileDescriptor.open(Actualizador.archivo(context!!), ParcelFileDescriptor.MODE_READ_ONLY)
    override fun query(u: Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?): Cursor {
        val f = Actualizador.archivo(context!!)
        return MatrixCursor(arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE)).apply { addRow(arrayOf<Any>(f.name, f.length())) }
    }
    override fun insert(uri: Uri, values: ContentValues?): Uri? = null
    override fun delete(uri: Uri, s: String?, a: Array<String>?) = 0
    override fun update(uri: Uri, v: ContentValues?, s: String?, a: Array<String>?) = 0
}
