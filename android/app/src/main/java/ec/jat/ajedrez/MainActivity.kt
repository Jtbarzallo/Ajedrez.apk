package ec.jat.ajedrez

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.speech.tts.TextToSpeech
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONObject
import java.io.File
import java.util.Locale

/**
 * Ajedrez JAT: la app es una página (assets/index.html) dentro de un WebView.
 * Kotlin aporta: voz (TextToSpeech), guardar datos y el RESPALDO (regla JAT) en
 * Descargas/AjedrezJAT/respaldo_ajedrez_jat.json, que sobrevive si se desinstala la app.
 */
class MainActivity : Activity(), TextToSpeech.OnInitListener {

    companion object {
        private const val PEDIR_RESPALDO = 20
        private val NOMBRES = listOf("respaldo_ajedrez_jat.json") + (2..6).map { "respaldo_ajedrez_jat_$it.json" }
    }

    private lateinit var web: WebView
    private var tts: TextToSpeech? = null
    private var ttsListo = false
    private var ultimoRespaldoOk = true

    private fun prefs() = getSharedPreferences("ajedrez_jat", MODE_PRIVATE)
    private fun carpeta(): File = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "AjedrezJAT")

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = 0xFF0F1524.toInt()
        window.navigationBarColor = 0xFF0F1524.toInt()
        if (Build.VERSION.SDK_INT <= 29 &&
            checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(Manifest.permission.WRITE_EXTERNAL_STORAGE, Manifest.permission.READ_EXTERNAL_STORAGE), 1)
        }
        tts = TextToSpeech(this, this)
        web = WebView(this)
        web.setBackgroundColor(0xFF0F1524.toInt())
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.allowFileAccess = true
        web.settings.textZoom = 100
        web.webViewClient = WebViewClient()
        web.webChromeClient = WebChromeClient()
        web.addJavascriptInterface(Puente(), "Android")
        setContentView(web)
        web.loadUrl("file:///android_asset/index.html")
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val t = tts ?: return
            val r = t.setLanguage(Locale("es", "ES"))
            if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) t.setLanguage(Locale("es"))
            t.setSpeechRate(0.95f)
            ttsListo = true
        }
    }

    inner class Puente {
        @JavascriptInterface
        fun hablar(texto: String) {
            if (ttsListo) tts?.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "jat")
        }

        @JavascriptInterface
        fun leer(): String {
            val guardado = prefs().getString("datos", null)
            if (guardado != null) return guardado
            // Primera vez o se borraron los datos: recuperar solo el respaldo más nuevo
            val r = leerRespaldoAuto()
            if (r != null) prefs().edit().putString("datos", r).apply()
            return r ?: ""
        }

        @JavascriptInterface
        fun guardar(texto: String) {
            prefs().edit().putString("datos", texto).apply()
            ultimoRespaldoOk = escribirRespaldo(texto)
        }

        @JavascriptInterface
        fun respaldoOk(): Boolean = ultimoRespaldoOk

        @JavascriptInterface
        fun rutaRespaldo(): String = File(carpeta(), NOMBRES[0]).absolutePath

        @JavascriptInterface
        fun version(): String = try { packageManager.getPackageInfo(packageName, 0).versionName ?: "" } catch (e: Exception) { "" }

        @JavascriptInterface
        fun elegirRespaldo() {
            runOnUiThread {
                val i = Intent(Intent.ACTION_OPEN_DOCUMENT)
                i.addCategory(Intent.CATEGORY_OPENABLE)
                i.type = "*/*"
                try { startActivityForResult(i, PEDIR_RESPALDO) } catch (e: Exception) { }
            }
        }
    }

    private fun escribirRespaldo(texto: String): Boolean {
        try { carpeta().mkdirs() } catch (e: Exception) { }
        for (nombre in NOMBRES) {
            try {
                File(carpeta(), nombre).writeText(texto)
                return true
            } catch (e: Exception) { }
        }
        return false
    }

    private fun leerRespaldoAuto(): String? {
        var mejor: String? = null
        var mejorT = -1L
        for (nombre in NOMBRES) {
            try {
                val f = File(carpeta(), nombre)
                if (!f.exists()) continue
                val t = f.readText()
                val j = JSONObject(t)
                if (j.optString("app") != "Ajedrez JAT") continue
                if (j.optLong("guardado") > mejorT) { mejorT = j.optLong("guardado"); mejor = t }
            } catch (e: Exception) { }
        }
        return mejor
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != PEDIR_RESPALDO || resultCode != RESULT_OK) return
        val uri = data?.data ?: return
        val txt = try { contentResolver.openInputStream(uri)?.use { it.readBytes().toString(Charsets.UTF_8) } } catch (e: Exception) { null } ?: return
        web.evaluateJavascript("App.respaldoElegido(" + JSONObject.quote(txt) + ")", null)
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        web.evaluateJavascript("App.atras()") { r ->
            if (r == null || !r.contains("true")) runOnUiThread { finish() }
        }
    }

    override fun onDestroy() {
        tts?.shutdown()
        web.destroy()
        super.onDestroy()
    }
}
