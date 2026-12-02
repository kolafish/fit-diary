import UIKit
import SafariServices
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: windowScene)
        window.rootViewController = DiaryController()
        self.window = window
        window.makeKeyAndVisible()
    }
}

final class DiaryController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandlerWithReply {
    private let recordsKey = "training-records-v1"
    private var webView: WKWebView!
    private let siteFolder = Bundle.main.resourceURL!.appendingPathComponent("dist", isDirectory: true)

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.99, green: 0.98, blue: 0.97, alpha: 1)
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "saveRecord")
        let contents = UserDefaults.standard.dictionary(forKey: recordsKey) as? [String: String] ?? [:]
        let json = (try? JSONEncoder().encode(contents)).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
        let script = """
        if (location.protocol === 'file:') {
          const records = \(json);
          window.lianji = {
            read: key => records[key] ?? null,
            async write(key, value) {
              await webkit.messageHandlers.saveRecord.postMessage({key, value});
              if (value === null) delete records[key]; else records[key] = value;
            },
            showVideo: url => window.open(url, '_blank')
          };
        }
        """
        config.userContentController.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        webView = WKWebView(frame: .zero, configuration: config)
        webView.uiDelegate = self
        webView.navigationDelegate = self
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(webView)
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor)
        ])
        loadDiary()
    }

    private func loadDiary() {
        webView.loadFileURL(siteFolder.appendingPathComponent("index.html"), allowingReadAccessTo: siteFolder)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { loadDiary() }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true,
              let body = message.body as? [String: Any], let key = body["key"] as? String,
              key.range(of: #"^lianji-v1/[0-9]{4}-[0-9]{2}-[0-9]{2}/[a-z0-9-]+$"#, options: .regularExpression) != nil
        else { replyHandler(nil, "无效记录"); return }
        var records = UserDefaults.standard.dictionary(forKey: recordsKey) as? [String: String] ?? [:]
        if let value = body["value"] as? String,
           let sets = try? JSONDecoder().decode([Int].self, from: Data(value.utf8)),
           !sets.isEmpty, sets.allSatisfy({ (1...999).contains($0) }) {
            records[key] = value
        } else if body["value"] is NSNull {
            records.removeValue(forKey: key)
        } else {
            replyHandler(nil, "组数格式有误"); return
        }
        UserDefaults.standard.set(records, forKey: recordsKey)
        replyHandler(true, nil)
    }

    static func allowsEntry(_ url: URL, entryPoint: URL) -> Bool {
        // iOS can return /var and /private/var spellings for the same bundle.
        guard url.isFileURL else { return false }
        return url.resolvingSymlinksInPath().standardizedFileURL.path ==
            entryPoint.resolvingSymlinksInPath().standardizedFileURL.path
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        let entryPoint = siteFolder.appendingPathComponent("index.html")
        if Self.allowsEntry(url, entryPoint: entryPoint) {
            decisionHandler(.allow)
        } else {
            if url.scheme == "https", action.targetFrame == nil || action.targetFrame?.isMainFrame == true {
                present(SFSafariViewController(url: url), animated: true)
            }
            decisionHandler(.cancel)
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = UIAlertController(title: message, message: nil, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "继续编辑", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "舍弃修改", style: .destructive) { _ in completionHandler(true) })
        present(alert, animated: true)
    }
}
