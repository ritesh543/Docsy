package com.xasri.docsy

import android.webkit.WebView
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

@RunWith(AndroidJUnit4::class)
class DocsyLaunchTest {
    @Test
    fun workspaceLoadsFromItsBundledOrigin() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            lateinit var webView: WebView
            scenario.onActivity { webView = it.workspaceView }
            val loaded = CountDownLatch(1)
            webView.post {
                fun check(attempt: Int) {
                    webView.evaluateJavascript("document.querySelector('main h1')?.textContent") { result ->
                        if (result == "\"Workspace\"") loaded.countDown()
                        else if (attempt < 40) webView.postDelayed({ check(attempt + 1) }, 250)
                    }
                }
                check(0)
            }
            check(loaded.await(15, TimeUnit.SECONDS)) { "The offline workspace did not render." }
            scenario.onActivity { assertEquals("https://docsy.local/Docsy.html", webView.url) }
        }
    }
}
