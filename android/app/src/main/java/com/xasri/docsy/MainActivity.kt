package com.xasri.docsy

import android.content.ClipData
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Color as AndroidColor
import android.net.Uri
import android.os.Bundle
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.addCallback
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.FileProvider
import androidx.core.view.WindowCompat
import androidx.lifecycle.lifecycleScope
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import com.tom_roush.pdfbox.android.PDFBoxResourceLoader
import java.io.ByteArrayInputStream
import java.io.File
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

private const val ORIGIN = "https://docsy.local"
private const val HOME = "$ORIGIN/Docsy.html"

class MainActivity : ComponentActivity() {
    internal lateinit var workspaceView: WebView
        private set
    private lateinit var transfers: NativeTransfers
    private var dark by mutableStateOf(false)
    private var ready = false
    private var chooser: ValueCallback<Array<Uri>>? = null
    private var cameraUri: Uri? = null
    private var cameraFile: File? = null
    private var pendingImport: Intent? = null
    private data class Incoming(val uri: Uri, val expires: Long)
    private val incoming = ConcurrentHashMap<String, Incoming>()

    private val chooseFile = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val callback = chooser
        chooser = null
        val capture = cameraUri
        cameraUri = null
        if (result.resultCode != RESULT_OK) {
            cameraFile?.delete()
            callback?.onReceiveValue(null)
        } else if (capture != null) {
            val hasImage = (cameraFile?.length() ?: 0) > 0
            callback?.onReceiveValue(if (hasImage) arrayOf(capture) else null)
        } else {
            val selected = uriResults(result.data).filter { it.scheme == "content" }.take(100)
            callback?.onReceiveValue(selected.toTypedArray().takeIf { it.isNotEmpty() })
        }
        cameraFile = null
    }
    private val saveDocument = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        transfers.saved(result.data?.data?.takeIf { result.resultCode == RESULT_OK })
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        dark = resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
        WindowCompat.setDecorFitsSystemWindows(window, false)
        updateBars(dark)
        PDFBoxResourceLoader.init(applicationContext)
        transfers = NativeTransfers(this, lifecycleScope, saveDocument::launch, ::registerIncoming, ::notifyTransfer)
        workspaceView = WebView(this).apply {
            setBackgroundColor(if (dark) AndroidColor.rgb(17, 23, 34) else AndroidColor.WHITE)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            // Content access is needed for the user-selected Storage Access Framework files.
            settings.allowContentAccess = true
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.setSupportMultipleWindows(false)
            settings.safeBrowsingEnabled = true
            settings.textZoom = 100
            webViewClient = LocalWorkspaceClient()
            webChromeClient = Picker()
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(workspaceView, "DocsyNative", setOf(ORIGIN)) { _, message, origin, isMain, reply ->
                val data = message.data
                if (isMain && isLocal(origin) && data != null) handleMessage(data, reply)
            }
        }
        setContent {
            MaterialTheme(colorScheme = if (dark) darkColorScheme(surface = Color(0xFF111722)) else lightColorScheme(surface = Color.White)) {
                AndroidView(
                    factory = { workspaceView },
                    modifier = Modifier.fillMaxSize()
                        .background(MaterialTheme.colorScheme.surface)
                        .windowInsetsPadding(WindowInsets.safeDrawing)
                )
            }
        }
        onBackPressedDispatcher.addCallback(this) {
            workspaceView.evaluateJavascript("Boolean(window.docsyBack && window.docsyBack())") { handled ->
                if (handled != "true") finish()
            }
        }
        pendingImport = intent
        workspaceView.loadUrl(HOME)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (ready) importIntent(intent) else pendingImport = intent
    }

    override fun onDestroy() {
        chooser?.onReceiveValue(null)
        transfers.close()
        workspaceView.destroy()
        super.onDestroy()
    }

    private fun updateBars(isDark: Boolean) {
        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = !isDark
            isAppearanceLightNavigationBars = !isDark
        }
    }

    private fun isLocal(uri: Uri): Boolean =
        uri.scheme == "https" && uri.host == "docsy.local" && uri.port in setOf(-1, 443) && uri.userInfo == null

    private inner class LocalWorkspaceClient : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
            !request.isForMainFrame || request.url.toString() != HOME

        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
            val uri = request.url
            if (uri.scheme == "file" || uri.scheme == "content") return response(403, "Forbidden")
            if (!isLocal(uri)) return null
            if (request.method != "GET") return response(405, "Method Not Allowed")
            if (uri.path == "/Docsy.html") {
                return WebResourceResponse("text/html", "UTF-8", 200, "OK",
                    mapOf("Cache-Control" to "no-store"), assets.open("Docsy.html"))
            }
            val token = uri.path?.removePrefix("/incoming/") ?: ""
            if (uri.path?.startsWith("/incoming/") == true) {
                val entry = incoming.remove(token)?.takeIf { it.expires > System.currentTimeMillis() }
                    ?: return response(404, "Not Found")
                return runCatching {
                    val stream = contentResolver.openInputStream(entry.uri) ?: return response(404, "Not Found")
                    WebResourceResponse(contentResolver.getType(entry.uri) ?: "application/octet-stream", null, 200, "OK",
                        mapOf("Cache-Control" to "no-store", "X-Content-Type-Options" to "nosniff"), stream)
                }.getOrElse { response(403, "Forbidden") }
            }
            return response(404, "Not Found")
        }

        override fun onPageFinished(view: WebView, url: String) {
            if (url == HOME && !ready) {
                ready = true
                val systemDark = resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
                view.evaluateJavascript("window.docsySystemAppearance?.($systemDark);", null)
                pendingImport?.let { importIntent(it) }
                pendingImport = null
            }
        }
    }

    private fun response(status: Int, reason: String) = WebResourceResponse(
        "text/plain", "UTF-8", status, reason, mapOf("Cache-Control" to "no-store"),
        ByteArrayInputStream(reason.toByteArray())
    )

    private inner class Picker : WebChromeClient() {
        override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
            chooser?.onReceiveValue(null)
            chooser = callback
            val select = if (params.isCaptureEnabled) cameraIntent() else null
            val request = select ?: documentIntent(params)
            return runCatching { chooseFile.launch(request); true }.getOrElse {
                cameraFile?.delete()
                cameraFile = null
                cameraUri = null
                chooser = null
                callback.onReceiveValue(null)
                true
            }
        }
    }

    private fun documentIntent(params: WebChromeClient.FileChooserParams): Intent {
        val declared = params.acceptTypes.flatMap { it.split(",") }.map { it.trim() }.distinct()
        val types = declared.filter { it.contains('/') }
        val withExtensions = declared.any { it.startsWith(".") }
        return Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = types.singleOrNull()?.takeUnless { withExtensions } ?: "*/*"
            if (types.size > 1 && !withExtensions) putExtra(Intent.EXTRA_MIME_TYPES, types.toTypedArray())
            putExtra(Intent.EXTRA_ALLOW_MULTIPLE, params.mode == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE)
        }
    }

    private fun cameraIntent(): Intent? {
        val capture = Intent(MediaStore.ACTION_IMAGE_CAPTURE)
        if (capture.resolveActivity(packageManager) == null) return null
        val folder = File(cacheDir, "captures").apply { mkdirs() }
        folder.listFiles()?.filter { it.lastModified() < System.currentTimeMillis() - 86_400_000 }?.forEach { it.delete() }
        val file = File.createTempFile("scan-", ".jpg", folder)
        val uri = FileProvider.getUriForFile(this, "$packageName.files", file)
        cameraFile = file
        cameraUri = uri
        return capture.putExtra(MediaStore.EXTRA_OUTPUT, uri)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            .apply { clipData = ClipData.newRawUri("Docsy scan", uri) }
    }

    private fun uriResults(intent: Intent?): List<Uri> {
        val all = mutableListOf<Uri>()
        intent?.data?.let(all::add)
        intent?.clipData?.let { clip -> repeat(minOf(clip.itemCount, 100)) { index -> clip.getItemAt(index).uri?.let(all::add) } }
        return all.distinct()
    }

    @Suppress("DEPRECATION")
    private fun importIntent(intent: Intent) {
        val shared = when (intent.action) {
            Intent.ACTION_SEND -> listOfNotNull(intent.getParcelableExtra<Uri>(Intent.EXTRA_STREAM))
            Intent.ACTION_SEND_MULTIPLE -> intent.getParcelableArrayListExtra<Uri>(Intent.EXTRA_STREAM).orEmpty()
            Intent.ACTION_VIEW -> listOfNotNull(intent.data)
            else -> return
        }
        val candidates = (shared + uriResults(intent)).distinct().filter { it.scheme == "content" }.take(25)
        if (candidates.isEmpty()) return
        lifecycleScope.launch {
            val files = withContext(Dispatchers.IO) {
                JSONArray().apply {
                    for (uri in candidates) {
                        runCatching {
                            val name = contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)
                                ?.use { if (it.moveToFirst()) it.getString(0) else null }
                            put(JSONObject().put("url", registerIncoming(uri)).put("name", name ?: "Imported file")
                                .put("type", contentResolver.getType(uri) ?: "application/octet-stream"))
                        }
                    }
                }
            }
            if (files.length() > 0) workspaceView.evaluateJavascript("window.docsyReceiveFiles?.(${files});", null)
        }
    }

    private fun registerIncoming(uri: Uri): String {
        val now = System.currentTimeMillis()
        incoming.entries.removeIf { it.value.expires <= now }
        val token = UUID.randomUUID().toString()
        incoming[token] = Incoming(uri, now + 90_000L)
        return "$ORIGIN/incoming/$token"
    }

    private fun handleMessage(raw: String, reply: JavaScriptReplyProxy) {
        if (raw.length > 280_000) return
        val payload = runCatching { JSONObject(raw) }.getOrNull() ?: return
        val id = payload.optString("request")
        if (!id.matches(Regex("[a-zA-Z0-9-]{1,80}"))) return
        lifecycleScope.launch {
            val result = runCatching {
                val data = payload.optJSONObject("data") ?: JSONObject()
                when (payload.optString("operation")) {
                    "theme" -> { dark = data.optBoolean("dark"); updateBars(dark); true }
                    "external" -> openExternal(data.optString("url"))
                    else -> withContext(Dispatchers.IO) { transfers.message(payload.optString("operation"), data) }
                }
            }.getOrDefault(false)
            runCatching { reply.postMessage(JSONObject().put("request", id).put("ok", result).toString()) }
        }
    }

    private fun openExternal(input: String): Boolean {
        val uri = Uri.parse(input)
        if (uri.scheme != "https" || uri.host.isNullOrEmpty() || uri.userInfo != null || isLocal(uri)) return false
        return runCatching { startActivity(Intent(Intent.ACTION_VIEW, uri)); true }.getOrDefault(false)
    }

    private fun notifyTransfer(event: JSONObject) {
        runOnUiThread {
            if (!isDestroyed && ready) workspaceView.evaluateJavascript("window.docsyNativeEvent?.($event);", null)
        }
    }
}
