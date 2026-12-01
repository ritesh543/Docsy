package com.xasri.docsy

import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.CancellationSignal
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintDocumentInfo
import android.print.PrintManager
import android.util.Base64
import androidx.core.content.FileProvider
import com.tom_roush.pdfbox.io.MemoryUsageSetting
import com.tom_roush.pdfbox.pdmodel.PDDocument
import com.tom_roush.pdfbox.pdmodel.encryption.AccessPermission
import com.tom_roush.pdfbox.pdmodel.encryption.StandardProtectionPolicy
import java.io.File
import java.io.FileOutputStream
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

internal class NativeTransfers(
    private val context: Context,
    private val scope: CoroutineScope,
    private val launchSave: (Intent) -> Unit,
    private val registerIncoming: (Uri) -> String,
    private val notify: (JSONObject) -> Unit
) {
    private data class Transfer(
        val id: String,
        val file: File,
        val name: String,
        val type: String,
        val action: String,
        val size: Long,
        val password: String,
        val owner: String,
        val stream: FileOutputStream,
        var written: Long = 0
    )

    private val directory = File(context.cacheDir, "exports").apply { mkdirs() }
    private var transfer: Transfer? = null
    private var saving: Transfer? = null
    private var running = false

    init {
        scope.launch(Dispatchers.IO) {
            val expiry = System.currentTimeMillis() - 86_400_000L
            directory.walkBottomUp().filter { it.isFile && it.lastModified() < expiry }.forEach { it.delete() }
        }
    }

    fun message(operation: String, data: JSONObject): Boolean = when (operation) {
        "begin" -> begin(data)
        "append" -> append(data.optString("id"), data.optString("chunk"))
        "finish" -> finish(data.optString("id"))
        "abort" -> abort(data.optString("id"))
        else -> false
    }

    @Synchronized
    private fun begin(data: JSONObject): Boolean {
        if (transfer != null || saving != null || running) return false
        val id = data.optString("id")
        val type = data.optString("type")
        val name = data.optString("name").replace(Regex("[\\p{Cntrl}\\\\/:*?\"<>|]"), "_").trim().take(145).ifEmpty { "Docsy file" }
        val action = data.optString("action")
        val size = data.optLong("size", -1)
        val password = data.optString("password")
        val owner = data.optString("owner")
        if (!id.matches(Regex("[a-zA-Z0-9-]{12,80}")) || !type.matches(Regex("[a-zA-Z0-9._+-]+/[a-zA-Z0-9._+-]+"))) return false
        if (size !in 1L..(150L * 1024 * 1024) || action !in setOf("save", "share", "print", "protect", "unlock")) return false
        if (action in setOf("print", "protect", "unlock") && type != "application/pdf") return false
        if (action in setOf("protect", "unlock") && (password.length !in 1..128 || owner.length > 128)) return false
        val path = File.createTempFile("transfer-", ".part", directory)
        transfer = Transfer(id, path, name, type, action, size, password, owner, path.outputStream())
        return true
    }

    @Synchronized
    private fun append(id: String, chunk: String): Boolean {
        val item = transfer?.takeIf { it.id == id } ?: return false
        if (chunk.length > 270_000) return false
        val bytes = Base64.decode(chunk, Base64.DEFAULT)
        if (bytes.isEmpty() || item.written + bytes.size > item.size) return false
        item.stream.write(bytes)
        item.written += bytes.size
        return true
    }

    @Synchronized
    private fun abort(id: String): Boolean {
        val item = transfer?.takeIf { it.id == id } ?: return false
        transfer = null
        runCatching { item.stream.close() }
        item.file.delete()
        return true
    }

    @Synchronized
    private fun finish(id: String): Boolean {
        val item = transfer?.takeIf { it.id == id && it.written == it.size } ?: return false
        item.stream.close()
        transfer = null
        if (item.action == "save") saving = item else running = true
        scope.launch {
            try {
                when (item.action) {
                    "save" -> launchSave(Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                        addCategory(Intent.CATEGORY_OPENABLE)
                        type = item.type
                        putExtra(Intent.EXTRA_TITLE, item.name)
                    })
                    "share" -> share(item)
                    "print" -> print(item)
                    else -> securePdf(item)
                }
            } catch (_: Exception) {
                item.file.delete()
                if (item.action == "save") synchronized(this@NativeTransfers) { saving = null }
                event(item, false, "Android could not complete this action.")
            } finally {
                if (item.action != "save") synchronized(this@NativeTransfers) { running = false }
            }
        }
        return true
    }

    fun saved(uri: Uri?) {
        val item = synchronized(this) {
            val active = saving
            saving = null
            if (active != null) running = true
            active
        } ?: return
        scope.launch {
            try {
                if (uri?.scheme != "content") {
                    event(item, false, "")
                    return@launch
                }
                withContext(Dispatchers.IO) {
                    requireNotNull(context.contentResolver.openOutputStream(uri, "w")).use { destination ->
                        item.file.inputStream().use { it.copyTo(destination) }
                    }
                }
                event(item, true, "File saved.")
            } catch (_: Exception) {
                event(item, false, "Android could not write to the selected location.")
            } finally {
                item.file.delete()
                synchronized(this@NativeTransfers) { running = false }
            }
        }
    }

    private suspend fun share(item: Transfer) {
        val final = withContext(Dispatchers.IO) {
            val folder = File(directory, "shared/" + item.id).apply { mkdirs() }
            File(folder, item.name).apply {
                check(item.file.renameTo(this))
            }
        }
        val uri = FileProvider.getUriForFile(context, context.packageName + ".files", final)
        val send = Intent(Intent.ACTION_SEND).apply {
            type = item.type
            putExtra(Intent.EXTRA_STREAM, uri)
            clipData = ClipData.newRawUri(item.name, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(send, null))
        event(item, true, "")
    }

    private fun print(item: Transfer) {
        val manager = requireNotNull(context.getSystemService(PrintManager::class.java))
        manager.print(item.name, object : PrintDocumentAdapter() {
            private var pages = PrintDocumentInfo.PAGE_COUNT_UNKNOWN
            override fun onLayout(old: PrintAttributes?, new: PrintAttributes?, signal: CancellationSignal,
                                  callback: LayoutResultCallback, extras: Bundle?) {
                scope.launch {
                    try {
                        pages = withContext(Dispatchers.IO) {
                            PDDocument.load(item.file, MemoryUsageSetting.setupTempFileOnly()).use { it.numberOfPages }
                        }
                        if (signal.isCanceled) callback.onLayoutCancelled()
                        else callback.onLayoutFinished(PrintDocumentInfo.Builder(item.name)
                            .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).setPageCount(pages).build(), old != new)
                    } catch (_: Exception) { callback.onLayoutFailed("Open a printable PDF copy first.") }
                }
            }

            override fun onWrite(ranges: Array<PageRange>, destination: ParcelFileDescriptor, signal: CancellationSignal,
                                 callback: WriteResultCallback) {
                scope.launch {
                    try {
                        withContext(Dispatchers.IO) {
                            ParcelFileDescriptor.AutoCloseOutputStream(destination).use { output ->
                                if (ranges.any { it == PageRange.ALL_PAGES }) {
                                    item.file.inputStream().use { it.copyTo(output) }
                                } else {
                                    PDDocument.load(item.file, MemoryUsageSetting.setupTempFileOnly()).use { source ->
                                        PDDocument(MemoryUsageSetting.setupTempFileOnly()).use { result ->
                                            for (range in ranges) {
                                                for (index in range.start..minOf(range.end, source.numberOfPages - 1)) {
                                                    if (signal.isCanceled) return@withContext
                                                    result.importPage(source.getPage(index))
                                                }
                                            }
                                            if (result.numberOfPages > 0) result.save(output)
                                        }
                                    }
                                }
                            }
                        }
                        if (signal.isCanceled) callback.onWriteCancelled() else callback.onWriteFinished(ranges)
                    } catch (_: Exception) { callback.onWriteFailed("The document could not be printed.") }
                }
            }

            override fun onFinish() { item.file.delete() }
        }, null) ?: error("Printing is unavailable.")
        event(item, true, "")
    }

    private suspend fun securePdf(item: Transfer) {
        val file = withContext(Dispatchers.IO) {
            val folder = File(directory, "shared/" + item.id).apply { mkdirs() }
            val output = File(folder, item.name)
            try {
                val password = if (item.action == "unlock") item.password else ""
                val memory = MemoryUsageSetting.setupTempFileOnly().setTempDir(directory)
                PDDocument.load(item.file, password, memory).use { pdf ->
                    check(pdf.numberOfPages > 0)
                    if (item.action == "unlock") {
                        check(pdf.isEncrypted && pdf.currentAccessPermission.isOwnerPermission) { "The owner password is required." }
                        pdf.setAllSecurityToBeRemoved(true)
                    } else {
                        check(!pdf.isEncrypted)
                        val policy = StandardProtectionPolicy(item.owner.ifEmpty { item.password }, item.password, AccessPermission())
                        policy.encryptionKeyLength = 256
                        pdf.protect(policy)
                    }
                    pdf.save(output)
                }
                output
            } catch (error: Exception) {
                output.delete()
                throw error
            } finally { item.file.delete() }
        }
        val uri = FileProvider.getUriForFile(context, context.packageName + ".files", file)
        event(item, true, "", registerIncoming(uri))
    }

    private fun event(item: Transfer, ok: Boolean, message: String, url: String = "") {
        notify(JSONObject().put("id", item.id).put("ok", ok).put("message", message).put("url", url))
    }

    @Synchronized
    fun close() {
        transfer?.let { abort(it.id) }
        saving?.file?.delete()
        saving = null
    }
}
