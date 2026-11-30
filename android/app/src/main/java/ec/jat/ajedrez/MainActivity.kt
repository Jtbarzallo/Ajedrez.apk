package ec.jat.ajedrez

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.net.Uri
import android.os.Environment
import android.provider.Settings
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
        private const val PEDIR_PERMISO_INSTALAR = 21
        private val NOMBRES = listOf("respaldo_ajedrez_jat.json") + (2..6).map { "respaldo_ajedrez_jat_$it.json" }
    }

    private lateinit var web: WebView
    private var tts: TextToSpeech? = null
    private var ttsListo = false
    private var ultimoRespaldoOk = true
    private var instalarAlVolver = false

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
            aplicarVozGuardada()
            t.setOnUtteranceProgressListener(object : android.speech.tts.UtteranceProgressListener() {
                override fun onStart(id: String?) { js("App.hablando(true)") }
                override fun onDone(id: String?) { js("App.hablando(false)") }
                @Deprecated("Deprecated in Java")
                override fun onError(id: String?) { js("App.hablando(false)") }
            })
            ttsListo = true
        }
    }

    /** Voz, tono y velocidad elegidos por el usuario (se recuerdan). Por defecto: la mejor voz en español y tono más grave. */
    private fun aplicarVozGuardada() {
        val t = tts ?: return
        val p = prefs()
        val nombre = p.getString("voz", null)
        val voces = try { t.voices?.filter { it.locale.language == "es" } ?: emptyList() } catch (e: Exception) { emptyList() }
        val elegida = voces.firstOrNull { it.name == nombre }
            ?: voces.filter { !it.isNetworkConnectionRequired && !(it.features?.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED) ?: false) }
                .maxByOrNull { it.quality }
        if (elegida != null) try { t.voice = elegida } catch (e: Exception) { }
        t.setPitch(p.getFloat("tono", 0.85f))
        t.setSpeechRate(p.getFloat("velocidad", 0.95f))
    }

    inner class Puente {
        /** Voces en español del celular: [{nombre, idioma, calidad, internet, actual}] */
        @JavascriptInterface
        fun vocesDisponibles(): String {
            val arr = org.json.JSONArray()
            val t = tts ?: return arr.toString()
            if (!ttsListo) return arr.toString()
            val actual = try { t.voice?.name } catch (e: Exception) { null }
            val voces = try { t.voices?.filter { it.locale.language == "es" } ?: emptyList() } catch (e: Exception) { emptyList() }
            voces.sortedWith(compareByDescending<android.speech.tts.Voice> { it.quality }.thenBy { it.name }).forEach { v ->
                val noInstalada = v.features?.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED) ?: false
                arr.put(JSONObject()
                    .put("nombre", v.name)
                    .put("idioma", v.locale.displayCountry.ifEmpty { v.locale.toLanguageTag() })
                    .put("calidad", v.quality)
                    .put("internet", v.isNetworkConnectionRequired)
                    .put("noInstalada", noInstalada)
                    .put("actual", v.name == actual))
            }
            return arr.toString()
        }

        /** Cambia voz/tono/velocidad, lo recuerda y dice una frase de prueba. nombre vacío = no cambiar la voz. */
        @JavascriptInterface
        fun ponerVoz(nombre: String, tono: Float, velocidad: Float, prueba: String) {
            runOnUiThread {
                val t = tts ?: return@runOnUiThread
                val e = prefs().edit()
                if (nombre.isNotEmpty()) {
                    val v = try { t.voices?.firstOrNull { it.name == nombre } } catch (x: Exception) { null }
                    if (v != null) { try { t.voice = v } catch (x: Exception) { }; e.putString("voz", nombre) }
                }
                t.setPitch(tono); t.setSpeechRate(velocidad)
                e.putFloat("tono", tono).putFloat("velocidad", velocidad).apply()
                if (prueba.isNotEmpty() && ttsListo) t.speak(prueba, TextToSpeech.QUEUE_FLUSH, null, "jat")
            }
        }

        /** Abre los ajustes de voz de Android (para descargar voces mejores). */
        @JavascriptInterface
        fun abrirAjustesVoz() {
            runOnUiThread {
                try { startActivity(Intent("com.android.settings.TTS_SETTINGS")) } catch (e: Exception) {
                    try { startActivity(Intent(Settings.ACTION_SETTINGS)) } catch (x: Exception) { }
                }
            }
        }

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

        /** Revisa en GitHub si hay versión nueva. Responde a App.resultadoActualizacion({actual, ultimo, error}). */
        @JavascriptInterface
        fun buscarActualizacion() {
            Thread {
                val r = JSONObject().put("actual", Actualizador.numeroInstalado(this@MainActivity))
                try { r.put("ultimo", Actualizador.numeroUltimo()) } catch (e: Exception) { r.put("error", e.message ?: "sin internet") }
                js("App.resultadoActualizacion(" + r.toString() + ")")
            }.start()
        }

        /** Descarga la versión nueva (avance en App.progresoActualizacion) y abre el instalador. */
        @JavascriptInterface
        fun descargarActualizacion() {
            Thread {
                try {
                    Actualizador.descargar(this@MainActivity) { p -> js("App.progresoActualizacion($p)") }
                    js("App.progresoActualizacion(100)")
                    runOnUiThread { instalar() }
                } catch (e: Exception) {
                    js("App.errorActualizacion(" + JSONObject.quote(e.message ?: "error") + ")")
                }
            }.start()
        }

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

    private fun js(codigo: String) {
        runOnUiThread { try { web.evaluateJavascript(codigo, null) } catch (e: Exception) { } }
    }

    private fun instalar() {
        if (Build.VERSION.SDK_INT >= 26 && !packageManager.canRequestPackageInstalls()) {
            instalarAlVolver = true
            js("App.permisoInstalar()")
            try {
                startActivityForResult(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")), PEDIR_PERMISO_INSTALAR)
            } catch (e: Exception) { }
            return
        }
        instalarAlVolver = false
        val i = Intent(Intent.ACTION_VIEW)
        i.setDataAndType(Actualizador.uriApk, "application/vnd.android.package-archive")
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        try { startActivity(i) } catch (e: Exception) { js("App.errorActualizacion('no se pudo abrir el instalador')") }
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
        if (requestCode == PEDIR_PERMISO_INSTALAR) {
            if (instalarAlVolver && (Build.VERSION.SDK_INT < 26 || packageManager.canRequestPackageInstalls())) instalar()
            else js("App.errorActualizacion('falta activar el permiso Permitir desde esta fuente')")
            return
        }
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
